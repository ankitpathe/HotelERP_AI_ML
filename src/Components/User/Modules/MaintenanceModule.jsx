import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import { useNavigate } from 'react-router-dom';
import {
  Wrench,
  AlertTriangle,
  Play,
  CheckCircle2,
  ListTodo,
  Plus,
  BarChart3,
  Search,
  FilterX,
  ChevronDown,
  Clock,
  Check,
  X,
  Calendar,
  Layers,
  Eye,
  RefreshCw,
  Printer,
  Trash2,
  UserPlus,
  Users,
  Building,
  UploadCloud,
  Info,
  ChevronLeft,
  ChevronRight,
  FileText,
  SlidersHorizontal,
  FolderOpen,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Tag,
  PenTool,
  Paperclip,
  CheckSquare,
  Square,
  Maximize2,
  ArrowLeft,
  ShieldAlert,
  Package,
  PhoneCall,
  DollarSign,
  User
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 18 REALISTIC MAINTENANCE REQUESTS DATASET
 * ========================================================================= */
const INITIAL_MAINTENANCE_REQUESTS = [
  {
    id: 1,
    code: '#MR-20260918-001',
    date: '18 Sep 2026',
    time: '10:30 AM',
    area: 'Guest Rooms',
    room: '101',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    requestType: 'AC / Cooling',
    assetType: 'AC / Cooling',
    brand: 'Daikin',
    model: 'FTKC50',
    serialNo: 'DN5P12345',
    title: 'AC not cooling properly',
    description: 'Room 101 guest reported AC unit blowing warm air despite temperature set at 20°C. Compressor making low humming sound.',
    priority: 'High',
    status: 'Pending',
    assignedTo: 'Amit Kumar',
    assignedRole: 'Maintenance Staff',
    avatar: 'AK',
    expectedDate: '18 Sep 2026',
    expectedTime: '01:00 PM',
    photos: ['AC Unit', 'Remote', 'Compressor'],
    progressNotes: '',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: [
      { id: 1, name: 'AC Gas (R32)', qty: '1', action: 'Refilled' },
      { id: 2, name: 'Air Filter', qty: '1', action: 'Cleaned' }
    ]
  },
  {
    id: 2,
    code: '#MR-20260918-002',
    date: '18 Sep 2026',
    time: '10:45 AM',
    area: 'Guest Rooms',
    room: '104',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    requestType: 'Plumbing',
    assetType: 'Plumbing',
    brand: 'Jaquar',
    model: 'Fusion FUS-CHR-29001',
    serialNo: 'JQ-88210',
    title: 'Bathroom shower tap leaking continuously',
    description: 'Continuous dripping from shower mixer faucet causing water pooling around the drain basin. Washer needs replacement.',
    priority: 'Medium',
    status: 'In Progress',
    assignedTo: 'Sunil Kumar',
    assignedRole: 'HVAC & Plumbing Lead',
    avatar: 'SK',
    expectedDate: '18 Sep 2026',
    expectedTime: '02:00 PM',
    photos: ['Shower Mixer', 'Drain Pan'],
    progressNotes: 'Technician on site, water supply turned off, replacing rubber washer and spindle cartridge.',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: [{ id: 1, name: 'Rubber O-Ring Washer', qty: '2', action: 'Replaced' }]
  },
  {
    id: 3,
    code: '#MR-20260918-003',
    date: '18 Sep 2026',
    time: '11:15 AM',
    area: 'Restaurant',
    room: 'Restaurant',
    roomType: 'Ground Floor Dining',
    floor: 'Ground Floor',
    requestType: 'Electrical',
    assetType: 'Electrical',
    brand: 'Bajaj Commercial',
    model: 'BW-600W',
    serialNo: 'BJ-E9942',
    title: 'Buffet warmer heating element tripped',
    description: 'Hot buffet Bain Marie heating element #3 tripped MCB breaker switch during breakfast service setup.',
    priority: 'High',
    status: 'Pending',
    assignedTo: 'Rajesh Verma',
    assignedRole: 'Senior Electrician',
    avatar: 'RV',
    expectedDate: '18 Sep 2026',
    expectedTime: '01:30 PM',
    photos: ['Warmer Element', 'Breaker Box'],
    progressNotes: '',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: []
  },
  {
    id: 4,
    code: '#MR-20260918-004',
    date: '18 Sep 2026',
    time: '11:45 AM',
    area: 'Guest Rooms',
    room: '201',
    roomType: 'Suite',
    floor: '2nd Floor',
    requestType: 'Furniture',
    assetType: 'Furniture',
    brand: 'Godrej Interio',
    model: 'Sliding Pro 2',
    serialNo: 'GI-45129',
    title: 'Balcony sliding door roller jammed',
    description: 'Heavy sliding glass balcony door is stiff and hard to slide. Bottom roller wheel track has dust buildup or bearing defect.',
    priority: 'Low',
    status: 'In Progress',
    assignedTo: 'Amit Kumar',
    assignedRole: 'Maintenance Staff',
    avatar: 'AK',
    expectedDate: '18 Sep 2026',
    expectedTime: '03:00 PM',
    photos: ['Door Track'],
    progressNotes: 'Track cleaned and lubricated; replacing worn nylon roller bearings.',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: [{ id: 1, name: 'Nylon Roller 32mm', qty: '2', action: 'Replaced' }]
  },
  {
    id: 5,
    code: '#MR-20260918-005',
    date: '18 Sep 2026',
    time: '12:10 PM',
    area: 'Guest Rooms',
    room: '205',
    roomType: 'Standard Room',
    floor: '2nd Floor',
    requestType: 'Electrical',
    assetType: 'Electrical',
    brand: 'Philips',
    model: 'Hue Smart Desk',
    serialNo: 'PH-77123',
    title: 'Bedside lamp switch loose contact',
    description: 'Left bedside reading light flickering intermittently when touched. Socket terminal tightened and bulb tested ok.',
    priority: 'Medium',
    status: 'Completed',
    assignedTo: 'Sunil Kumar',
    assignedRole: 'HVAC & Electrical Lead',
    avatar: 'SK',
    expectedDate: '18 Sep 2026',
    expectedTime: '01:00 PM',
    photos: ['Bedside Lamp'],
    progressNotes: 'Inspected switch wiring.',
    completionNotes: 'Wiring secured, terminal screw tightened, lamp tested 100% operational.',
    resolutionDetails: 'Re-seated internal copper contact and replaced terminal screw.',
    timeTaken: '45 Minutes',
    partsUsed: [{ id: 1, name: 'Brass Contact Screw', qty: '1', action: 'Replaced' }]
  },
  {
    id: 6,
    code: '#MR-20260918-006',
    date: '18 Sep 2026',
    time: '01:00 PM',
    area: 'Kitchen',
    room: 'Kitchen',
    roomType: 'Main Galley',
    floor: 'Ground Floor',
    requestType: 'Kitchen Equipment',
    assetType: 'Kitchen Equipment',
    brand: 'Blue Star Pro',
    model: 'DF-28L Commercial',
    serialNo: 'BS-99120',
    title: 'Deep fryer temperature thermostat faulty',
    description: 'Fryer oil heating continuously beyond 190°C without shutting off. High-limit thermostat cutoff safety test needed.',
    priority: 'High',
    status: 'In Progress',
    assignedTo: 'Rajesh Verma',
    assignedRole: 'Senior Technician',
    avatar: 'RV',
    expectedDate: '18 Sep 2026',
    expectedTime: '03:30 PM',
    photos: ['Thermostat Probe', 'Control Board'],
    progressNotes: 'Calibration check ongoing; spare Robertshaw thermostat ordered from engineering store.',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: [{ id: 1, name: 'High-limit Thermostat', qty: '1', action: 'Installing' }]
  },
  {
    id: 7,
    code: '#MR-20260918-007',
    date: '18 Sep 2026',
    time: '01:30 PM',
    area: 'Guest Rooms',
    room: '302',
    roomType: 'Suite',
    floor: '3rd Floor',
    requestType: 'AC / Cooling',
    assetType: 'AC / Cooling',
    brand: 'Voltas',
    model: 'Vertis 1.5T',
    serialNo: 'VT-44019',
    title: 'Water dripping from indoor split unit',
    description: 'Condensed water overflowing from drip tray and wetting wallpaper underneath unit.',
    priority: 'High',
    status: 'Pending',
    assignedTo: 'Amit Kumar',
    assignedRole: 'Maintenance Staff',
    avatar: 'AK',
    expectedDate: '18 Sep 2026',
    expectedTime: '04:00 PM',
    photos: ['Indoor Unit', 'Wall Moisture'],
    progressNotes: '',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: []
  },
  {
    id: 8,
    code: '#MR-20260918-008',
    date: '18 Sep 2026',
    time: '02:00 PM',
    area: 'Lobby',
    room: 'Lobby',
    roomType: 'Reception Area',
    floor: 'Ground Floor',
    requestType: 'Plumbing',
    assetType: 'Plumbing',
    brand: 'Kohler',
    model: 'Touchless Pro Sens',
    serialNo: 'KH-81203',
    title: 'Restroom sensor flush not actuating',
    description: 'Guest restroom urinal #2 infrared sensor not triggering flush solenoid.',
    priority: 'Medium',
    status: 'Completed',
    assignedTo: 'Sunil Kumar',
    assignedRole: 'HVAC & Plumbing Lead',
    avatar: 'SK',
    expectedDate: '18 Sep 2026',
    expectedTime: '03:15 PM',
    photos: ['Flush Valve'],
    progressNotes: 'Replaced AA lithium battery pack and cleaned sensor eye.',
    completionNotes: 'Sensor recalibrated to 55cm range; working properly.',
    resolutionDetails: 'Cleaned sensor optical glass and replaced 4x AA lithium cells.',
    timeTaken: '30 Minutes',
    partsUsed: [{ id: 1, name: 'AA Lithium Cells', qty: '4', action: 'Replaced' }]
  },
  {
    id: 9,
    code: '#MR-20260918-009',
    date: '18 Sep 2026',
    time: '02:15 PM',
    area: 'Guest Rooms',
    room: '103',
    roomType: 'Deluxe Room',
    floor: '1st Floor',
    requestType: 'Electrical',
    assetType: 'Electrical',
    brand: 'Haier',
    model: 'MiniChiller 50L',
    serialNo: 'HR-12890',
    title: 'Mini bar refrigerator not chilling',
    description: 'Beverages inside mini bar at room temperature. Defrost heating cycle check.',
    priority: 'Low',
    status: 'Completed',
    assignedTo: 'Rajesh Verma',
    assignedRole: 'Senior Electrician',
    avatar: 'RV',
    expectedDate: '18 Sep 2026',
    expectedTime: '03:30 PM',
    photos: ['Mini Fridge'],
    progressNotes: 'Cleaned condenser coil and reset overload protector.',
    completionNotes: 'Temperature dropped to 4°C after 40 minutes runtime.',
    resolutionDetails: 'Dust removed from rear coils and thermostat set to Level 3.',
    timeTaken: '40 Minutes',
    partsUsed: []
  },
  {
    id: 10,
    code: '#MR-20260918-010',
    date: '18 Sep 2026',
    time: '02:45 PM',
    area: 'Guest Rooms',
    room: '203',
    roomType: 'Standard Room',
    floor: '2nd Floor',
    requestType: 'Plumbing',
    assetType: 'Plumbing',
    brand: 'Jaquar',
    model: 'Waste Coupling 32mm',
    serialNo: 'JQ-33012',
    title: 'Washbasin drain pipe blocked slowly',
    description: 'Water drains very slowly in guest bathroom washbasin sink. Trap cleanout required.',
    priority: 'Medium',
    status: 'In Progress',
    assignedTo: 'Amit Kumar',
    assignedRole: 'Maintenance Staff',
    avatar: 'AK',
    expectedDate: '18 Sep 2026',
    expectedTime: '04:30 PM',
    photos: ['Basin Trap'],
    progressNotes: 'P-trap removed; clearing hair obstruction and limescale.',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: [{ id: 1, name: 'Trap Seal Ring', qty: '1', action: 'Replaced' }]
  },
  {
    id: 11,
    code: '#MR-20260918-011',
    date: '18 Sep 2026',
    time: '03:00 PM',
    area: 'Guest Rooms',
    room: '305',
    roomType: 'Suite',
    floor: '3rd Floor',
    requestType: 'Furniture',
    assetType: 'Furniture',
    brand: 'Hettich',
    model: 'SoftClose Sensys 110',
    serialNo: 'HT-55102',
    title: 'Wardrobe hinge loose on left panel',
    description: 'Wardrobe door misaligned and rubbing against lower frame when closing.',
    priority: 'Low',
    status: 'Completed',
    assignedTo: 'Sunil Kumar',
    assignedRole: 'Technician',
    avatar: 'SK',
    expectedDate: '18 Sep 2026',
    expectedTime: '04:00 PM',
    photos: ['Cabinet Hinge'],
    progressNotes: 'Hinge mounting screws plugged with hardwood dowel and re-fastened.',
    completionNotes: 'Door aligned and soft-close damper tested.',
    resolutionDetails: 'Reinforced hinge screw holes and adjusted 3D leveling screws.',
    timeTaken: '35 Minutes',
    partsUsed: [{ id: 1, name: 'Euro Wood Screws', qty: '4', action: 'Installed' }]
  },
  {
    id: 12,
    code: '#MR-20260918-012',
    date: '18 Sep 2026',
    time: '03:20 PM',
    area: 'Parking',
    room: 'Parking',
    roomType: 'Basement B1',
    floor: 'Basement',
    requestType: 'Electrical',
    assetType: 'Electrical',
    brand: 'Crompton Heavy',
    model: 'IndVent 600',
    serialNo: 'CR-77291',
    title: 'Exhaust ventilation fan #2 noisy bearing',
    description: 'Basement parking exhaust fan unit producing grinding metal noise during high ventilation cycle.',
    priority: 'Medium',
    status: 'In Progress',
    assignedTo: 'Rajesh Verma',
    assignedRole: 'Senior Electrician',
    avatar: 'RV',
    expectedDate: '18 Sep 2026',
    expectedTime: '05:30 PM',
    photos: ['Exhaust Motor'],
    progressNotes: 'Fan isolated from power grid, belt drive inspected, bearing greasing underway.',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: [{ id: 1, name: 'Lithium EP2 Grease', qty: '1', action: 'Applied' }]
  },
  {
    id: 13,
    code: '#MR-20260918-013',
    date: '18 Sep 2026',
    time: '03:45 PM',
    area: 'Guest Rooms',
    room: '202',
    roomType: 'Deluxe Room',
    floor: '2nd Floor',
    requestType: 'AC / Cooling',
    assetType: 'AC / Cooling',
    brand: 'Daikin',
    model: 'Inverter FTKG35',
    serialNo: 'DK-00912',
    title: 'Thermostat display error code E4',
    description: 'Digital wall controller blinking error code E4 (drain pan level float switch triggered).',
    priority: 'High',
    status: 'Pending',
    assignedTo: 'Amit Kumar',
    assignedRole: 'Maintenance Staff',
    avatar: 'AK',
    expectedDate: '18 Sep 2026',
    expectedTime: '05:00 PM',
    photos: ['Controller Display'],
    progressNotes: '',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: []
  },
  {
    id: 14,
    code: '#MR-20260918-014',
    date: '18 Sep 2026',
    time: '04:00 PM',
    area: 'Lobby',
    room: 'Lobby',
    roomType: 'Main Entrance',
    floor: 'Ground Floor',
    requestType: 'Furniture',
    assetType: 'Furniture',
    brand: 'Dorma Automatics',
    model: 'ES 200 Easy',
    serialNo: 'DM-99432',
    title: 'Automatic sliding glass door jerky movement',
    description: 'Main lobby entrance door stutters midway through closing cycle when pedestrian walks through.',
    priority: 'High',
    status: 'In Progress',
    assignedTo: 'Sunil Kumar',
    assignedRole: 'HVAC & Maintenance Lead',
    avatar: 'SK',
    expectedDate: '18 Sep 2026',
    expectedTime: '05:45 PM',
    photos: ['Door Controller'],
    progressNotes: 'Toothed drive belt tension checked and floor guide pin adjusted.',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: [{ id: 1, name: 'Floor Guide Bushing', qty: '1', action: 'Replaced' }]
  },
  {
    id: 15,
    code: '#MR-20260918-015',
    date: '18 Sep 2026',
    time: '04:15 PM',
    area: 'Guest Rooms',
    room: '105',
    roomType: 'Standard Room',
    floor: '1st Floor',
    requestType: 'Electrical',
    assetType: 'Electrical',
    brand: 'Samsung',
    model: 'Crystal 4K 43"',
    serialNo: 'SM-43K990',
    title: 'Smart TV HDMI port loose connection',
    description: 'Set-top box video feeds flicker black intermittently when TV bracket is angled.',
    priority: 'Low',
    status: 'Completed',
    assignedTo: 'Rajesh Verma',
    assignedRole: 'Senior Technician',
    avatar: 'RV',
    expectedDate: '18 Sep 2026',
    expectedTime: '05:00 PM',
    photos: ['TV Wall Mount'],
    progressNotes: 'Inspected HDMI cable.',
    completionNotes: 'Defective HDMI braided cable replaced; cable management tied securely behind bracket.',
    resolutionDetails: 'Replaced damaged HDMI 2.0 cable with high-speed gold plated lead.',
    timeTaken: '20 Minutes',
    partsUsed: [{ id: 1, name: 'Gold-Plated HDMI 2.0 Cable', qty: '1', action: 'Replaced' }]
  },
  {
    id: 16,
    code: '#MR-20260918-016',
    date: '18 Sep 2026',
    time: '04:30 PM',
    area: 'Guest Rooms',
    room: '204',
    roomType: 'Standard Room',
    floor: '2nd Floor',
    requestType: 'Plumbing',
    assetType: 'Plumbing',
    brand: 'Racold',
    model: 'Omnis Lux Plus 25L',
    serialNo: 'RC-25091',
    title: 'Geyser hot water low pressure',
    description: 'Water pressure from hot water line is noticeably lower than cold inlet pipe.',
    priority: 'Medium',
    status: 'Completed',
    assignedTo: 'Amit Kumar',
    assignedRole: 'Maintenance Staff',
    avatar: 'AK',
    expectedDate: '18 Sep 2026',
    expectedTime: '05:15 PM',
    photos: ['Water Heater Inlet'],
    progressNotes: 'Pressure relief valve and inlet filter checked.',
    completionNotes: 'Cleaned inlet strainer of limescale sediment; normal 2.2 bar pressure restored.',
    resolutionDetails: 'Sediment flush carried out and copper braided inlet hose renewed.',
    timeTaken: '45 Minutes',
    partsUsed: [{ id: 1, name: 'Braided Stainless Hose 1/2"', qty: '1', action: 'Replaced' }]
  },
  {
    id: 17,
    code: '#MR-20260918-017',
    date: '18 Sep 2026',
    time: '04:45 PM',
    area: 'Kitchen',
    room: 'Kitchen',
    roomType: 'Bakery Section',
    floor: 'Ground Floor',
    requestType: 'Kitchen Equipment',
    assetType: 'Kitchen Equipment',
    brand: 'Sinmag',
    model: 'Deck Oven SK-202',
    serialNo: 'SG-22019',
    title: 'Deck oven door seal gasket damaged',
    description: 'Silicone heat gasket on lower chamber door cracked, causing hot air leak and uneven baking temperature.',
    priority: 'High',
    status: 'Pending',
    assignedTo: 'Rajesh Verma',
    assignedRole: 'Senior Technician',
    avatar: 'RV',
    expectedDate: '18 Sep 2026',
    expectedTime: '06:00 PM',
    photos: ['Oven Door Gasket'],
    progressNotes: '',
    completionNotes: '',
    resolutionDetails: '',
    timeTaken: '',
    partsUsed: []
  },
  {
    id: 18,
    code: '#MR-20260918-018',
    date: '18 Sep 2026',
    time: '05:00 PM',
    area: 'Guest Rooms',
    room: '301',
    roomType: 'Suite',
    floor: '3rd Floor',
    requestType: 'AC / Cooling',
    assetType: 'AC / Cooling',
    brand: 'Hitachi',
    model: 'Kashikoi 300 2T',
    serialNo: 'HT-30018',
    title: 'Remote control battery compartment oxidized',
    description: 'AC wireless remote not turning on. Battery spring terminals corroded due to old leak.',
    priority: 'Low',
    status: 'Completed',
    assignedTo: 'Sunil Kumar',
    assignedRole: 'HVAC & Maintenance Lead',
    avatar: 'SK',
    expectedDate: '18 Sep 2026',
    expectedTime: '05:30 PM',
    photos: ['AC Remote'],
    progressNotes: 'Terminals cleaned with isopropyl alcohol and new alkaline batteries installed.',
    completionNotes: 'Remote tested with infrared camera sensor; signals firing crisply.',
    resolutionDetails: 'Cleaned copper contacts and installed 2x Duracell AAA batteries.',
    timeTaken: '15 Minutes',
    partsUsed: [{ id: 1, name: 'AAA Alkaline Batteries', qty: '2', action: 'Replaced' }]
  }
];

/* =========================================================================
 * STATIC FILTER & SELECT DROPDOWN OPTIONS
 * ========================================================================= */
const AREA_FILTER_OPTIONS = [
  'All Areas',
  'Guest Rooms',
  'Lobby',
  'Restaurant',
  'Kitchen',
  'Parking'
];

const ASSET_TYPE_FILTER_OPTIONS = [
  'All Asset Types',
  'AC / Cooling',
  'Electrical',
  'Plumbing',
  'Furniture',
  'Kitchen Equipment'
];

const PRIORITY_FILTER_OPTIONS = [
  'All Priorities',
  { label: 'High', value: 'High', badgeClass: 'bg-rose-100 text-rose-800' },
  { label: 'Medium', value: 'Medium', badgeClass: 'bg-amber-100 text-amber-800' },
  { label: 'Low', value: 'Low', badgeClass: 'bg-emerald-100 text-emerald-800' }
];

const STATUS_FILTER_OPTIONS = [
  'All Status',
  { label: 'Pending', value: 'Pending', badgeClass: 'bg-amber-100 text-amber-800' },
  { label: 'In Progress', value: 'In Progress', badgeClass: 'bg-blue-100 text-blue-800' },
  { label: 'Completed', value: 'Completed', badgeClass: 'bg-emerald-100 text-emerald-800' },
  { label: 'Cancelled', value: 'Cancelled', badgeClass: 'bg-slate-100 text-slate-700' }
];

const STAFF_OPTIONS = [
  { label: 'Amit Kumar (Maintenance Staff)', value: 'Amit Kumar', avatar: 'AK' },
  { label: 'Sunil Kumar (HVAC Lead)', value: 'Sunil Kumar', avatar: 'SK' },
  { label: 'Rajesh Verma (Senior Plumber)', value: 'Rajesh Verma', avatar: 'RV' },
  { label: 'Suresh Patil (General Maintenance)', value: 'Suresh Patil', avatar: 'SP' },
  { label: 'Pooja Sharma (Coordinator)', value: 'Pooja Sharma', avatar: 'PS' }
];

const STAFF_FILTER_OPTIONS = [
  'All Staff',
  { label: 'Amit Kumar (Maintenance Staff)', value: 'Amit Kumar', avatar: 'AK' },
  { label: 'Sunil Kumar (HVAC Lead)', value: 'Sunil Kumar', avatar: 'SK' },
  { label: 'Rajesh Verma (Senior Plumber)', value: 'Rajesh Verma', avatar: 'RV' },
  { label: 'Suresh Patil (General Maintenance)', value: 'Suresh Patil', avatar: 'SP' }
];

const ROOM_OPTIONS = [
  '101', '102', '103', '104', '105',
  '201', '202', '203', '204', '205',
  '301', '302', '305',
  'Lobby', 'Restaurant', 'Kitchen', 'Parking'
];

const REQUEST_TYPE_OPTIONS = [
  'AC / Cooling',
  'Electrical',
  'Plumbing',
  'Furniture',
  'Kitchen Equipment'
];

const LOCATION_OPTIONS = [
  'Room',
  'Lobby',
  'Kitchen',
  'Restaurant',
  'Parking',
  'Common Area'
];

const TIME_OPTIONS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:15 AM', '11:30 AM', '12:00 PM',
  '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM',
  '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM',
  '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM'
];

const PRINT_REPORT_TEMPLATES = [
  'Task List Report',
  'Detailed Asset Report',
  'Staff Work Order'
];

const PRINT_SORT_OPTIONS = [
  'Date & Time',
  'Room / Area',
  'Priority',
  'Status'
];

/* =========================================================================
 * MAIN MAINTENANCE MODULE COMPONENT
 * ========================================================================= */
export default function MaintenanceModule() {
  const { hotelInfo, rooms, setRooms } = useHotelContext();
  const navigate = useNavigate();

  // Primary dataset state
  const [requests, setRequests] = useState(INITIAL_MAINTENANCE_REQUESTS);

  // Active top navigation view tab ('task-list' | 'assets' | 'reports')
  const [activeTab, setActiveTab] = useState('task-list');

  // Filter bar states
  const [dateRange, setDateRange] = useState('18 Sep 2026 - 18 Sep 2026');
  const [filterArea, setFilterArea] = useState('All Areas');
  const [filterAssetType, setFilterAssetType] = useState('All Asset Types');
  const [filterPriority, setFilterPriority] = useState('All Priorities');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [searchQuery, setSearchQuery] = useState('');

  // Table selection & pagination state
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Active highlighted row index for 2D spatial keyboard navigation
  const [highlightedRowIdx, setHighlightedRowIdx] = useState(0);

  // Active Modal Dialog State ('ADD' | 'PROGRESS' | 'COMPLETE' | 'BULK' | 'PRINT' | 'VIEW' | null)
  const [activeModal, setActiveModal] = useState(null);
  const [activeRequest, setActiveRequest] = useState(null);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  /* -------------------------------------------------------------------------
   * MOBILE WORKFLOW & BOTTOM SHEET STATES (< 1024px)
   * ------------------------------------------------------------------------- */
  const [isNewTicketSheetOpen, setIsNewTicketSheetOpen] = useState(false);
  const [isAssignCostSheetOpen, setIsAssignCostSheetOpen] = useState(false);
  const [mobileActionType, setMobileActionType] = useState('ASSIGN'); // 'ASSIGN' | 'COST'
  const [selectedMobileTicket, setSelectedMobileTicket] = useState(null);
  const [mobileStageFilter, setMobileStageFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'IN_PROGRESS' | 'AWAITING_PARTS' | 'RESOLVED'
  const [mobileCategoryFilter, setMobileCategoryFilter] = useState('All Categories');
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');

  // Mobile New Ticket Form State
  const [mobileTicketForm, setMobileTicketForm] = useState({
    room: 'Room 101 (Deluxe Room)',
    category: 'AC / Cooling',
    priority: 'High',
    title: '',
    description: '',
    assignedTo: 'Amit Kumar (AC & HVAC Specialist)',
    outOfOrder: true,
    estimatedCost: ''
  });

  // Mobile Assign & Spare Parts Cost Form State
  const [mobileAssignCostForm, setMobileAssignCostForm] = useState({
    technician: 'Amit Kumar (AC & HVAC Specialist)',
    turnaroundTime: '2 Hours (Standard Fix)',
    partName: '',
    partQty: '1',
    partCost: '',
    notes: '',
    partsList: []
  });

  // Select Options for MoliaanSelect on Mobile
  const MOBILE_ROOM_OPTIONS = useMemo(() => {
    const list = rooms && rooms.length > 0
      ? rooms.map((r) => `Room ${r.roomNo} (${r.roomType || 'Room'})`)
      : [
          'Room 101 (Deluxe Room)',
          'Room 102 (Deluxe Room)',
          'Room 103 (Super Deluxe)',
          'Room 104 (Executive Suite)',
          'Room 105 (Deluxe Room)',
          'Room 201 (Deluxe Room)',
          'Room 202 (Super Deluxe)',
          'Room 203 (Executive Suite)',
          'Room 204 (Presidential Suite)',
          'Room 205 (Deluxe Room)',
          'Room 301 (Deluxe Room)',
          'Room 302 (Super Deluxe)',
          'Room 305 (Executive Suite)'
        ];
    return [
      ...list,
      'Lobby (Ground Floor)',
      'Restaurant (Ground Floor)',
      'Kitchen (Ground Floor)',
      'Parking (Basement B1)'
    ];
  }, [rooms]);

  const MOBILE_CATEGORIES = [
    'All Categories',
    'AC & HVAC',
    'Plumbing',
    'Electrical',
    'Carpentry',
    'TV & Network',
    'Painting'
  ];

  const MOBILE_CATEGORY_OPTIONS = [
    'AC / Cooling',
    'Plumbing',
    'Electrical',
    'Carpentry',
    'TV & Network',
    'Painting & Finish',
    'General Maintenance'
  ];

  const MOBILE_TECHNICIANS = [
    'Amit Kumar (AC & HVAC Specialist)',
    'Rajesh Sharma (Senior Electrician)',
    'Vikram Singh (Plumbing Engineer)',
    'Ramesh Patel (Carpentry & Hardware)',
    'Suresh Verma (TV & Networking)',
    'Dinesh Kumar (Painter & Finisher)',
    'External Contractor (HVAC Daikin)'
  ];

  const MOBILE_TURNAROUND_OPTIONS = [
    '30 min (Express Quick Fix)',
    '1 Hour (Standard Repair)',
    '2 Hours (Major Fix / Overhaul)',
    '4+ Hours (Awaiting Parts)'
  ];

  // Mobile KPIs & Filtered List
  const mobileMetrics = useMemo(() => {
    const activeRepairs = requests.filter((r) => r.status === 'Pending' || r.status === 'In Progress').length;
    const urgentCritical = requests.filter(
      (r) => (r.priority === 'High' || r.priority === 'Critical') && r.status !== 'Completed'
    ).length;
    const inProgress = requests.filter((r) => r.status === 'In Progress').length;
    const resolvedToday = requests.filter((r) => r.status === 'Completed').length;
    return { activeRepairs, urgentCritical, inProgress, resolvedToday };
  }, [requests]);

  const mobileFilteredRequests = useMemo(() => {
    return requests.filter((req) => {
      // Stage Filter
      if (mobileStageFilter === 'PENDING' && req.status !== 'Pending') return false;
      if (mobileStageFilter === 'IN_PROGRESS' && req.status !== 'In Progress') return false;
      if (mobileStageFilter === 'AWAITING_PARTS' && req.status !== 'Awaiting Parts') return false;
      if (mobileStageFilter === 'RESOLVED' && req.status !== 'Completed') return false;

      // Category Filter
      if (mobileCategoryFilter !== 'All Categories' && mobileCategoryFilter !== 'All') {
        const cat = mobileCategoryFilter.toLowerCase();
        const reqCat = (req.requestType || req.assetType || '').toLowerCase();
        if (!reqCat.includes(cat) && !cat.includes(reqCat)) return false;
      }

      // Search Query
      if (mobileSearchQuery.trim()) {
        const q = mobileSearchQuery.toLowerCase();
        const match =
          req.code?.toLowerCase().includes(q) ||
          req.room?.toLowerCase().includes(q) ||
          req.title?.toLowerCase().includes(q) ||
          req.description?.toLowerCase().includes(q) ||
          req.assignedTo?.toLowerCase().includes(q) ||
          req.requestType?.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    });
  }, [requests, mobileStageFilter, mobileCategoryFilter, mobileSearchQuery]);

  // Mobile Action Handlers
  const handleOpenMobileNewTicket = () => {
    setMobileTicketForm({
      room: 'Room 101 (Deluxe Room)',
      category: 'AC / Cooling',
      priority: 'High',
      title: '',
      description: '',
      assignedTo: 'Amit Kumar (AC & HVAC Specialist)',
      outOfOrder: true,
      estimatedCost: ''
    });
    setIsNewTicketSheetOpen(true);
  };

  const handleSaveMobileNewTicket = (e) => {
    if (e) e.preventDefault();
    if (!mobileTicketForm.title.trim()) {
      showToast('Please enter an issue title or subject');
      return;
    }
    const newId = requests.length ? Math.max(...requests.map((r) => r.id)) + 1 : 1;
    const formattedCode = `#MR-20260918-${String(newId).padStart(3, '0')}`;
    
    // Extract room number
    let roomStr = mobileTicketForm.room;
    let roomTypeStr = 'Guest Room';
    const roomMatch = mobileTicketForm.room.match(/Room\s*([0-9]+)/i);
    if (roomMatch) {
      roomStr = roomMatch[1];
    } else if (mobileTicketForm.room.includes('Lobby')) {
      roomStr = 'Lobby';
    } else if (mobileTicketForm.room.includes('Restaurant')) {
      roomStr = 'Restaurant';
    } else if (mobileTicketForm.room.includes('Kitchen')) {
      roomStr = 'Kitchen';
    } else if (mobileTicketForm.room.includes('Parking')) {
      roomStr = 'Parking';
    }

    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newReq = {
      id: newId,
      code: formattedCode,
      date: todayStr,
      time: timeStr,
      area: mobileTicketForm.room.includes('Room') ? 'Guest Rooms' : 'Public Area',
      room: roomStr,
      roomType: roomTypeStr,
      floor: roomStr.startsWith('2') ? '2nd Floor' : roomStr.startsWith('3') ? '3rd Floor' : '1st Floor',
      requestType: mobileTicketForm.category,
      assetType: mobileTicketForm.category,
      brand: 'Standard',
      model: 'OEM-2026',
      serialNo: `SN-${newId}099`,
      title: mobileTicketForm.title.trim(),
      description: mobileTicketForm.description.trim() || 'Reported via mobile maintenance quick ticket',
      priority: mobileTicketForm.priority,
      status: 'Pending',
      assignedTo: mobileTicketForm.assignedTo.split('(')[0].trim(),
      assignedRole: 'Technician',
      avatar: mobileTicketForm.assignedTo.slice(0, 2).toUpperCase(),
      expectedDate: todayStr,
      expectedTime: '02:00 PM',
      photos: [],
      outOfOrder: mobileTicketForm.outOfOrder,
      progressNotes: '',
      completionNotes: '',
      resolutionDetails: '',
      timeTaken: '',
      partsUsed: []
    };

    // If outOfOrder is true and room belongs to hotel rooms, mark room as Out of Order
    if (mobileTicketForm.outOfOrder && setRooms && roomStr) {
      setRooms((prevRooms) =>
        prevRooms.map((r) =>
          r.roomNo === roomStr
            ? { ...r, status: 'Out of Order', maintenanceReason: `${mobileTicketForm.category}: ${mobileTicketForm.title.trim()}` }
            : r
        )
      );
    }

    setRequests((prev) => [newReq, ...prev]);
    setIsNewTicketSheetOpen(false);
    showToast(`Repair ticket ${formattedCode} created for Room ${roomStr}!`);
  };

  const handleMobileStartWork = (ticket) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === ticket.id
          ? {
              ...r,
              status: 'In Progress',
              progressNotes: r.progressNotes || 'Work started on-site by technician.'
            }
          : r
      )
    );
    showToast(`Work started on ticket ${ticket.code}!`);
  };

  const handleMobileCompleteAndRelease = (ticket) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === ticket.id
          ? {
              ...r,
              status: 'Completed',
              outOfOrder: false,
              resolutionDetails: r.resolutionDetails || 'Repairs completed and tested operational.'
            }
          : r
      )
    );

    // Release Out of Order room if applicable
    if (setRooms && ticket.room) {
      setRooms((prevRooms) =>
        prevRooms.map((r) =>
          r.roomNo === ticket.room
            ? { ...r, status: 'Clean', maintenanceReason: '' }
            : r
        )
      );
    }

    showToast(`Room ${ticket.room} fixed & released back to Front Desk inventory! ✨`);
  };

  const handleMobileOpenAssign = (ticket) => {
    setSelectedMobileTicket(ticket);
    setMobileActionType('ASSIGN');
    setMobileAssignCostForm({
      technician: ticket.assignedTo
        ? MOBILE_TECHNICIANS.find((t) => t.toLowerCase().includes(ticket.assignedTo.toLowerCase())) || ticket.assignedTo
        : 'Amit Kumar (AC & HVAC Specialist)',
      turnaroundTime: '2 Hours (Standard Fix)',
      partName: '',
      partQty: '1',
      partCost: '',
      notes: ticket.progressNotes || '',
      partsList: ticket.partsUsed && ticket.partsUsed.length > 0 ? [...ticket.partsUsed] : []
    });
    setIsAssignCostSheetOpen(true);
  };

  const handleMobileOpenCost = (ticket) => {
    setSelectedMobileTicket(ticket);
    setMobileActionType('COST');
    setMobileAssignCostForm({
      technician: ticket.assignedTo || 'Amit Kumar (AC & HVAC Specialist)',
      turnaroundTime: '2 Hours (Standard Fix)',
      partName: '',
      partQty: '1',
      partCost: '',
      notes: ticket.progressNotes || '',
      partsList: ticket.partsUsed && ticket.partsUsed.length > 0 ? [...ticket.partsUsed] : []
    });
    setIsAssignCostSheetOpen(true);
  };

  const handleAddMobilePart = () => {
    if (!mobileAssignCostForm.partName.trim()) return;
    const newPart = {
      id: Date.now(),
      name: mobileAssignCostForm.partName.trim(),
      qty: mobileAssignCostForm.partQty || '1',
      cost: mobileAssignCostForm.partCost ? Number(mobileAssignCostForm.partCost) : 0,
      action: 'Replaced'
    };
    setMobileAssignCostForm((prev) => ({
      ...prev,
      partsList: [...prev.partsList, newPart],
      partName: '',
      partQty: '1',
      partCost: ''
    }));
  };

  const handleRemoveMobilePart = (id) => {
    setMobileAssignCostForm((prev) => ({
      ...prev,
      partsList: prev.partsList.filter((p) => p.id !== id)
    }));
  };

  const handleSaveMobileAssignCost = (e) => {
    if (e) e.preventDefault();
    if (!selectedMobileTicket) return;
    const techName = mobileAssignCostForm.technician.split('(')[0].trim();
    setRequests((prev) =>
      prev.map((r) =>
        r.id === selectedMobileTicket.id
          ? {
              ...r,
              assignedTo: techName,
              progressNotes: mobileAssignCostForm.notes || r.progressNotes,
              partsUsed: mobileAssignCostForm.partsList
            }
          : r
      )
    );
    setIsAssignCostSheetOpen(false);
    showToast(`Updated technician and spare parts for ${selectedMobileTicket.code}!`);
  };

  /* -------------------------------------------------------------------------
   * KPI METRIC CALCULATIONS
   * ------------------------------------------------------------------------- */
  const kpiMetrics = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.status === 'Pending').length;
    const inProgress = requests.filter((r) => r.status === 'In Progress').length;
    const completed = requests.filter((r) => r.status === 'Completed').length;
    const cancelled = requests.filter((r) => r.status === 'Cancelled').length;
    return { total, pending, inProgress, completed, cancelled };
  }, [requests]);

  /* -------------------------------------------------------------------------
   * FILTERED & PAGINATED DATA
   * ------------------------------------------------------------------------- */
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (filterArea !== 'All Areas' && req.area !== filterArea) return false;
      if (filterAssetType !== 'All Asset Types' && req.assetType !== filterAssetType) return false;
      if (filterPriority !== 'All Priorities' && req.priority !== filterPriority) return false;
      if (filterStatus !== 'All Status' && req.status !== filterStatus) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const match =
          req.code.toLowerCase().includes(query) ||
          req.room.toLowerCase().includes(query) ||
          req.title.toLowerCase().includes(query) ||
          req.description.toLowerCase().includes(query) ||
          req.assignedTo.toLowerCase().includes(query) ||
          req.requestType.toLowerCase().includes(query);
        if (!match) return false;
      }
      return true;
    });
  }, [requests, filterArea, filterAssetType, filterPriority, filterStatus, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const paginatedRequests = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRequests.slice(start, start + pageSize);
  }, [filteredRequests, currentPage, pageSize]);

  // Keep pagination in bounds
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  /* -------------------------------------------------------------------------
   * SELECTION HANDLERS
   * ------------------------------------------------------------------------- */
  const isAllCurrentSelected =
    paginatedRequests.length > 0 &&
    paginatedRequests.every((r) => selectedIds.includes(r.id));

  const handleToggleSelectAll = () => {
    if (isAllCurrentSelected) {
      const currentIds = paginatedRequests.map((r) => r.id);
      setSelectedIds((prev) => prev.filter((id) => !currentIds.includes(id)));
    } else {
      const currentIds = paginatedRequests.map((r) => r.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...currentIds])));
    }
  };

  const handleToggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected request(s)?`)) {
      setRequests((prev) => prev.filter((r) => !selectedIds.includes(r.id)));
      setSelectedIds([]);
      showToast('Selected maintenance requests deleted');
    }
  };

  /* -------------------------------------------------------------------------
   * MODAL 1: ADD REQUEST STATE
   * ------------------------------------------------------------------------- */
  const [addForm, setAddForm] = useState({
    requestType: 'AC / Cooling',
    assetLocation: 'Room',
    roomNo: '101',
    priority: 'High',
    requestDate: '18 Sep 2026',
    requestTime: '10:30 AM',
    title: 'AC not cooling properly',
    description: 'Room 101 guest reported AC unit blowing warm air despite temperature set at 20°C. Compressor making low humming sound.',
    assignTo: 'Amit Kumar',
    expectedDate: '18 Sep 2026',
    expectedTime: '02:00 PM',
    autoTask: true,
    floor: '1st Floor',
    area: 'Guest Room',
    assetType: 'AC / Cooling',
    brand: 'Daikin',
    model: 'FTKC50',
    serialNo: 'DN5P12345',
    remarks: '',
    photos: ['AC Unit', 'Remote', 'Compressor']
  });

  const handleRoomNoChange = (newRoom) => {
    let floor = '1st Floor';
    let area = 'Guest Rooms';
    if (['201', '202', '203', '204', '205'].includes(newRoom)) floor = '2nd Floor';
    if (['301', '302', '305'].includes(newRoom)) floor = '3rd Floor';
    if (newRoom === 'Lobby') { floor = 'Ground Floor'; area = 'Lobby'; }
    if (newRoom === 'Restaurant') { floor = 'Ground Floor'; area = 'Restaurant'; }
    if (newRoom === 'Kitchen') { floor = 'Ground Floor'; area = 'Kitchen'; }
    if (newRoom === 'Parking') { floor = 'Basement B1'; area = 'Parking'; }

    setAddForm((prev) => ({
      ...prev,
      roomNo: newRoom,
      floor,
      area
    }));
  };

  const handleSaveAddRequest = () => {
    if (!addForm.title.trim()) {
      alert('Please provide a title/subject for the request.');
      return;
    }
    const newId = requests.length ? Math.max(...requests.map((r) => r.id)) + 1 : 1;
    const formattedCode = `#MR-20260918-${String(newId).padStart(3, '0')}`;
    const newReq = {
      id: newId,
      code: formattedCode,
      date: addForm.requestDate,
      time: addForm.requestTime,
      area: addForm.area,
      room: addForm.roomNo,
      roomType: addForm.area === 'Guest Rooms' ? 'Deluxe Room' : addForm.roomNo,
      floor: addForm.floor,
      requestType: addForm.requestType,
      assetType: addForm.assetType,
      brand: addForm.brand || 'Standard',
      model: addForm.model || 'OEM-2026',
      serialNo: addForm.serialNo || `SN-${newId}099`,
      title: addForm.title,
      description: addForm.description,
      priority: addForm.priority,
      status: 'Pending',
      assignedTo: addForm.assignTo,
      assignedRole: 'Maintenance Staff',
      avatar: addForm.assignTo ? addForm.assignTo.split(' ').map((n) => n[0]).join('') : 'ST',
      expectedDate: addForm.expectedDate,
      expectedTime: addForm.expectedTime,
      photos: addForm.photos,
      progressNotes: '',
      completionNotes: '',
      resolutionDetails: '',
      timeTaken: '',
      partsUsed: []
    };

    setRequests((prev) => [newReq, ...prev]);
    setActiveModal(null);
    showToast(`Request ${formattedCode} created successfully!`);
  };

  /* -------------------------------------------------------------------------
   * MODAL 2: MARK AS IN PROGRESS STATE
   * ------------------------------------------------------------------------- */
  const [progressForm, setProgressForm] = useState({
    startDate: '18 Sep 2026',
    startTime: '11:15 AM',
    assignedStaff: 'Amit Kumar',
    expectedDate: '18 Sep 2026',
    expectedTime: '02:00 PM',
    notes: 'Technician on site, water supply turned off, replacing rubber washer and spindle cartridge.',
    photos: []
  });

  const handleOpenInProgress = (req) => {
    const target = req || (selectedIds.length > 0 ? requests.find((r) => r.id === selectedIds[0]) : requests[0]);
    if (!target) return;
    setActiveRequest(target);
    setProgressForm({
      startDate: '18 Sep 2026',
      startTime: '11:15 AM',
      assignedStaff: target.assignedTo || 'Amit Kumar',
      expectedDate: target.expectedDate || '18 Sep 2026',
      expectedTime: '02:00 PM',
      notes: target.progressNotes || 'Technician on site inspecting equipment and starting maintenance overhaul.',
      photos: target.photos || []
    });
    setActiveModal('PROGRESS');
  };

  const handleSaveInProgress = () => {
    if (!activeRequest) return;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === activeRequest.id
          ? {
              ...r,
              status: 'In Progress',
              assignedTo: progressForm.assignedStaff,
              progressNotes: progressForm.notes,
              expectedDate: progressForm.expectedDate,
              expectedTime: progressForm.expectedTime
            }
          : r
      )
    );
    setActiveModal(null);
    showToast(`Request ${activeRequest.code} marked as In Progress!`);
  };

  /* -------------------------------------------------------------------------
   * MODAL 3: MARK AS COMPLETED STATE
   * ------------------------------------------------------------------------- */
  const [completeForm, setCompleteForm] = useState({
    compDate: '18 Sep 2026',
    compTime: '02:30 PM',
    completedBy: 'Amit Kumar',
    resolutionDetails: 'Inspected condenser coil, cleared debris, refilled R32 refrigerant, and verified cold airflow at 16°C vent output.',
    timeTaken: '1 Hours 30 Minutes',
    partsUsed: [
      { id: 1, name: 'AC Gas (R32)', qty: '1', action: 'Refilled' },
      { id: 2, name: 'Air Filter', qty: '1', action: 'Cleaned' }
    ],
    newPartName: '',
    newPartQty: '1',
    newPartAction: 'Replaced',
    checklist: {
      issueResolved: true,
      assetWorking: true,
      departmentConfirmed: true,
      areaCleaned: true
    },
    additionalNotes: 'Maintenance completed according to standard hotel engineering procedures. Logged in central asset book.',
    photos: []
  });

  const handleOpenCompleted = (req) => {
    const target = req || (selectedIds.length > 0 ? requests.find((r) => r.id === selectedIds[0]) : requests[0]);
    if (!target) return;
    setActiveRequest(target);
    setCompleteForm({
      compDate: '18 Sep 2026',
      compTime: '02:30 PM',
      completedBy: target.assignedTo || 'Amit Kumar',
      resolutionDetails: target.resolutionDetails || 'Inspected issue, cleaned components, tested electrical continuity, and verified operational state.',
      timeTaken: target.timeTaken || '1 Hours 30 Minutes',
      partsUsed: target.partsUsed && target.partsUsed.length > 0 ? [...target.partsUsed] : [
        { id: 1, name: 'AC Gas (R32)', qty: '1', action: 'Refilled' },
        { id: 2, name: 'Air Filter', qty: '1', action: 'Cleaned' }
      ],
      newPartName: '',
      newPartQty: '1',
      newPartAction: 'Replaced',
      checklist: {
        issueResolved: true,
        assetWorking: true,
        departmentConfirmed: true,
        areaCleaned: true
      },
      additionalNotes: target.completionNotes || 'Work inspected and tested according to hotel engineering safety checklist.',
      photos: target.photos || []
    });
    setActiveModal('COMPLETE');
  };

  const handleAddPartItem = () => {
    if (!completeForm.newPartName.trim()) return;
    const newPart = {
      id: Date.now(),
      name: completeForm.newPartName.trim(),
      qty: completeForm.newPartQty || '1',
      action: completeForm.newPartAction || 'Used'
    };
    setCompleteForm((prev) => ({
      ...prev,
      partsUsed: [...prev.partsUsed, newPart],
      newPartName: '',
      newPartQty: '1',
      newPartAction: 'Replaced'
    }));
  };

  const handleRemovePartItem = (partId) => {
    setCompleteForm((prev) => ({
      ...prev,
      partsUsed: prev.partsUsed.filter((p) => p.id !== partId)
    }));
  };

  const handleSaveCompleted = () => {
    if (!activeRequest) return;
    setRequests((prev) =>
      prev.map((r) =>
        r.id === activeRequest.id
          ? {
              ...r,
              status: 'Completed',
              assignedTo: completeForm.completedBy,
              resolutionDetails: completeForm.resolutionDetails,
              timeTaken: completeForm.timeTaken,
              partsUsed: completeForm.partsUsed,
              completionNotes: completeForm.additionalNotes
            }
          : r
      )
    );
    setActiveModal(null);
    showToast(`Request ${activeRequest.code} marked as Completed!`);
  };

  /* -------------------------------------------------------------------------
   * MODAL 4: BULK ASSIGN STATE
   * ------------------------------------------------------------------------- */
  const [bulkFilter, setBulkFilter] = useState({
    dateRange: '18 Sep 2026 - 18 Sep 2026',
    area: 'All Areas',
    requestType: 'All Asset Types',
    priority: 'All Priorities',
    status: 'All Status',
    assignTo: 'Amit Kumar',
    notes: 'Prioritize guest room complaints before 02:00 PM check-in peak.',
    expectedDate: '18 Sep 2026',
    expectedTime: '04:00 PM',
    notifyStaff: true
  });
  const [bulkSelectedIds, setBulkSelectedIds] = useState([1, 2, 3, 4, 6]);

  const handleOpenBulkAssign = () => {
    if (selectedIds.length > 0) {
      setBulkSelectedIds(selectedIds);
    } else {
      setBulkSelectedIds([1, 2, 3, 4, 6]);
    }
    setActiveModal('BULK');
  };

  const handleToggleBulkRow = (id) => {
    setBulkSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllBulk = () => {
    setBulkSelectedIds(requests.slice(0, 8).map((r) => r.id));
  };

  const handleSelectNoneBulk = () => {
    setBulkSelectedIds([]);
  };

  const handleSaveBulkAssign = () => {
    if (bulkSelectedIds.length === 0) {
      alert('Please select at least one task to assign.');
      return;
    }
    setRequests((prev) =>
      prev.map((r) =>
        bulkSelectedIds.includes(r.id)
          ? {
              ...r,
              assignedTo: bulkFilter.assignTo,
              expectedDate: bulkFilter.expectedDate,
              expectedTime: bulkFilter.expectedTime,
              progressNotes: bulkFilter.notes ? `${bulkFilter.notes} (Bulk Assigned)` : r.progressNotes
            }
          : r
      )
    );
    setActiveModal(null);
    showToast(`${bulkSelectedIds.length} requests assigned to ${bulkFilter.assignTo}!`);
  };

  /* -------------------------------------------------------------------------
   * MODAL 5: PRINT TASK LIST STATE
   * ------------------------------------------------------------------------- */
  const [printFilter, setPrintFilter] = useState({
    dateRange: '18 Sep 2026 - 18 Sep 2026',
    area: 'All Areas',
    assetType: 'All Asset Types',
    priority: 'All Priorities',
    status: 'All Status',
    assignedTo: 'All Staff',
    template: 'Task List Report',
    sortBy: 'Date & Time',
    orientation: 'Portrait', // 'Portrait' | 'Landscape'
    includeLogo: true,
    includeFilters: true,
    includeStaff: true,
    includeDesc: true,
    includePhotos: false
  });
  const [printPage, setPrintPage] = useState(1);

  const handleOpenPrintModal = () => {
    setActiveModal('PRINT');
  };

  const printableRequests = useMemo(() => {
    return requests.filter((req) => {
      if (printFilter.area !== 'All Areas' && req.area !== printFilter.area) return false;
      if (printFilter.assetType !== 'All Asset Types' && req.assetType !== printFilter.assetType) return false;
      if (printFilter.priority !== 'All Priorities' && req.priority !== printFilter.priority) return false;
      if (printFilter.status !== 'All Status' && req.status !== printFilter.status) return false;
      if (printFilter.assignedTo !== 'All Staff' && req.assignedTo !== printFilter.assignedTo) return false;
      return true;
    });
  }, [requests, printFilter]);

  const pagedPrintItems = useMemo(() => {
    const start = (printPage - 1) * 8;
    return printableRequests.slice(start, start + 8);
  }, [printableRequests, printPage]);

  const totalPrintPages = Math.max(1, Math.ceil(printableRequests.length / 8));

  /* -------------------------------------------------------------------------
   * VIEW DETAILS MODAL
   * ------------------------------------------------------------------------- */
  const handleOpenViewDetails = (req) => {
    setActiveRequest(req);
    setActiveModal('VIEW');
  };

  /* -------------------------------------------------------------------------
   * 2D SPATIAL ARROW KEYBOARD ENGINE & GLOBAL HOTKEYS
   * ------------------------------------------------------------------------- */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Hotkey Alt + N: Add Request
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        setActiveModal('ADD');
        return;
      }
      // Hotkey Alt + B: Bulk Assign
      if (e.altKey && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        handleOpenBulkAssign();
        return;
      }
      // Hotkey Alt + P: Print Task List
      if (e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        handleOpenPrintModal();
        return;
      }
      // Hotkey Alt + C: Mark Completed
      if (e.altKey && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        handleOpenCompleted();
        return;
      }
      // Hotkey Alt + I: Mark In Progress
      if (e.altKey && (e.key === 'i' || e.key === 'I')) {
        e.preventDefault();
        handleOpenInProgress();
        return;
      }

      // F2 to New Ticket
      if (e.key === 'F2') {
        e.preventDefault();
        handleOpenMobileNewTicket();
        return;
      }

      // Escape to close active modal or mobile bottom sheets
      if (e.key === 'Escape') {
        if (isNewTicketSheetOpen) {
          e.preventDefault();
          setIsNewTicketSheetOpen(false);
          return;
        }
        if (isAssignCostSheetOpen) {
          e.preventDefault();
          setIsAssignCostSheetOpen(false);
          return;
        }
        if (activeModal) {
          e.preventDefault();
          setActiveModal(null);
          return;
        }
      }

      // F8 to Save in any modal
      if (e.key === 'F8') {
        e.preventDefault();
        if (activeModal === 'ADD') handleSaveAddRequest();
        if (activeModal === 'PROGRESS') handleSaveInProgress();
        if (activeModal === 'COMPLETE') handleSaveCompleted();
        if (activeModal === 'BULK') handleSaveBulkAssign();
        if (activeModal === 'PRINT') window.print();
        return;
      }

      // Navigation when no modal is open
      if (!activeModal) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedRowIdx((prev) =>
            prev < paginatedRequests.length - 1 ? prev + 1 : 0
          );
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedRowIdx((prev) =>
            prev > 0 ? prev - 1 : Math.max(0, paginatedRequests.length - 1)
          );
        } else if (e.key === ' ' && paginatedRequests[highlightedRowIdx]) {
          // Space toggles selection
          e.preventDefault();
          handleToggleRowSelect(paginatedRequests[highlightedRowIdx].id);
        } else if (e.key === 'Enter' && paginatedRequests[highlightedRowIdx]) {
          // Enter opens details
          e.preventDefault();
          handleOpenViewDetails(paginatedRequests[highlightedRowIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeModal,
    highlightedRowIdx,
    paginatedRequests,
    selectedIds,
    addForm,
    progressForm,
    completeForm,
    bulkFilter,
    bulkSelectedIds
  ]);

  /* =========================================================================
   * RENDER: MAIN MAINTENANCE WORKSTATION (Screen 1)
   * ========================================================================= */
  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* Universal Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* =========================================================================
       * 1. DESKTOP WORKSTATION VIEW (>= 1024px)
       * Complete zero-scroll executive grid workstation preserved untouched
       * ========================================================================= */}
      <div className="hidden lg:flex h-[calc(100vh-4.25rem)] overflow-hidden flex-col justify-between bg-slate-50/70 p-3">

      {/* TOP HEADER & NAVIGATION (Height: 48px) */}
      <div className="h-12 flex items-center justify-between px-1 mb-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 leading-tight">Maintenance</h1>
            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
              Live Workstation
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Manage maintenance requests, track tasks, and maintain hotel assets
          </p>
        </div>

        {/* Right Utility Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('task-list')}
            className={`font-semibold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-2xs ${
              activeTab === 'task-list'
                ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-700'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>Task List</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('ADD')}
            className="border border-blue-200 text-blue-600 bg-white hover:bg-blue-50 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-2xs"
            title="Alt + N"
          >
            <Plus className="w-3.5 h-3.5 text-blue-600" />
            <span>+ Add Request</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('assets');
              showToast('Switched to Hotel Assets Overview');
            }}
            className={`border border-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-2xs ${
              activeTab === 'assets'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Assets</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('reports');
              setActiveModal('PRINT');
            }}
            className={`border border-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-2xs ${
              activeTab === 'reports'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Reports</span>
          </button>
        </div>
      </div>

      {/* 4 KPI STATUS SUMMARY CARDS */}
      <div className="grid grid-cols-4 gap-3 mb-2.5">
        {/* Card 1: Total Requests */}
        <div
          onClick={() => { setFilterStatus('All Status'); setFilterPriority('All Priorities'); }}
          className="bg-white rounded-xl p-3 border border-slate-200/90 shadow-2xs flex items-center justify-between cursor-pointer hover:border-slate-300 transition-all"
        >
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Total Requests
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-0.5">
              {kpiMetrics.total}
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-0.5">
              <span>↑ 12% vs previous month</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-2xs">
            <Wrench className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Pending */}
        <div
          onClick={() => setFilterStatus('Pending')}
          className="bg-white rounded-xl p-3 border border-rose-200/90 shadow-2xs flex items-center justify-between cursor-pointer hover:border-rose-300 transition-all"
        >
          <div>
            <div className="text-[11px] font-semibold text-rose-600 uppercase tracking-wider">
              Pending
            </div>
            <div className="text-2xl font-bold text-rose-900 mt-0.5">
              {kpiMetrics.pending}
            </div>
            <div className="text-[11px] text-rose-600 font-semibold flex items-center gap-0.5 mt-0.5">
              <span>↑ 2 new today</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-2xs">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: In Progress */}
        <div
          onClick={() => setFilterStatus('In Progress')}
          className="bg-white rounded-xl p-3 border border-blue-200/90 shadow-2xs flex items-center justify-between cursor-pointer hover:border-blue-300 transition-all"
        >
          <div>
            <div className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">
              In Progress
            </div>
            <div className="text-2xl font-bold text-blue-900 mt-0.5">
              {kpiMetrics.inProgress}
            </div>
            <div className="text-[11px] text-blue-600 font-semibold flex items-center gap-0.5 mt-0.5">
              <span>2 assigned</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs">
            <Play className="w-5 h-5 fill-blue-600" />
          </div>
        </div>

        {/* Card 4: Completed */}
        <div
          onClick={() => setFilterStatus('Completed')}
          className="bg-white rounded-xl p-3 border border-emerald-200/90 shadow-2xs flex items-center justify-between cursor-pointer hover:border-emerald-300 transition-all"
        >
          <div>
            <div className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
              Completed
            </div>
            <div className="text-2xl font-bold text-emerald-900 mt-0.5">
              {kpiMetrics.completed}
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-0.5">
              <span>This month</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-2xs">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* COMPACT MULTI-FILTER BAR (MoliaanSelect Engine) */}
      <div className="p-2.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2.5 flex items-center gap-2 text-xs">
        {/* Date Range Input */}
        <div className="w-48 relative shrink-0">
          <div className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-1.5 text-xs text-slate-700 font-medium shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{dateRange}</span>
          </div>
        </div>

        {/* Area / Location MoliaanSelect */}
        <div className="w-36 shrink-0">
          <MoliaanSelect
            value={filterArea}
            onChange={setFilterArea}
            options={AREA_FILTER_OPTIONS}
            placeholder="Area / Location"
            icon={Building}
          />
        </div>

        {/* Asset Type MoliaanSelect */}
        <div className="w-40 shrink-0">
          <MoliaanSelect
            value={filterAssetType}
            onChange={setFilterAssetType}
            options={ASSET_TYPE_FILTER_OPTIONS}
            placeholder="Asset Type"
            icon={Wrench}
          />
        </div>

        {/* Priority MoliaanSelect */}
        <div className="w-36 shrink-0">
          <MoliaanSelect
            value={filterPriority}
            onChange={setFilterPriority}
            options={PRIORITY_FILTER_OPTIONS}
            placeholder="Priority"
            icon={SlidersHorizontal}
          />
        </div>

        {/* Status MoliaanSelect */}
        <div className="w-36 shrink-0">
          <MoliaanSelect
            value={filterStatus}
            onChange={setFilterStatus}
            options={STATUS_FILTER_OPTIONS}
            placeholder="Status"
            icon={CheckCircle2}
          />
        </div>

        {/* Search Input Box */}
        <div className="flex-1 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search code, room, description, staff..."
            className="w-full h-9 pl-8 pr-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-2xs"
          />
        </div>

        {/* Search CTA Button */}
        <button
          type="button"
          onClick={() => showToast(`Filtered ${filteredRequests.length} maintenance tickets`)}
          className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-all shrink-0 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
        </button>

        {/* Reset Filter Button */}
        <button
          type="button"
          onClick={() => {
            setFilterArea('All Areas');
            setFilterAssetType('All Asset Types');
            setFilterPriority('All Priorities');
            setFilterStatus('All Status');
            setSearchQuery('');
            showToast('Filters cleared');
          }}
          className="h-9 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl flex items-center justify-center transition-all shrink-0"
          title="Reset All Filters"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* MAIN TWO-COLUMN SPLIT LAYOUT (~77% Table | ~23% Operations Deck) */}
      <div className="flex-1 flex gap-3 min-h-0 overflow-hidden">
        {/* COLUMN 1: MAINTENANCE REGISTRY TABLE (~77%) */}
        <div className="flex-1 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col justify-between overflow-hidden">
          {/* Table Container */}
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50/90 backdrop-blur-xs border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={isAllCurrentSelected}
                      onChange={handleToggleSelectAll}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-2.5 px-3 w-28"># Req ID</th>
                  <th className="py-2.5 px-3 w-32">Date & Time</th>
                  <th className="py-2.5 px-3 w-28">Room / Area</th>
                  <th className="py-2.5 px-3 w-28">Request Type</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 w-20 text-center">Priority</th>
                  <th className="py-2.5 px-3 w-24 text-center">Status</th>
                  <th className="py-2.5 px-3 w-32">Assigned To</th>
                  <th className="py-2.5 px-3 w-20 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {paginatedRequests.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400">
                      <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      No maintenance tickets found matching the selected filters.
                    </td>
                  </tr>
                ) : (
                  paginatedRequests.map((req, idx) => {
                    const isSelected = selectedIds.includes(req.id);
                    const isHighlighted = idx === highlightedRowIdx;
                    return (
                      <tr
                        key={req.id}
                        onClick={() => setHighlightedRowIdx(idx)}
                        onDoubleClick={() => handleOpenViewDetails(req)}
                        className={`transition-colors cursor-pointer group ${
                          isSelected
                            ? 'bg-blue-50/60'
                            : isHighlighted
                            ? 'bg-slate-50'
                            : 'hover:bg-slate-50/70'
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleRowSelect(req.id)}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>

                        {/* Request ID */}
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900 truncate">
                          {req.code}
                        </td>

                        {/* Date & Time */}
                        <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                          <div>{req.date}</div>
                          <div className="text-[10px] text-slate-400">{req.time}</div>
                        </td>

                        {/* Room / Area */}
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-[11px] font-bold">
                            {req.room}
                          </span>
                          <span className="block text-[10px] text-slate-500 mt-0.5 font-normal truncate">
                            {req.roomType || req.area}
                          </span>
                        </td>

                        {/* Request Type */}
                        <td className="py-2.5 px-3 font-medium text-slate-700">
                          {req.requestType}
                        </td>

                        {/* Description */}
                        <td className="py-2.5 px-3 max-w-xs truncate" title={req.description}>
                          <div className="font-semibold text-slate-800 truncate">{req.title}</div>
                          <div className="text-[11px] text-slate-500 truncate">{req.description}</div>
                        </td>

                        {/* Priority */}
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              req.priority === 'High'
                                ? 'bg-rose-100 text-rose-800'
                                : req.priority === 'Medium'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {req.priority}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              req.status === 'Pending'
                                ? 'bg-amber-100 text-amber-800'
                                : req.status === 'In Progress'
                                ? 'bg-blue-100 text-blue-800'
                                : req.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>

                        {/* Assigned To */}
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {req.assignedTo ? (
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-[9px] flex items-center justify-center shrink-0">
                                {req.avatar}
                              </span>
                              <span className="text-slate-800 font-medium truncate max-w-[100px]">
                                {req.assignedTo.split(' ')[0]}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic text-[11px]">Unassigned</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenViewDetails(req)}
                              className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-all"
                              title="View Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (req.status === 'Pending') handleOpenInProgress(req);
                                else if (req.status === 'In Progress') handleOpenCompleted(req);
                                else handleOpenViewDetails(req);
                              }}
                              className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-all"
                              title={req.status === 'Pending' ? 'Start Task' : req.status === 'In Progress' ? 'Complete Task' : 'Inspect Details'}
                            >
                              {req.status === 'Pending' ? (
                                <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
                              ) : req.status === 'In Progress' ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* TABLE BOTTOM BAR: Delete Selected, Showing entries, Pagination (Height: 40px) */}
          <div className="h-10 px-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600 shrink-0">
            {/* Delete Selected Button */}
            <div>
              {selectedIds.length > 0 ? (
                <button
                  type="button"
                  onClick={handleDeleteSelected}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 text-xs transition-all shadow-2xs"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Delete Selected ({selectedIds.length})</span>
                </button>
              ) : (
                <span className="text-[11px] text-slate-400 italic">
                  Tip: Use ↑/↓ to browse, Space to select, Enter to view
                </span>
              )}
            </div>

            {/* Showing Entries Label */}
            <div className="text-[11px] text-slate-500 font-medium">
              Showing {filteredRequests.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{' '}
              {Math.min(currentPage * pageSize, filteredRequests.length)} of {filteredRequests.length} entries
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                title="Previous Page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNumber = i + 1;
                const isActive = pageNumber === currentPage;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                title="Next Page"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* COLUMN 2: RIGHT OPERATIONS DECK (~23%) */}
        <div className="w-64 flex flex-col gap-2.5 shrink-0 overflow-y-auto">
          {/* Card 1: Quick Actions */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-2xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              Quick Actions
            </h3>
            <div className="space-y-1.5 text-xs">
              {/* + Add Maintenance Request (Solid Blue CTA) */}
              <button
                type="button"
                onClick={() => setActiveModal('ADD')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                title="Alt + N"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Request</span>
                <span className="text-[10px] bg-blue-500/60 px-1 py-0.5 rounded font-mono ml-auto">Alt+N</span>
              </button>

              {/* Assign Task */}
              <button
                type="button"
                onClick={() => handleOpenBulkAssign()}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
              >
                <UserPlus className="w-3.5 h-3.5 text-slate-500" />
                <span>Assign Task</span>
              </button>

              {/* Mark as In Progress */}
              <button
                type="button"
                onClick={() => handleOpenInProgress()}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                title="Alt + I"
              >
                <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
                <span>Mark In Progress</span>
                <span className="text-[9px] text-slate-400 font-mono ml-auto">Alt+I</span>
              </button>

              {/* Mark as Completed */}
              <button
                type="button"
                onClick={() => handleOpenCompleted()}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                title="Alt + C"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Mark Completed</span>
                <span className="text-[9px] text-slate-400 font-mono ml-auto">Alt+C</span>
              </button>

              {/* Bulk Assign */}
              <button
                type="button"
                onClick={() => handleOpenBulkAssign()}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                title="Alt + B"
              >
                <Users className="w-3.5 h-3.5 text-purple-600" />
                <span>Bulk Assign</span>
                <span className="text-[9px] text-slate-400 font-mono ml-auto">Alt+B</span>
              </button>

              {/* Print Task List */}
              <button
                type="button"
                onClick={() => handleOpenPrintModal()}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-1.5 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-2xs"
                title="Alt + P"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Print Task List</span>
                <span className="text-[9px] text-slate-400 font-mono ml-auto">Alt+P</span>
              </button>
            </div>
          </div>

          {/* Card 2: Request Summary */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-2xs text-xs">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Request Summary</span>
              <span className="text-[11px] font-bold text-blue-600">{kpiMetrics.total} Total</span>
            </h3>

            {/* Visual Multi-Segment Bar */}
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex mb-2.5">
              <div
                style={{ width: `${(kpiMetrics.pending / kpiMetrics.total) * 100}%` }}
                className="bg-amber-400 h-full"
                title={`Pending: ${kpiMetrics.pending}`}
              />
              <div
                style={{ width: `${(kpiMetrics.inProgress / kpiMetrics.total) * 100}%` }}
                className="bg-blue-500 h-full"
                title={`In Progress: ${kpiMetrics.inProgress}`}
              />
              <div
                style={{ width: `${(kpiMetrics.completed / kpiMetrics.total) * 100}%` }}
                className="bg-emerald-500 h-full"
                title={`Completed: ${kpiMetrics.completed}`}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Pending
                </span>
                <span className="font-bold text-slate-800">{kpiMetrics.pending}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  In Progress
                </span>
                <span className="font-bold text-slate-800">{kpiMetrics.inProgress}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Completed
                </span>
                <span className="font-bold text-slate-800">{kpiMetrics.completed}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600 pt-1 border-t border-slate-100">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-slate-300" />
                  Cancelled
                </span>
                <span className="font-bold text-slate-500">{kpiMetrics.cancelled}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Recent Requests */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-3 shadow-2xs text-xs flex-1 min-h-0 flex flex-col">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Recent Requests</span>
              <span className="text-[10px] text-slate-400">Latest 4</span>
            </h3>
            <div className="divide-y divide-slate-100 overflow-y-auto flex-1">
              {requests.slice(0, 4).map((r) => (
                <div
                  key={r.id}
                  onClick={() => handleOpenViewDetails(r)}
                  className="py-1.5 hover:bg-slate-50 rounded-lg px-1 cursor-pointer transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 truncate max-w-[120px]">
                      {r.title}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        r.priority === 'High'
                          ? 'bg-rose-500'
                          : r.priority === 'Medium'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-0.5">
                    <span>Room {r.room} • {r.requestType}</span>
                    <span>{r.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* =========================================================================
     * 2. NATIVE MOBILE APP WORKFLOW (< 1024px)
     * Stacks vertically with zero horizontal scroll, status KPIs & 4 direct card actions
     * ========================================================================= */}
    <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-[#f8fafc] text-slate-900 select-none pb-20">
      {/* Standardized Mobile Hero Section - Zero Top Gap */}
      <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-all cursor-pointer shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Wrench className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-900 leading-tight">Repairs &amp; Fixes</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
              <span className="text-[10px] font-mono text-slate-500 font-semibold truncate">
                {mobileMetrics.activeRepairs} Active • {mobileMetrics.urgentCritical} Urgent
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleOpenMobileNewTicket}
            className="h-8 px-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ New Ticket (F2)</span>
          </button>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="p-3 space-y-3">
        {/* 4 Status KPI Summary Cards (2x2 Grid) */}
        <div className="grid grid-cols-2 gap-2">
          {/* Card 1: Active Repairs */}
          <button
            type="button"
            onClick={() => { setMobileStageFilter('ALL'); setMobileCategoryFilter('All Categories'); }}
            className="bg-blue-50/70 p-2.5 rounded-xl border border-blue-200 text-left transition-all active:scale-98"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Active Repairs</span>
              <Wrench className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <p className="text-base font-bold text-blue-950 font-mono mt-1">{mobileMetrics.activeRepairs} Tickets</p>
            <p className="text-[10px] text-blue-600 font-medium">Pending &amp; working</p>
          </button>

          {/* Card 2: Urgent / Critical */}
          <button
            type="button"
            onClick={() => setMobileStageFilter('PENDING')}
            className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-200 text-left transition-all active:scale-98"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Urgent / Critical</span>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            </div>
            <p className="text-base font-bold text-rose-950 font-mono mt-1">{mobileMetrics.urgentCritical} Critical</p>
            <p className="text-[10px] text-rose-600 font-medium">High priority fixes</p>
          </button>

          {/* Card 3: In-Progress */}
          <button
            type="button"
            onClick={() => setMobileStageFilter('IN_PROGRESS')}
            className="bg-amber-50/70 p-2.5 rounded-xl border border-amber-200 text-left transition-all active:scale-98"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">In-Progress</span>
              <Clock className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <p className="text-base font-bold text-amber-950 font-mono mt-1">{mobileMetrics.inProgress} Working</p>
            <p className="text-[10px] text-amber-600 font-medium">Technicians on-site</p>
          </button>

          {/* Card 4: Resolved Today */}
          <button
            type="button"
            onClick={() => setMobileStageFilter('RESOLVED')}
            className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 text-left transition-all active:scale-98"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Resolved Today</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <p className="text-base font-bold text-emerald-950 font-mono mt-1">{mobileMetrics.resolvedToday} Fixed</p>
            <p className="text-[10px] text-emerald-600 font-medium">Released to Front Desk</p>
          </button>
        </div>

        {/* Quick Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={mobileSearchQuery}
            onChange={(e) => setMobileSearchQuery(e.target.value)}
            placeholder="Search room, ticket #, equipment or issue..."
            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
          />
          {mobileSearchQuery && (
            <button
              type="button"
              onClick={() => setMobileSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Pipeline Stage Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {[
            { id: 'ALL', label: `All (${requests.length})` },
            { id: 'PENDING', label: `Pending (${kpiMetrics.pending})` },
            { id: 'IN_PROGRESS', label: `In Progress (${kpiMetrics.inProgress})` },
            { id: 'AWAITING_PARTS', label: `Awaiting Parts (${requests.filter((r) => r.status === 'Awaiting Parts').length})` },
            { id: 'RESOLVED', label: `Resolved (${kpiMetrics.completed})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileStageFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                mobileStageFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Category Horizontal Pill Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {MOBILE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setMobileCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                mobileCategoryFilter === cat
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Repair Tickets List */}
        <div className="space-y-3 pt-1">
          {mobileFilteredRequests.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">No repair tickets found</p>
                <p className="text-xs text-slate-500 mt-0.5">Try clearing filters or search term</p>
              </div>
              <button
                type="button"
                onClick={handleOpenMobileNewTicket}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Create New Ticket</span>
              </button>
            </div>
          ) : (
            mobileFilteredRequests.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-3.5 space-y-2.5 transition-all"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono font-bold text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 shrink-0">
                      {ticket.code}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate">
                      {ticket.date} • {ticket.time}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        ticket.priority === 'Critical' || ticket.priority === 'High'
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : ticket.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-700 border border-amber-200'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {ticket.priority}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                        ticket.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : ticket.status === 'In Progress'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : ticket.status === 'Awaiting Parts'
                          ? 'bg-purple-100 text-purple-800 border border-purple-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          ticket.status === 'Completed'
                            ? 'bg-emerald-600'
                            : ticket.status === 'In Progress'
                            ? 'bg-blue-600 animate-pulse'
                            : 'bg-amber-600'
                        }`}
                      />
                      <span>{ticket.status}</span>
                    </span>
                  </div>
                </div>

                {/* Title & Room Badge */}
                <div>
                  <h3 className="font-bold text-slate-900 text-sm leading-snug">
                    {ticket.title}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 flex-wrap">
                    <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                      Room {ticket.room}
                    </span>
                    <span>•</span>
                    <span>{ticket.floor || ticket.area}</span>
                    <span>•</span>
                    <span className="text-blue-600 font-medium">{ticket.requestType}</span>
                  </div>
                </div>

                {/* Out of Order Room Block Banner (if ticket is active and marked OOO) */}
                {(ticket.outOfOrder !== false && ticket.status !== 'Completed' && (ticket.area === 'Guest Rooms' || /^\d+$/.test(ticket.room))) && (
                  <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="truncate">Out-of-Order: Room locked from Front Desk</span>
                    </div>
                    <span className="text-[10px] font-mono uppercase bg-rose-200/80 px-1.5 py-0.5 rounded font-bold text-rose-900 shrink-0 ml-1">
                      OOO Active
                    </span>
                  </div>
                )}

                {/* Description */}
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed bg-slate-50 p-2 rounded-xl border border-slate-100">
                  {ticket.description}
                </p>

                {/* Technician & Parts Information Strip */}
                <div className="flex items-center justify-between text-xs text-slate-600 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] flex items-center justify-center">
                      {ticket.avatar || 'TC'}
                    </div>
                    <span className="font-medium text-slate-800 truncate max-w-[140px]">
                      {ticket.assignedTo || 'Unassigned'}
                    </span>
                  </div>

                  {ticket.partsUsed && ticket.partsUsed.length > 0 ? (
                    <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-semibold border border-amber-200 flex items-center gap-1">
                      <Package className="w-3 h-3" />
                      <span>{ticket.partsUsed.length} parts logged</span>
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-400 font-mono">
                      {ticket.timeTaken || 'Estimated 1-2h'}
                    </span>
                  )}
                </div>

                {/* 4 Card Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  {/* 1. Assign Technician */}
                  <button
                    type="button"
                    onClick={() => handleMobileOpenAssign(ticket)}
                    className="py-2 px-2 bg-slate-100 hover:bg-slate-200 active:scale-98 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-slate-600" />
                    <span>Assign Tech</span>
                  </button>

                  {/* 2. Start Work or In Progress */}
                  {ticket.status === 'In Progress' ? (
                    <button
                      type="button"
                      disabled
                      className="py-2 px-2 bg-blue-50 text-blue-700 border border-blue-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 opacity-90"
                    >
                      <Clock className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                      <span>In Progress</span>
                    </button>
                  ) : ticket.status === 'Completed' ? (
                    <button
                      type="button"
                      disabled
                      className="py-2 px-2 bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 opacity-90"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Completed</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleMobileStartWork(ticket)}
                      className="py-2 px-2 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Start Work</span>
                    </button>
                  )}

                  {/* 3. Complete & Release Room */}
                  <button
                    type="button"
                    onClick={() => handleMobileCompleteAndRelease(ticket)}
                    disabled={ticket.status === 'Completed'}
                    className={`py-2 px-2 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      ticket.status === 'Completed'
                        ? 'bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs active:scale-98'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>{ticket.status === 'Completed' ? 'Released' : 'Release Room'}</span>
                  </button>

                  {/* 4. Spare Parts Cost */}
                  <button
                    type="button"
                    onClick={() => handleMobileOpenCost(ticket)}
                    className="py-2 px-2 bg-amber-50 hover:bg-amber-100 active:scale-98 text-amber-800 border border-amber-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Package className="w-3.5 h-3.5 text-amber-600" />
                    <span>Parts &amp; Cost</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* =========================================================================
       * MOBILE BOTTOM SHEET 1: 92VH NEW REPAIR TICKET
       * ========================================================================= */}
      {isNewTicketSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsNewTicketSheetOpen(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    + New Repair Ticket
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Log maintenance issue, assign staff &amp; block room if needed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsNewTicketSheetOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveMobileNewTicket} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Room / Area Selector */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Select Room or Area <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={mobileTicketForm.room}
                  onChange={(val) => setMobileTicketForm({ ...mobileTicketForm, room: val })}
                  options={MOBILE_ROOM_OPTIONS}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Category & Urgency */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Issue Category</label>
                  <MoliaanSelect
                    value={mobileTicketForm.category}
                    onChange={(val) => setMobileTicketForm({ ...mobileTicketForm, category: val })}
                    options={MOBILE_CATEGORY_OPTIONS}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Urgency Priority</label>
                  <MoliaanSelect
                    value={mobileTicketForm.priority}
                    onChange={(val) => setMobileTicketForm({ ...mobileTicketForm, priority: val })}
                    options={['Critical', 'High', 'Medium', 'Low']}
                    size="md"
                    className="w-full"
                  />
                </div>
              </div>

              {/* Issue Title */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Issue Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={mobileTicketForm.title}
                  onChange={(e) => setMobileTicketForm({ ...mobileTicketForm, title: e.target.value })}
                  placeholder="e.g. AC compressor tripping breaker, water leak under sink"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                />
              </div>

              {/* Description */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={mobileTicketForm.description}
                  onChange={(e) => setMobileTicketForm({ ...mobileTicketForm, description: e.target.value })}
                  placeholder="Provide detailed symptoms or guest remarks..."
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 resize-none"
                />
              </div>

              {/* Out-of-Order (OOO) Room Blocker Toggle */}
              <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-2xl flex items-center justify-between gap-3">
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
                    <span className="text-xs font-bold text-amber-950 block">Out-of-Order (OOO) Room Block</span>
                  </div>
                  <span className="text-[11px] text-amber-800 leading-tight block mt-0.5">
                    Block room from Front Desk booking while under repair
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileTicketForm((prev) => ({ ...prev, outOfOrder: !prev.outOfOrder }))}
                  className={`w-12 h-6 rounded-full transition-colors flex items-center p-0.5 cursor-pointer shrink-0 ${
                    mobileTicketForm.outOfOrder ? 'bg-rose-600' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                      mobileTicketForm.outOfOrder ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Assigned Technician */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Assign Technician (Optional)</label>
                <MoliaanSelect
                  value={mobileTicketForm.assignedTo}
                  onChange={(val) => setMobileTicketForm({ ...mobileTicketForm, assignedTo: val })}
                  options={MOBILE_TECHNICIANS}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsNewTicketSheetOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Ticket (F2)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MOBILE BOTTOM SHEET 2: 92VH TECHNICIAN ASSIGNMENT & SPARE PARTS COST
       * ========================================================================= */}
      {isAssignCostSheetOpen && selectedMobileTicket && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setIsAssignCostSheetOpen(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Technician &amp; Spare Parts • {selectedMobileTicket.code}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5 truncate max-w-[240px]">
                    Room {selectedMobileTicket.room} • {selectedMobileTicket.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAssignCostSheetOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveMobileAssignCost} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Select Technician */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Assigned Technician <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={mobileAssignCostForm.technician}
                  onChange={(val) => setMobileAssignCostForm({ ...mobileAssignCostForm, technician: val })}
                  options={MOBILE_TECHNICIANS}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Turnaround Time Estimate */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Turnaround Time Estimate</label>
                <MoliaanSelect
                  value={mobileAssignCostForm.turnaroundTime}
                  onChange={(val) => setMobileAssignCostForm({ ...mobileAssignCostForm, turnaroundTime: val })}
                  options={MOBILE_TURNAROUND_OPTIONS}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Spare Parts Entry */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
                <span className="font-bold text-slate-800 block text-xs">
                  Log Spare Parts &amp; Material Expense
                </span>
                <div className="grid grid-cols-12 gap-2">
                  <div className="col-span-6">
                    <input
                      type="text"
                      value={mobileAssignCostForm.partName}
                      onChange={(e) => setMobileAssignCostForm({ ...mobileAssignCostForm, partName: e.target.value })}
                      placeholder="Part (e.g. Copper Pipe, Valve)"
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg outline-none"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      value={mobileAssignCostForm.partCost}
                      onChange={(e) => setMobileAssignCostForm({ ...mobileAssignCostForm, partCost: e.target.value })}
                      placeholder="Cost (₹)"
                      className="w-full text-xs px-2 py-1.5 bg-white border border-slate-300 rounded-lg outline-none"
                    />
                  </div>
                  <div className="col-span-3">
                    <button
                      type="button"
                      onClick={handleAddMobilePart}
                      className="w-full h-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center cursor-pointer shadow-2xs"
                    >
                      + Add
                    </button>
                  </div>
                </div>

                {/* List of Added Parts */}
                {mobileAssignCostForm.partsList.length > 0 && (
                  <div className="space-y-1.5 pt-1.5 border-t border-slate-200">
                    {mobileAssignCostForm.partsList.map((p) => (
                      <div key={p.id} className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200 text-xs">
                        <div className="flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-amber-600" />
                          <span className="font-semibold text-slate-800">{p.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono">({p.qty}x)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 font-mono">₹{p.cost || 0}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveMobilePart(p.id)}
                            className="text-rose-500 hover:text-rose-700 p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 px-1 pt-1">
                      <span>Total Material Expense:</span>
                      <span className="text-emerald-700 font-mono text-sm">
                        ₹{mobileAssignCostForm.partsList.reduce((acc, curr) => acc + (curr.cost || 0), 0)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Technician Notes */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">Technician Notes &amp; Observations</label>
                <textarea
                  rows={2}
                  value={mobileAssignCostForm.notes}
                  onChange={(e) => setMobileAssignCostForm({ ...mobileAssignCostForm, notes: e.target.value })}
                  placeholder="Notes on equipment status, warranty, or required follow-ups..."
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 resize-none"
                />
              </div>

              {/* Actions Footer */}
              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAssignCostSheetOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Assignment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>

    {/* =========================================================================
     * 3. PORTALED MODAL DIALOGS (SHARED / DESKTOP)
     * ========================================================================= */}
    {/* =========================================================================
     * MODAL 1: "+ Add Maintenance Request" (Screen 2) - Portaled
       * MODAL 1: "+ Add Maintenance Request" (Screen 2) - Portaled
       * ========================================================================= */}
      {activeModal === 'ADD' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between">
              {/* Header (Height: 56px) */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Add Maintenance Request
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Create a new maintenance request for hotel assets
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body: Two-Column Split Layout */}
              <div className="flex-1 overflow-y-auto p-5 grid grid-cols-12 gap-5 text-xs">
                {/* Left Panel: Primary Form (Col 1-7) */}
                <div className="col-span-7 space-y-3.5 pr-2 border-r border-slate-100">
                  {/* Row 1: Request Type, Asset / Location, Room No */}
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Request Type *
                      </label>
                      <MoliaanSelect
                        value={addForm.requestType}
                        onChange={(v) =>
                          setAddForm((prev) => ({
                            ...prev,
                            requestType: v,
                            assetType: v
                          }))
                        }
                        options={REQUEST_TYPE_OPTIONS}
                        icon={Wrench}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Asset / Location *
                      </label>
                      <MoliaanSelect
                        value={addForm.assetLocation}
                        onChange={(v) =>
                          setAddForm((prev) => ({ ...prev, assetLocation: v }))
                        }
                        options={LOCATION_OPTIONS}
                        icon={Building}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Room No. *
                      </label>
                      <MoliaanSelect
                        value={addForm.roomNo}
                        onChange={handleRoomNoChange}
                        options={ROOM_OPTIONS}
                        icon={Layers}
                      />
                    </div>
                  </div>

                  {/* Row 2: Priority, Request Date & Time */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Priority *
                      </label>
                      <MoliaanSelect
                        value={addForm.priority}
                        onChange={(v) =>
                          setAddForm((prev) => ({ ...prev, priority: v }))
                        }
                        options={[
                          { label: 'High', value: 'High', badgeClass: 'bg-rose-100 text-rose-800' },
                          { label: 'Medium', value: 'Medium', badgeClass: 'bg-amber-100 text-amber-800' },
                          { label: 'Low', value: 'Low', badgeClass: 'bg-emerald-100 text-emerald-800' }
                        ]}
                        icon={SlidersHorizontal}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Request Date & Time *
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={addForm.requestDate}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, requestDate: e.target.value }))
                          }
                          className="w-1/2 h-9 px-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                        <div className="w-1/2">
                          <MoliaanSelect
                            value={addForm.requestTime}
                            onChange={(v) =>
                              setAddForm((prev) => ({ ...prev, requestTime: v }))
                            }
                            options={TIME_OPTIONS}
                            icon={Clock}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Field 3: Title / Subject */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Title / Subject *
                    </label>
                    <input
                      type="text"
                      value={addForm.title}
                      onChange={(e) =>
                        setAddForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="e.g. AC not cooling properly in room 101"
                      className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-2xs font-medium"
                    />
                  </div>

                  {/* Field 4: Description with Character Limit Counter */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Description *
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {addForm.description.length}/500
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={addForm.description}
                      maxLength={500}
                      onChange={(e) =>
                        setAddForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Detailed breakdown of the issue observed..."
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-2xs resize-none"
                    />
                  </div>

                  {/* Row 5: Assign To (Optional) & Expected Completion */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Assign To (Optional)
                      </label>
                      <MoliaanSelect
                        value={addForm.assignTo}
                        onChange={(v) =>
                          setAddForm((prev) => ({ ...prev, assignTo: v }))
                        }
                        options={STAFF_OPTIONS}
                        placeholder="Choose staff..."
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Expected Completion (Optional)
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={addForm.expectedDate}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, expectedDate: e.target.value }))
                          }
                          className="w-1/2 h-9 px-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                        <div className="w-1/2">
                          <MoliaanSelect
                            value={addForm.expectedTime}
                            onChange={(v) =>
                              setAddForm((prev) => ({ ...prev, expectedTime: v }))
                            }
                            options={TIME_OPTIONS}
                            icon={Clock}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Toggle: Create Task Automatically */}
                  <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <div className="font-semibold text-slate-900 text-[11px]">
                        Create task automatically
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Dispatch job directly to engineering mobile roster
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAddForm((prev) => ({ ...prev, autoTask: !prev.autoTask }))
                      }
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${
                        addForm.autoTask ? 'bg-blue-600 justify-end' : 'bg-slate-300 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                    </button>
                  </div>

                  {/* Notification Info Pill */}
                  <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-[11px] flex items-center gap-2">
                    <Info className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      Notification: Assigned staff and relevant team members will be notified automatically.
                    </span>
                  </div>
                </div>

                {/* Right Panel: Media & Additional Details (Col 8-12) */}
                <div className="col-span-5 space-y-3.5">
                  {/* Attach Photos (Optional) */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Attach Photos (Optional)
                    </label>
                    <div className="border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50/50 rounded-xl p-3 text-center cursor-pointer transition-all">
                      <UploadCloud className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                      <p className="text-[11px] font-medium text-slate-700">
                        Drop images here or <span className="text-blue-600">browse</span>
                      </p>
                      <p className="text-[9px] text-slate-400 mt-0.5">PNG, JPG up to 10MB</p>
                    </div>

                    {/* Uploaded Thumbnails */}
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {addForm.photos.map((item, i) => (
                        <div
                          key={i}
                          className="relative p-2 bg-slate-100 rounded-lg border border-slate-200 text-center group"
                        >
                          <span className="text-[9px] font-bold text-slate-700 block truncate">
                            {item}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setAddForm((prev) => ({
                                ...prev,
                                photos: prev.photos.filter((_, idx) => idx !== i)
                              }))
                            }
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const newName = prompt('Enter photo label (e.g. Valve leak, Motor test):');
                          if (newName) {
                            setAddForm((prev) => ({ ...prev, photos: [...prev.photos, newName] }));
                          }
                        }}
                        className="p-2 border border-dashed border-slate-300 hover:border-blue-500 rounded-lg text-slate-400 hover:text-blue-600 flex items-center justify-center text-sm font-bold"
                        title="Add photo slot"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Additional Details (Optional) */}
                  <div className="p-3 bg-slate-50/70 border border-slate-200 rounded-xl space-y-2">
                    <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                      Additional Details (Optional)
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Floor</span>
                        <input
                          type="text"
                          value={addForm.floor}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, floor: e.target.value }))
                          }
                          className="w-full h-7 px-2 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-800 font-medium"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Area</span>
                        <input
                          type="text"
                          value={addForm.area}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, area: e.target.value }))
                          }
                          className="w-full h-7 px-2 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-800 font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block">Brand</span>
                        <input
                          type="text"
                          value={addForm.brand}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, brand: e.target.value }))
                          }
                          className="w-full h-7 px-2 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-800 font-medium"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Model</span>
                        <input
                          type="text"
                          value={addForm.model}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, model: e.target.value }))
                          }
                          className="w-full h-7 px-2 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-800 font-medium"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">Serial No</span>
                        <input
                          type="text"
                          value={addForm.serialNo}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, serialNo: e.target.value }))
                          }
                          className="w-full h-7 px-2 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-800 font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] text-slate-500">Remarks</span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {addForm.remarks.length}/300
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={addForm.remarks}
                        maxLength={300}
                        onChange={(e) =>
                          setAddForm((prev) => ({ ...prev, remarks: e.target.value }))
                        }
                        placeholder="Internal engineering notes..."
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-800 resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer: Cancel & Save CTA (F8) */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 italic">
                  Press F8 to Save Request, Esc to cancel
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                  >
                    ✕ Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAddRequest}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <span>💾 Save Request (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 2: "Mark as In Progress" (Screen 3) - Portaled
       * ========================================================================= */}
      {activeModal === 'PROGRESS' && activeRequest &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-2xl w-full max-h-[88vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Play className="w-5 h-5 fill-white" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Mark as In Progress
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Update task status to In Progress and add progress details
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs">
                {/* Read-Only Context Strip */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-mono font-bold text-slate-900 text-xs">
                        {activeRequest.code}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Room {activeRequest.room} ({activeRequest.roomType || activeRequest.area})
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700">{activeRequest.requestType}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                        activeRequest.priority === 'High'
                          ? 'bg-rose-100 text-rose-800'
                          : activeRequest.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {activeRequest.priority}
                    </span>
                  </div>
                </div>

                {/* Form Inputs */}
                {/* Row 1: Actual Start Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Actual Start Date *
                    </label>
                    <input
                      type="text"
                      value={progressForm.startDate}
                      onChange={(e) =>
                        setProgressForm((prev) => ({ ...prev, startDate: e.target.value }))
                      }
                      className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Start Time *
                    </label>
                    <MoliaanSelect
                      value={progressForm.startTime}
                      onChange={(v) =>
                        setProgressForm((prev) => ({ ...prev, startTime: v }))
                      }
                      options={TIME_OPTIONS}
                      icon={Clock}
                    />
                  </div>
                </div>

                {/* Row 2: Assigned Staff & Estimated Completion */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Assigned Staff *
                    </label>
                    <MoliaanSelect
                      value={progressForm.assignedStaff}
                      onChange={(v) =>
                        setProgressForm((prev) => ({ ...prev, assignedStaff: v }))
                      }
                      options={STAFF_OPTIONS}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Estimated Completion Time (Optional)
                    </label>
                    <MoliaanSelect
                      value={progressForm.expectedTime}
                      onChange={(v) =>
                        setProgressForm((prev) => ({ ...prev, expectedTime: v }))
                      }
                      options={TIME_OPTIONS}
                      icon={Clock}
                    />
                  </div>
                </div>

                {/* Field 3: Progress Notes */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-700">
                      Progress Notes *
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {progressForm.notes.length}/500
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={progressForm.notes}
                    onChange={(e) =>
                      setProgressForm((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    placeholder="Enter diagnostic findings, current action underway..."
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-2xs resize-none"
                  />
                </div>

                {/* Field 4: Add Photos (Optional) */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Add Photos (Optional)
                  </label>
                  <div className="border border-dashed border-slate-300 rounded-xl p-3 text-center bg-slate-50/50">
                    <UploadCloud className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                    <span className="text-[11px] text-slate-600 font-medium">
                      Click to upload diagnostic photos (PNG, JPG up to 10MB)
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 italic">
                  Press F8 to Mark In Progress
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                  >
                    ✕ Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveInProgress}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Mark as In Progress (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 3: "Mark as Completed" (Screen 4) - Portaled
       * ========================================================================= */}
      {activeModal === 'COMPLETE' && activeRequest &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Mark as Completed
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Update task status to Completed and add completion details
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Read-Only Context Strip */}
              <div className="px-5 pt-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-900">{activeRequest.code}</span>
                    <span className="text-slate-400">•</span>
                    <span className="font-semibold text-slate-800">Room {activeRequest.room}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-600">{activeRequest.requestType}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                      activeRequest.priority === 'High'
                        ? 'bg-rose-100 text-rose-800'
                        : activeRequest.priority === 'Medium'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {activeRequest.priority} Priority
                  </span>
                </div>
              </div>

              {/* Body: Two Column Form */}
              <div className="flex-1 overflow-y-auto p-5 grid grid-cols-12 gap-5 text-xs">
                {/* Left Panel: Completion details & Parts used (Col 1-7) */}
                <div className="col-span-7 space-y-3.5 pr-2 border-r border-slate-100">
                  {/* Completion Date & Time + Completed By */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Completion Date & Time *
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={completeForm.compDate}
                          onChange={(e) =>
                            setCompleteForm((prev) => ({ ...prev, compDate: e.target.value }))
                          }
                          className="w-1/2 h-9 px-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                        />
                        <div className="w-1/2">
                          <MoliaanSelect
                            value={completeForm.compTime}
                            onChange={(v) =>
                              setCompleteForm((prev) => ({ ...prev, compTime: v }))
                            }
                            options={TIME_OPTIONS}
                            icon={Clock}
                          />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Completed By *
                      </label>
                      <MoliaanSelect
                        value={completeForm.completedBy}
                        onChange={(v) =>
                          setCompleteForm((prev) => ({ ...prev, completedBy: v }))
                        }
                        options={STAFF_OPTIONS}
                      />
                    </div>
                  </div>

                  {/* Resolution Details */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Resolution Details *
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {completeForm.resolutionDetails.length}/500
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={completeForm.resolutionDetails}
                      onChange={(e) =>
                        setCompleteForm((prev) => ({
                          ...prev,
                          resolutionDetails: e.target.value
                        }))
                      }
                      placeholder="Specify the engineering actions taken to solve the root problem..."
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 shadow-2xs resize-none"
                    />
                  </div>

                  {/* Actual Time Taken */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Actual Time Taken (Optional)
                    </label>
                    <input
                      type="text"
                      value={completeForm.timeTaken}
                      onChange={(e) =>
                        setCompleteForm((prev) => ({ ...prev, timeTaken: e.target.value }))
                      }
                      placeholder="e.g. 1 Hours 30 Minutes"
                      className="w-full h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-800"
                    />
                  </div>

                  {/* Parts / Material Used (Optional) Table */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold text-slate-700">
                        Parts / Material Used (Optional)
                      </label>
                      <span className="text-[10px] text-slate-400">
                        {completeForm.partsUsed.length} item(s) logged
                      </span>
                    </div>

                    <div className="border border-slate-200 rounded-xl overflow-hidden mb-2">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[9px]">
                          <tr>
                            <th className="py-1.5 px-2.5">Part / Material</th>
                            <th className="py-1.5 px-2.5 w-16 text-center">Qty</th>
                            <th className="py-1.5 px-2.5 w-24">Action</th>
                            <th className="py-1.5 px-2.5 w-10 text-center">Remove</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {completeForm.partsUsed.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50">
                              <td className="py-1.5 px-2.5 font-medium text-slate-800">
                                {p.name}
                              </td>
                              <td className="py-1.5 px-2.5 text-center font-bold text-slate-700">
                                {p.qty}
                              </td>
                              <td className="py-1.5 px-2.5 text-slate-600">
                                <span className="px-1.5 py-0.5 rounded bg-slate-100 font-medium text-[10px]">
                                  {p.action}
                                </span>
                              </td>
                              <td className="py-1.5 px-2.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemovePartItem(p.id)}
                                  className="text-slate-400 hover:text-rose-600 p-0.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Inline Add Item Bar */}
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={completeForm.newPartName}
                        onChange={(e) =>
                          setCompleteForm((prev) => ({ ...prev, newPartName: e.target.value }))
                        }
                        placeholder="Part name (e.g. Copper Washer)..."
                        className="flex-1 h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                      <input
                        type="text"
                        value={completeForm.newPartQty}
                        onChange={(e) =>
                          setCompleteForm((prev) => ({ ...prev, newPartQty: e.target.value }))
                        }
                        placeholder="Qty"
                        className="w-14 h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs text-center"
                      />
                      <button
                        type="button"
                        onClick={handleAddPartItem}
                        className="h-8 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-all shrink-0 cursor-pointer"
                      >
                        + Add Items
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Panel: Checklist, Notes & Photos (Col 8-12) */}
                <div className="col-span-5 space-y-3.5">
                  {/* Completion Checklist */}
                  <div className="p-3 bg-slate-50/70 border border-slate-200 rounded-xl space-y-2">
                    <div className="text-[11px] font-bold text-slate-800 uppercase tracking-wider mb-1">
                      Completion Checklist
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={completeForm.checklist.issueResolved}
                        onChange={(e) =>
                          setCompleteForm((prev) => ({
                            ...prev,
                            checklist: { ...prev.checklist, issueResolved: e.target.checked }
                          }))
                        }
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>Issue has been resolved</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={completeForm.checklist.assetWorking}
                        onChange={(e) =>
                          setCompleteForm((prev) => ({
                            ...prev,
                            checklist: { ...prev.checklist, assetWorking: e.target.checked }
                          }))
                        }
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>Asset is working properly</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={completeForm.checklist.departmentConfirmed}
                        onChange={(e) =>
                          setCompleteForm((prev) => ({
                            ...prev,
                            checklist: { ...prev.checklist, departmentConfirmed: e.target.checked }
                          }))
                        }
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>Guest / Department confirmed</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={completeForm.checklist.areaCleaned}
                        onChange={(e) =>
                          setCompleteForm((prev) => ({
                            ...prev,
                            checklist: { ...prev.checklist, areaCleaned: e.target.checked }
                          }))
                        }
                        className="rounded border-slate-300 text-blue-600"
                      />
                      <span>Area cleaned after work</span>
                    </label>
                  </div>

                  {/* Additional Notes (Optional) with 0/300 Counter */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Additional Notes (Optional)
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {completeForm.additionalNotes.length}/300
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      maxLength={300}
                      value={completeForm.additionalNotes}
                      onChange={(e) =>
                        setCompleteForm((prev) => ({
                          ...prev,
                          additionalNotes: e.target.value
                        }))
                      }
                      placeholder="Notes for housekeeping or shift handover..."
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 resize-none"
                    />
                  </div>

                  {/* Attach Photos Dropzone */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Attach Completion Photos
                    </label>
                    <div className="border border-dashed border-slate-300 rounded-xl p-3 text-center bg-slate-50/50">
                      <UploadCloud className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                      <span className="text-[11px] text-slate-600 font-medium">
                        Upload resolved work photos
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 italic">
                  Press F8 to complete task
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                  >
                    ✕ Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCompleted}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[2.5]" />
                    <span>✓ Mark as Completed (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 4: "Bulk Assign" (Screen 5) - Portaled
       * ========================================================================= */}
      {activeModal === 'BULK' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Bulk Assign
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Assign multiple maintenance requests to a staff member at once
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3.5 text-xs">
                {/* Top Criteria Strip (MoliaanSelect) */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Date Range</label>
                      <input
                        type="text"
                        value={bulkFilter.dateRange}
                        onChange={(e) => setBulkFilter((prev) => ({ ...prev, dateRange: e.target.value }))}
                        className="w-full h-8 px-2.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Area / Location</label>
                      <MoliaanSelect
                        size="sm"
                        value={bulkFilter.area}
                        onChange={(v) => setBulkFilter((prev) => ({ ...prev, area: v }))}
                        options={AREA_FILTER_OPTIONS}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Request Type</label>
                      <MoliaanSelect
                        size="sm"
                        value={bulkFilter.requestType}
                        onChange={(v) => setBulkFilter((prev) => ({ ...prev, requestType: v }))}
                        options={ASSET_TYPE_FILTER_OPTIONS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Priority</label>
                      <MoliaanSelect
                        size="sm"
                        value={bulkFilter.priority}
                        onChange={(v) => setBulkFilter((prev) => ({ ...prev, priority: v }))}
                        options={PRIORITY_FILTER_OPTIONS}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Status</label>
                      <MoliaanSelect
                        size="sm"
                        value={bulkFilter.status}
                        onChange={(v) => setBulkFilter((prev) => ({ ...prev, status: v }))}
                        options={STATUS_FILTER_OPTIONS}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Assign To (Staff Member) *</label>
                      <MoliaanSelect
                        size="sm"
                        value={bulkFilter.assignTo}
                        onChange={(v) => setBulkFilter((prev) => ({ ...prev, assignTo: v }))}
                        options={STAFF_OPTIONS}
                      />
                    </div>
                  </div>
                </div>

                {/* Notice Banner */}
                <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 text-[11px] flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    All selected requests will be assigned to the selected staff member and scheduled with priority tracking.
                  </span>
                </div>

                {/* Multi-Select Table Controls */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-md">
                      {bulkSelectedIds.length} requests selected
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSelectAllBulk}
                      className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                    >
                      ✓ Select All (Filtered)
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={handleSelectNoneBulk}
                      className="text-slate-500 hover:text-slate-700 font-semibold cursor-pointer"
                    >
                      Select None
                    </button>
                  </div>
                </div>

                {/* Compact Table */}
                <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="py-2 px-3 w-10 text-center">✓</th>
                        <th className="py-2 px-3">Date & Time</th>
                        <th className="py-2 px-3">Room / Area</th>
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3">Description</th>
                        <th className="py-2 px-3 text-center">Priority</th>
                        <th className="py-2 px-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {requests.slice(0, 7).map((r) => {
                        const isChecked = bulkSelectedIds.includes(r.id);
                        return (
                          <tr
                            key={r.id}
                            onClick={() => handleToggleBulkRow(r.id)}
                            className={`cursor-pointer transition-colors ${
                              isChecked ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-2 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleBulkRow(r.id)}
                                className="rounded border-slate-300 text-blue-600 cursor-pointer"
                              />
                            </td>
                            <td className="py-2 px-3 whitespace-nowrap text-slate-600">
                              {r.date} {r.time}
                            </td>
                            <td className="py-2 px-3 font-bold text-slate-800">
                              {r.room}
                            </td>
                            <td className="py-2 px-3 text-slate-700">
                              {r.requestType}
                            </td>
                            <td className="py-2 px-3 max-w-xs truncate text-slate-600">
                              {r.title}
                            </td>
                            <td className="py-2 px-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  r.priority === 'High'
                                    ? 'bg-rose-100 text-rose-800'
                                    : r.priority === 'Medium'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                {r.priority}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-center">
                              <span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-[10px] text-slate-700">
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Details: Notes, Expected date & Notification toggle */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-slate-700">
                        Assignment Notes (Optional)
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {bulkFilter.notes.length}/300
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={300}
                      value={bulkFilter.notes}
                      onChange={(e) => setBulkFilter((prev) => ({ ...prev, notes: e.target.value }))}
                      className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Expected Completion Date & Time (Optional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={bulkFilter.expectedDate}
                          onChange={(e) => setBulkFilter((prev) => ({ ...prev, expectedDate: e.target.value }))}
                          className="w-1/2 h-8 px-2 bg-white border border-slate-200 rounded-lg text-xs"
                        />
                        <div className="w-1/2">
                          <MoliaanSelect
                            size="sm"
                            value={bulkFilter.expectedTime}
                            onChange={(v) => setBulkFilter((prev) => ({ ...prev, expectedTime: v }))}
                            options={TIME_OPTIONS}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-xl">
                      <span className="text-[11px] font-medium text-slate-700">
                        Send Notification to Staff
                      </span>
                      <button
                        type="button"
                        onClick={() => setBulkFilter((prev) => ({ ...prev, notifyStaff: !prev.notifyStaff }))}
                        className={`w-9 h-5 rounded-full transition-colors p-0.5 flex items-center ${
                          bulkFilter.notifyStaff ? 'bg-blue-600 justify-end' : 'bg-slate-300 justify-start'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-sm block" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 italic">
                  Press F8 to confirm bulk assignment
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                  >
                    ✕ Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveBulkAssign}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Assign Selected Tasks ({bulkSelectedIds.length})</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 5: "Print Task List" (Screen 6) - Portaled
       * ========================================================================= */}
      {activeModal === 'PRINT' &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Printer className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Print Task List
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Generate and print maintenance task list with filters and formatting options
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body: Two-Column Split (Left Options ~30% | Right Live Sheet ~70%) */}
              <div className="flex-1 overflow-hidden grid grid-cols-12 min-h-0 text-xs">
                {/* Left Panel: Filter Data & Print Options */}
                <div className="col-span-4 p-4 border-r border-slate-200 overflow-y-auto space-y-4 bg-slate-50/50">
                  {/* Section: Filter Data */}
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                      1. Filter Data
                    </h3>
                    <div className="space-y-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5">Area / Location</span>
                        <MoliaanSelect
                          size="sm"
                          value={printFilter.area}
                          onChange={(v) => setPrintFilter((prev) => ({ ...prev, area: v }))}
                          options={AREA_FILTER_OPTIONS}
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5">Asset Type</span>
                        <MoliaanSelect
                          size="sm"
                          value={printFilter.assetType}
                          onChange={(v) => setPrintFilter((prev) => ({ ...prev, assetType: v }))}
                          options={ASSET_TYPE_FILTER_OPTIONS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">Priority</span>
                          <MoliaanSelect
                            size="sm"
                            value={printFilter.priority}
                            onChange={(v) => setPrintFilter((prev) => ({ ...prev, priority: v }))}
                            options={PRIORITY_FILTER_OPTIONS}
                          />
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block mb-0.5">Status</span>
                          <MoliaanSelect
                            size="sm"
                            value={printFilter.status}
                            onChange={(v) => setPrintFilter((prev) => ({ ...prev, status: v }))}
                            options={STATUS_FILTER_OPTIONS}
                          />
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5">Assigned To</span>
                        <MoliaanSelect
                          size="sm"
                          value={printFilter.assignedTo}
                          onChange={(v) => setPrintFilter((prev) => ({ ...prev, assignedTo: v }))}
                          options={STAFF_FILTER_OPTIONS}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section: Print Options */}
                  <div className="pt-3 border-t border-slate-200">
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                      2. Print Options
                    </h3>
                    <div className="space-y-2.5">
                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5">Report Template</span>
                        <MoliaanSelect
                          size="sm"
                          value={printFilter.template}
                          onChange={(v) => setPrintFilter((prev) => ({ ...prev, template: v }))}
                          options={PRINT_REPORT_TEMPLATES}
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500 block mb-0.5">Page Orientation</span>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPrintFilter((prev) => ({ ...prev, orientation: 'Portrait' }))}
                            className={`py-1.5 rounded-lg border text-xs font-semibold ${
                              printFilter.orientation === 'Portrait'
                                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            Portrait
                          </button>
                          <button
                            type="button"
                            onClick={() => setPrintFilter((prev) => ({ ...prev, orientation: 'Landscape' }))}
                            className={`py-1.5 rounded-lg border text-xs font-semibold ${
                              printFilter.orientation === 'Landscape'
                                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            Landscape
                          </button>
                        </div>
                      </div>

                      {/* Checkboxes: Include options */}
                      <div className="space-y-1.5 pt-1">
                        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={printFilter.includeLogo}
                            onChange={(e) => setPrintFilter((prev) => ({ ...prev, includeLogo: e.target.checked }))}
                            className="rounded border-slate-300 text-blue-600"
                          />
                          <span>Show Hotel Logo & Name</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={printFilter.includeFilters}
                            onChange={(e) => setPrintFilter((prev) => ({ ...prev, includeFilters: e.target.checked }))}
                            className="rounded border-slate-300 text-blue-600"
                          />
                          <span>Show Filter Criteria</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={printFilter.includeStaff}
                            onChange={(e) => setPrintFilter((prev) => ({ ...prev, includeStaff: e.target.checked }))}
                            className="rounded border-slate-300 text-blue-600"
                          />
                          <span>Show Assigned Staff</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={printFilter.includeDesc}
                            onChange={(e) => setPrintFilter((prev) => ({ ...prev, includeDesc: e.target.checked }))}
                            className="rounded border-slate-300 text-blue-600"
                          />
                          <span>Show Description</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Panel: Live A4 Printable Sheet Preview */}
                <div className="col-span-8 p-4 bg-slate-100 overflow-y-auto flex flex-col items-center justify-between">
                  {/* Top Pagination controls */}
                  <div className="w-full flex items-center justify-between mb-2 px-2 text-xs">
                    <span className="font-semibold text-slate-600">
                      Print Preview • {printableRequests.length} tasks matching
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500 font-mono">
                        Page {printPage} of {totalPrintPages}
                      </span>
                      <button
                        type="button"
                        disabled={printPage === 1}
                        onClick={() => setPrintPage((p) => Math.max(1, p - 1))}
                        className="px-2 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        disabled={printPage === totalPrintPages}
                        onClick={() => setPrintPage((p) => Math.min(totalPrintPages, p + 1))}
                        className="px-2 py-0.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40"
                      >
                        ›
                      </button>
                    </div>
                  </div>

                  {/* Printable A4 White Sheet */}
                  <div
                    className={`bg-white shadow-md border border-slate-300 p-6 rounded-lg text-slate-900 w-full transition-all ${
                      printFilter.orientation === 'Landscape' ? 'max-w-[760px]' : 'max-w-[560px]'
                    }`}
                  >
                    {/* Header */}
                    <div className="border-b border-slate-300 pb-3 mb-3 text-center">
                      {printFilter.includeLogo && (
                        <div className="text-base font-bold tracking-tight text-slate-900 uppercase">
                          {hotelInfo?.name || 'ABC Grand Hotel'}
                        </div>
                      )}
                      <div className="text-[10px] text-slate-500">
                        {hotelInfo?.city || 'Chhindwara, MP'} • Engineering & Maintenance Department
                      </div>
                      <div className="text-sm font-bold text-blue-900 mt-1 uppercase tracking-wider">
                        Maintenance Task List Report
                      </div>
                      {printFilter.includeFilters && (
                        <div className="text-[9px] text-slate-500 mt-0.5">
                          Date: {printFilter.dateRange} | Area: {printFilter.area} | Status: {printFilter.status}
                        </div>
                      )}
                    </div>

                    {/* Table */}
                    <table className="w-full text-left text-[10px] border-collapse">
                      <thead>
                        <tr className="border-b border-slate-300 text-slate-700 font-bold uppercase">
                          <th className="py-1 px-1.5 w-6 text-center">#</th>
                          <th className="py-1 px-1.5 w-16">Room</th>
                          <th className="py-1 px-1.5 w-20">Type</th>
                          <th className="py-1 px-1.5">Description</th>
                          <th className="py-1 px-1.5 w-14 text-center">Priority</th>
                          <th className="py-1 px-1.5 w-16 text-center">Status</th>
                          {printFilter.includeStaff && <th className="py-1 px-1.5 w-20">Staff</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {pagedPrintItems.map((r, i) => (
                          <tr key={r.id}>
                            <td className="py-1 px-1.5 text-center text-slate-500 font-mono">
                              {(printPage - 1) * 8 + i + 1}
                            </td>
                            <td className="py-1 px-1.5 font-bold">{r.room}</td>
                            <td className="py-1 px-1.5">{r.requestType}</td>
                            <td className="py-1 px-1.5">
                              <span className="font-semibold block">{r.title}</span>
                              {printFilter.includeDesc && (
                                <span className="text-[9px] text-slate-500 line-clamp-1">
                                  {r.description}
                                </span>
                              )}
                            </td>
                            <td className="py-1 px-1.5 text-center font-bold">
                              {r.priority}
                            </td>
                            <td className="py-1 px-1.5 text-center">{r.status}</td>
                            {printFilter.includeStaff && (
                              <td className="py-1 px-1.5 text-slate-700 font-medium truncate">
                                {r.assignedTo || '-'}
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Footer Sign-off Block */}
                    <div className="mt-6 pt-4 border-t border-slate-300 flex items-center justify-between text-[10px] text-slate-600">
                      <div>
                        <span>Generated on: 18 Sep 2026 05:30 PM</span>
                      </div>
                      <div className="flex gap-8">
                        <div className="text-center">
                          <div className="w-24 border-b border-slate-400 mb-1" />
                          <span>Technician Sign</span>
                        </div>
                        <div className="text-center">
                          <div className="w-24 border-b border-slate-400 mb-1" />
                          <span>Supervisor Sign</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 italic">
                  Press F8 or Enter to Print
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                  >
                    ✕ Close
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Now (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =========================================================================
       * MODAL 6: "View Request Details" (Inspector) - Portaled
       * ========================================================================= */}
      {activeModal === 'VIEW' && activeRequest &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-2xl w-full max-h-[88vh] overflow-hidden flex flex-col justify-between">
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-800 text-white flex items-center justify-center shadow-xs">
                    <Eye className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Maintenance Request Details
                    </h2>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {activeRequest.code} • Room {activeRequest.room}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs">
                {/* Status Strip */}
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Status</span>
                    <span className="font-bold text-sm text-slate-900">{activeRequest.status}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Priority</span>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md font-bold text-xs ${
                        activeRequest.priority === 'High'
                          ? 'bg-rose-100 text-rose-800'
                          : activeRequest.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {activeRequest.priority}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Assigned To</span>
                    <span className="font-semibold text-slate-800">{activeRequest.assignedTo || 'Unassigned'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Scheduled</span>
                    <span className="font-semibold text-slate-800">{activeRequest.date} {activeRequest.time}</span>
                  </div>
                </div>

                {/* Title & Description */}
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-900">{activeRequest.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/50 p-3 rounded-xl border border-slate-200">
                    {activeRequest.description}
                  </p>
                </div>

                {/* Asset Specifications */}
                <div className="p-3 bg-slate-50/70 border border-slate-200 rounded-xl space-y-2">
                  <div className="font-bold text-slate-800 uppercase tracking-wider text-[10px]">
                    Asset Specifications
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Brand</span>
                      <span className="font-semibold text-slate-800">{activeRequest.brand || 'Daikin'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Model</span>
                      <span className="font-semibold text-slate-800">{activeRequest.model || 'FTKC50'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Serial No</span>
                      <span className="font-mono text-slate-800">{activeRequest.serialNo || 'DN5P12345'}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Floor / Area</span>
                      <span className="font-semibold text-slate-800">{activeRequest.floor}</span>
                    </div>
                  </div>
                </div>

                {/* Progress or Completion Notes if available */}
                {activeRequest.progressNotes && (
                  <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-xl">
                    <span className="font-bold text-blue-900 block text-[10px] uppercase tracking-wider mb-0.5">
                      Progress Notes
                    </span>
                    <p className="text-blue-800">{activeRequest.progressNotes}</p>
                  </div>
                )}

                {activeRequest.resolutionDetails && (
                  <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl">
                    <span className="font-bold text-emerald-900 block text-[10px] uppercase tracking-wider mb-0.5">
                      Resolution Details ({activeRequest.timeTaken})
                    </span>
                    <p className="text-emerald-800">{activeRequest.resolutionDetails}</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  {activeRequest.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => handleOpenInProgress(activeRequest)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5"
                    >
                      <Play className="w-3 h-3 fill-white" />
                      <span>Start Task</span>
                    </button>
                  )}
                  {activeRequest.status === 'In Progress' && (
                    <button
                      type="button"
                      onClick={() => handleOpenCompleted(activeRequest)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Complete Task</span>
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all"
                >
                  ✕ Close
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
