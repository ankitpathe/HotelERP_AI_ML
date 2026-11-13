import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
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
  User,
  Download,
  Flame,
  Zap,
  Droplets,
  DoorOpen,
  Cpu,
  Tv,
  Wind
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 18 REALISTIC MAINTENANCE REQUESTS DATASET (PERSISTED)
 * ========================================================================= */
const INITIAL_MAINTENANCE_REQUESTS = [
  {
    "id": 1,
    "code": "#MR-20260918-001",
    "date": "18 Sep 2026",
    "time": "10:30 AM",
    "area": "Guest Rooms",
    "room": "101",
    "roomType": "Deluxe Room",
    "floor": "1st Floor",
    "requestType": "AC / Cooling",
    "assetType": "AC / Cooling",
    "brand": "Daikin",
    "model": "FTKC50",
    "serialNo": "DN5P12345",
    "title": "AC not cooling properly",
    "description": "Room 101 guest reported AC unit blowing warm air despite temperature set at 20°C. Compressor making low humming sound.",
    "priority": "High",
    "status": "Pending",
    "assignedTo": "Amit Kumar",
    "assignedRole": "Maintenance Staff",
    "avatar": "AK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "01:00 PM",
    "photos": [
      "AC Unit",
      "Remote",
      "Compressor"
    ],
    "progressNotes": "",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": [
      {
        "id": 1,
        "name": "AC Gas (R32)",
        "qty": "1",
        "action": "Refilled"
      },
      {
        "id": 2,
        "name": "Air Filter",
        "qty": "1",
        "action": "Cleaned"
      }
    ]
  },
  {
    "id": 2,
    "code": "#MR-20260918-002",
    "date": "18 Sep 2026",
    "time": "10:45 AM",
    "area": "Guest Rooms",
    "room": "104",
    "roomType": "Deluxe Room",
    "floor": "1st Floor",
    "requestType": "Plumbing",
    "assetType": "Plumbing",
    "brand": "Jaquar",
    "model": "Fusion FUS-CHR-29001",
    "serialNo": "JQ-88210",
    "title": "Bathroom shower tap leaking continuously",
    "description": "Continuous dripping from shower mixer faucet causing water pooling around the drain basin. Washer needs replacement.",
    "priority": "Medium",
    "status": "In Progress",
    "assignedTo": "Sunil Kumar",
    "assignedRole": "HVAC & Plumbing Lead",
    "avatar": "SK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "02:00 PM",
    "photos": [
      "Shower Mixer",
      "Drain Pan"
    ],
    "progressNotes": "Technician on site, water supply turned off, replacing rubber washer and spindle cartridge.",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": [
      {
        "id": 1,
        "name": "Rubber O-Ring Washer",
        "qty": "2",
        "action": "Replaced"
      }
    ]
  },
  {
    "id": 3,
    "code": "#MR-20260918-003",
    "date": "18 Sep 2026",
    "time": "11:15 AM",
    "area": "Restaurant",
    "room": "Restaurant",
    "roomType": "Ground Floor Dining",
    "floor": "Ground Floor",
    "requestType": "Electrical",
    "assetType": "Electrical",
    "brand": "Bajaj Commercial",
    "model": "BW-600W",
    "serialNo": "BJ-E9942",
    "title": "Buffet warmer heating element tripped",
    "description": "Hot buffet Bain Marie heating element #3 tripped MCB breaker switch during breakfast service setup.",
    "priority": "High",
    "status": "Pending",
    "assignedTo": "Rajesh Verma",
    "assignedRole": "Senior Electrician",
    "avatar": "RV",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "01:30 PM",
    "photos": [
      "Warmer Element",
      "Breaker Box"
    ],
    "progressNotes": "",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": []
  },
  {
    "id": 4,
    "code": "#MR-20260918-004",
    "date": "18 Sep 2026",
    "time": "11:45 AM",
    "area": "Guest Rooms",
    "room": "201",
    "roomType": "Suite",
    "floor": "2nd Floor",
    "requestType": "Furniture",
    "assetType": "Furniture",
    "brand": "Godrej Interio",
    "model": "Sliding Pro 2",
    "serialNo": "GI-45129",
    "title": "Balcony sliding door roller jammed",
    "description": "Heavy sliding glass balcony door is stiff and hard to slide. Bottom roller wheel track has dust buildup or bearing defect.",
    "priority": "Low",
    "status": "In Progress",
    "assignedTo": "Amit Kumar",
    "assignedRole": "Maintenance Staff",
    "avatar": "AK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "03:00 PM",
    "photos": [
      "Door Track"
    ],
    "progressNotes": "Track cleaned and lubricated; replacing worn nylon roller bearings.",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": [
      {
        "id": 1,
        "name": "Nylon Roller 32mm",
        "qty": "2",
        "action": "Replaced"
      }
    ]
  },
  {
    "id": 5,
    "code": "#MR-20260918-005",
    "date": "18 Sep 2026",
    "time": "12:10 PM",
    "area": "Guest Rooms",
    "room": "205",
    "roomType": "Standard Room",
    "floor": "2nd Floor",
    "requestType": "Electrical",
    "assetType": "Electrical",
    "brand": "Philips",
    "model": "Hue Smart Desk",
    "serialNo": "PH-77123",
    "title": "Bedside lamp switch loose contact",
    "description": "Left bedside reading light flickering intermittently when touched. Socket terminal tightened and bulb tested ok.",
    "priority": "Medium",
    "status": "Completed",
    "assignedTo": "Sunil Kumar",
    "assignedRole": "HVAC & Electrical Lead",
    "avatar": "SK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "01:00 PM",
    "photos": [
      "Bedside Lamp"
    ],
    "progressNotes": "Inspected switch wiring.",
    "completionNotes": "Wiring secured, terminal screw tightened, lamp tested 100% operational.",
    "resolutionDetails": "Re-seated internal copper contact and replaced terminal screw.",
    "timeTaken": "45 Minutes",
    "partsUsed": [
      {
        "id": 1,
        "name": "Brass Contact Screw",
        "qty": "1",
        "action": "Replaced"
      }
    ]
  },
  {
    "id": 6,
    "code": "#MR-20260918-006",
    "date": "18 Sep 2026",
    "time": "01:00 PM",
    "area": "Kitchen",
    "room": "Kitchen",
    "roomType": "Main Galley",
    "floor": "Ground Floor",
    "requestType": "Kitchen Equipment",
    "assetType": "Kitchen Equipment",
    "brand": "Blue Star Pro",
    "model": "DF-28L Commercial",
    "serialNo": "BS-99120",
    "title": "Deep fryer temperature thermostat faulty",
    "description": "Fryer oil heating continuously beyond 190°C without shutting off. High-limit thermostat cutoff safety test needed.",
    "priority": "High",
    "status": "In Progress",
    "assignedTo": "Rajesh Verma",
    "assignedRole": "Senior Technician",
    "avatar": "RV",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "03:30 PM",
    "photos": [
      "Thermostat Probe",
      "Control Board"
    ],
    "progressNotes": "Calibration check ongoing; spare Robertshaw thermostat ordered from engineering store.",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": [
      {
        "id": 1,
        "name": "High-limit Thermostat",
        "qty": "1",
        "action": "Installing"
      }
    ]
  },
  {
    "id": 7,
    "code": "#MR-20260918-007",
    "date": "18 Sep 2026",
    "time": "01:30 PM",
    "area": "Guest Rooms",
    "room": "302",
    "roomType": "Suite",
    "floor": "3rd Floor",
    "requestType": "AC / Cooling",
    "assetType": "AC / Cooling",
    "brand": "Voltas",
    "model": "Vertis 1.5T",
    "serialNo": "VT-44019",
    "title": "Water dripping from indoor split unit",
    "description": "Condensed water overflowing from drip tray and wetting wallpaper underneath unit.",
    "priority": "High",
    "status": "Pending",
    "assignedTo": "Amit Kumar",
    "assignedRole": "Maintenance Staff",
    "avatar": "AK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "04:00 PM",
    "photos": [
      "Indoor Unit",
      "Wall Moisture"
    ],
    "progressNotes": "",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": []
  },
  {
    "id": 8,
    "code": "#MR-20260918-008",
    "date": "18 Sep 2026",
    "time": "02:00 PM",
    "area": "Lobby",
    "room": "Lobby",
    "roomType": "Reception Area",
    "floor": "Ground Floor",
    "requestType": "Plumbing",
    "assetType": "Plumbing",
    "brand": "Kohler",
    "model": "Touchless Pro Sens",
    "serialNo": "KH-81203",
    "title": "Restroom sensor flush not actuating",
    "description": "Guest restroom urinal #2 infrared sensor not triggering flush solenoid.",
    "priority": "Medium",
    "status": "Completed",
    "assignedTo": "Sunil Kumar",
    "assignedRole": "HVAC & Plumbing Lead",
    "avatar": "SK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "03:15 PM",
    "photos": [
      "Flush Valve"
    ],
    "progressNotes": "Replaced AA lithium battery pack and cleaned sensor eye.",
    "completionNotes": "Sensor recalibrated to 55cm range; working properly.",
    "resolutionDetails": "Cleaned sensor optical glass and replaced 4x AA lithium cells.",
    "timeTaken": "30 Minutes",
    "partsUsed": [
      {
        "id": 1,
        "name": "AA Lithium Cells",
        "qty": "4",
        "action": "Replaced"
      }
    ]
  },
  {
    "id": 9,
    "code": "#MR-20260918-009",
    "date": "18 Sep 2026",
    "time": "02:15 PM",
    "area": "Guest Rooms",
    "room": "103",
    "roomType": "Deluxe Room",
    "floor": "1st Floor",
    "requestType": "Electrical",
    "assetType": "Electrical",
    "brand": "Haier",
    "model": "MiniChiller 50L",
    "serialNo": "HR-12890",
    "title": "Mini bar refrigerator not chilling",
    "description": "Beverages inside mini bar at room temperature. Defrost heating cycle check.",
    "priority": "Low",
    "status": "Completed",
    "assignedTo": "Rajesh Verma",
    "assignedRole": "Senior Electrician",
    "avatar": "RV",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "03:30 PM",
    "photos": [
      "Mini Fridge"
    ],
    "progressNotes": "Cleaned condenser coil and reset overload protector.",
    "completionNotes": "Temperature dropped to 4°C after 40 minutes runtime.",
    "resolutionDetails": "Dust removed from rear coils and thermostat set to Level 3.",
    "timeTaken": "40 Minutes",
    "partsUsed": []
  },
  {
    "id": 10,
    "code": "#MR-20260918-010",
    "date": "18 Sep 2026",
    "time": "02:45 PM",
    "area": "Guest Rooms",
    "room": "203",
    "roomType": "Standard Room",
    "floor": "2nd Floor",
    "requestType": "Plumbing",
    "assetType": "Plumbing",
    "brand": "Jaquar",
    "model": "Waste Coupling 32mm",
    "serialNo": "JQ-33012",
    "title": "Washbasin drain pipe blocked slowly",
    "description": "Water drains very slowly in guest bathroom washbasin sink. Trap cleanout required.",
    "priority": "Medium",
    "status": "In Progress",
    "assignedTo": "Amit Kumar",
    "assignedRole": "Maintenance Staff",
    "avatar": "AK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "04:30 PM",
    "photos": [
      "Basin Trap"
    ],
    "progressNotes": "P-trap removed; clearing hair obstruction and limescale.",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": [
      {
        "id": 1,
        "name": "Trap Seal Ring",
        "qty": "1",
        "action": "Replaced"
      }
    ]
  },
  {
    "id": 11,
    "code": "#MR-20260918-011",
    "date": "18 Sep 2026",
    "time": "03:00 PM",
    "area": "Guest Rooms",
    "room": "305",
    "roomType": "Suite",
    "floor": "3rd Floor",
    "requestType": "Furniture",
    "assetType": "Furniture",
    "brand": "Hettich",
    "model": "SoftClose Sensys 110",
    "serialNo": "HT-55102",
    "title": "Wardrobe hinge loose on left panel",
    "description": "Wardrobe door misaligned and rubbing against lower frame when closing.",
    "priority": "Low",
    "status": "Completed",
    "assignedTo": "Sunil Kumar",
    "assignedRole": "Technician",
    "avatar": "SK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "04:00 PM",
    "photos": [
      "Cabinet Hinge"
    ],
    "progressNotes": "Hinge mounting screws plugged with hardwood dowel and re-fastened.",
    "completionNotes": "Door aligned and soft-close damper tested.",
    "resolutionDetails": "Reinforced hinge screw holes and adjusted 3D leveling screws.",
    "timeTaken": "35 Minutes",
    "partsUsed": [
      {
        "id": 1,
        "name": "Euro Wood Screws",
        "qty": "4",
        "action": "Installed"
      }
    ]
  },
  {
    "id": 12,
    "code": "#MR-20260918-012",
    "date": "18 Sep 2026",
    "time": "03:20 PM",
    "area": "Parking",
    "room": "Parking",
    "roomType": "Basement B1",
    "floor": "Basement",
    "requestType": "Electrical",
    "assetType": "Electrical",
    "brand": "Crompton Heavy",
    "model": "IndVent 600",
    "serialNo": "CR-77291",
    "title": "Exhaust ventilation fan #2 noisy bearing",
    "description": "Basement parking exhaust fan unit producing grinding metal noise during high ventilation cycle.",
    "priority": "Medium",
    "status": "In Progress",
    "assignedTo": "Rajesh Verma",
    "assignedRole": "Senior Electrician",
    "avatar": "RV",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "05:30 PM",
    "photos": [
      "Exhaust Motor"
    ],
    "progressNotes": "Fan isolated from power grid, belt drive inspected, bearing greasing underway.",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": [
      {
        "id": 1,
        "name": "Lithium EP2 Grease",
        "qty": "1",
        "action": "Applied"
      }
    ]
  },
  {
    "id": 13,
    "code": "#MR-20260918-013",
    "date": "18 Sep 2026",
    "time": "03:45 PM",
    "area": "Guest Rooms",
    "room": "202",
    "roomType": "Deluxe Room",
    "floor": "2nd Floor",
    "requestType": "AC / Cooling",
    "assetType": "AC / Cooling",
    "brand": "Daikin",
    "model": "Inverter FTKG35",
    "serialNo": "DK-00912",
    "title": "Thermostat display error code E4",
    "description": "Digital wall controller blinking error code E4 (drain pan level float switch triggered).",
    "priority": "High",
    "status": "Pending",
    "assignedTo": "Amit Kumar",
    "assignedRole": "Maintenance Staff",
    "avatar": "AK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "05:00 PM",
    "photos": [
      "Controller Display"
    ],
    "progressNotes": "",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": []
  },
  {
    "id": 14,
    "code": "#MR-20260918-014",
    "date": "18 Sep 2026",
    "time": "04:00 PM",
    "area": "Lobby",
    "room": "Lobby",
    "roomType": "Main Entrance",
    "floor": "Ground Floor",
    "requestType": "Furniture",
    "assetType": "Furniture",
    "brand": "Dorma Automatics",
    "model": "ES 200 Easy",
    "serialNo": "DM-99432",
    "title": "Automatic sliding glass door jerky movement",
    "description": "Main lobby entrance door stutters midway through closing cycle when pedestrian walks through.",
    "priority": "High",
    "status": "In Progress",
    "assignedTo": "Sunil Kumar",
    "assignedRole": "HVAC & Maintenance Lead",
    "avatar": "SK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "05:45 PM",
    "photos": [
      "Door Controller"
    ],
    "progressNotes": "Toothed drive belt tension checked and floor guide pin adjusted.",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": [
      {
        "id": 1,
        "name": "Floor Guide Bushing",
        "qty": "1",
        "action": "Replaced"
      }
    ]
  },
  {
    "id": 15,
    "code": "#MR-20260918-015",
    "date": "18 Sep 2026",
    "time": "04:15 PM",
    "area": "Guest Rooms",
    "room": "105",
    "roomType": "Standard Room",
    "floor": "1st Floor",
    "requestType": "Electrical",
    "assetType": "Electrical",
    "brand": "Samsung",
    "model": "Crystal 4K 43\"",
    "serialNo": "SM-43K990",
    "title": "Smart TV HDMI port loose connection",
    "description": "Set-top box video feeds flicker black intermittently when TV bracket is angled.",
    "priority": "Low",
    "status": "Completed",
    "assignedTo": "Rajesh Verma",
    "assignedRole": "Senior Technician",
    "avatar": "RV",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "05:00 PM",
    "photos": [
      "TV Wall Mount"
    ],
    "progressNotes": "Inspected HDMI cable.",
    "completionNotes": "Defective HDMI braided cable replaced; cable management tied securely behind bracket.",
    "resolutionDetails": "Replaced damaged HDMI 2.0 cable with high-speed gold plated lead.",
    "timeTaken": "20 Minutes",
    "partsUsed": [
      {
        "id": 1,
        "name": "Gold-Plated HDMI 2.0 Cable",
        "qty": "1",
        "action": "Replaced"
      }
    ]
  },
  {
    "id": 16,
    "code": "#MR-20260918-016",
    "date": "18 Sep 2026",
    "time": "04:30 PM",
    "area": "Guest Rooms",
    "room": "204",
    "roomType": "Standard Room",
    "floor": "2nd Floor",
    "requestType": "Plumbing",
    "assetType": "Plumbing",
    "brand": "Racold",
    "model": "Omnis Lux Plus 25L",
    "serialNo": "RC-25091",
    "title": "Geyser hot water low pressure",
    "description": "Water pressure from hot water line is noticeably lower than cold inlet pipe.",
    "priority": "Medium",
    "status": "Completed",
    "assignedTo": "Amit Kumar",
    "assignedRole": "Maintenance Staff",
    "avatar": "AK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "05:15 PM",
    "photos": [
      "Water Heater Inlet"
    ],
    "progressNotes": "Pressure relief valve and inlet filter checked.",
    "completionNotes": "Cleaned inlet strainer of limescale sediment; normal 2.2 bar pressure restored.",
    "resolutionDetails": "Sediment flush carried out and copper braided inlet hose renewed.",
    "timeTaken": "45 Minutes",
    "partsUsed": [
      {
        "id": 1,
        "name": "Braided Stainless Hose 1/2\"",
        "qty": "1",
        "action": "Replaced"
      }
    ]
  },
  {
    "id": 17,
    "code": "#MR-20260918-017",
    "date": "18 Sep 2026",
    "time": "04:45 PM",
    "area": "Kitchen",
    "room": "Kitchen",
    "roomType": "Bakery Section",
    "floor": "Ground Floor",
    "requestType": "Kitchen Equipment",
    "assetType": "Kitchen Equipment",
    "brand": "Sinmag",
    "model": "Deck Oven SK-202",
    "serialNo": "SG-22019",
    "title": "Deck oven door seal gasket damaged",
    "description": "Silicone heat gasket on lower chamber door cracked, causing hot air leak and uneven baking temperature.",
    "priority": "High",
    "status": "Pending",
    "assignedTo": "Rajesh Verma",
    "assignedRole": "Senior Technician",
    "avatar": "RV",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "06:00 PM",
    "photos": [
      "Oven Door Gasket"
    ],
    "progressNotes": "",
    "completionNotes": "",
    "resolutionDetails": "",
    "timeTaken": "",
    "partsUsed": []
  },
  {
    "id": 18,
    "code": "#MR-20260918-018",
    "date": "18 Sep 2026",
    "time": "05:00 PM",
    "area": "Guest Rooms",
    "room": "301",
    "roomType": "Suite",
    "floor": "3rd Floor",
    "requestType": "AC / Cooling",
    "assetType": "AC / Cooling",
    "brand": "Hitachi",
    "model": "Kashikoi 300 2T",
    "serialNo": "HT-30018",
    "title": "Remote control battery compartment oxidized",
    "description": "AC wireless remote not turning on. Battery spring terminals corroded due to old leak.",
    "priority": "Low",
    "status": "Completed",
    "assignedTo": "Sunil Kumar",
    "assignedRole": "HVAC & Maintenance Lead",
    "avatar": "SK",
    "expectedDate": "18 Sep 2026",
    "expectedTime": "05:30 PM",
    "photos": [
      "AC Remote"
    ],
    "progressNotes": "Terminals cleaned with isopropyl alcohol and new alkaline batteries installed.",
    "completionNotes": "Remote tested with infrared camera sensor; signals firing crisply.",
    "resolutionDetails": "Cleaned copper contacts and installed 2x Duracell AAA batteries.",
    "timeTaken": "15 Minutes",
    "partsUsed": [
      {
        "id": 1,
        "name": "AAA Alkaline Batteries",
        "qty": "2",
        "action": "Replaced"
      }
    ]
  }
];

/* =========================================================================
 * HOTEL ASSET REGISTRY (ALT+2)
 * ========================================================================= */
const ASSETS_DATA = [
  {
    id: 'AST-AC-101',
    name: 'Daikin 1.5T Inverter Split AC',
    category: 'AC / Cooling',
    area: 'Room 101',
    brand: 'Daikin',
    model: 'FTKC50',
    serialNo: 'DN5P12345',
    status: 'Under Repair',
    installDate: '12 Jan 2024',
    lastService: '12 Aug 2026',
    nextPM: '20 Sep 2026',
    healthScore: 68
  },
  {
    id: 'AST-PL-104',
    name: 'Jaquar Fusion Concealed Shower Mixer',
    category: 'Plumbing',
    area: 'Room 104',
    brand: 'Jaquar',
    model: 'Fusion FUS-CHR-29001',
    serialNo: 'JQ-88210',
    status: 'In Progress',
    installDate: '15 Mar 2023',
    lastService: '04 Jul 2026',
    nextPM: '04 Oct 2026',
    healthScore: 74
  },
  {
    id: 'AST-EL-RES1',
    name: 'Bajaj Commercial Bain Marie Warmer 600W',
    category: 'Electrical',
    area: 'Restaurant',
    brand: 'Bajaj Commercial',
    model: 'BW-600W',
    serialNo: 'BJ-E9942',
    status: 'Fault Reported',
    installDate: '20 Nov 2023',
    lastService: '15 May 2026',
    nextPM: '15 Sep 2026',
    healthScore: 55
  },
  {
    id: 'AST-LIFT-01',
    name: 'Otis Gen2 Commercial Passenger Elevator #1',
    category: 'Machinery / Elevators',
    area: 'Main Lobby',
    brand: 'Otis',
    model: 'Gen2-8P',
    serialNo: 'OT-98442',
    status: 'Operational (PM Due)',
    installDate: '10 Feb 2022',
    lastService: '01 Aug 2026',
    nextPM: '22 Sep 2026',
    healthScore: 89
  },
  {
    id: 'AST-REF-KT1',
    name: 'Carrier Walk-In Deep Chiller 500L',
    category: 'Refrigeration',
    area: 'Main Kitchen',
    brand: 'Carrier Commercial',
    model: 'CR-500-CHL',
    serialNo: 'CR-K9921',
    status: 'Operational',
    installDate: '05 Aug 2023',
    lastService: '20 Aug 2026',
    nextPM: '20 Oct 2026',
    healthScore: 92
  },
  {
    id: 'AST-TV-105',
    name: 'Samsung 43\" Hospitality Smart LED TV',
    category: 'Appliances',
    area: 'Room 105',
    brand: 'Samsung',
    model: 'HG43AU800',
    serialNo: 'SM-77412',
    status: 'Operational',
    installDate: '14 May 2024',
    lastService: '10 Jun 2026',
    nextPM: '10 Dec 2026',
    healthScore: 96
  },
  {
    id: 'AST-GEY-204',
    name: 'Racold 25L Vertical Storage Geyser',
    category: 'Plumbing / HVAC',
    area: 'Room 204',
    brand: 'Racold',
    model: 'Omnis Lux Plus 25L',
    serialNo: 'RC-G4421',
    status: 'Operational',
    installDate: '18 Nov 2023',
    lastService: '18 Jul 2026',
    nextPM: '18 Oct 2026',
    healthScore: 90
  },
  {
    id: 'AST-GEN-01',
    name: 'Kirloskar 125kVA Silent Diesel Generator',
    category: 'Power & Utility',
    area: 'Utility Yard',
    brand: 'Kirloskar',
    model: 'KG1-125WS',
    serialNo: 'KG-88319',
    status: 'Operational (Standby)',
    installDate: '05 Jan 2022',
    lastService: '28 Aug 2026',
    nextPM: '28 Sep 2026',
    healthScore: 94
  }
];

/* =========================================================================
 * PREVENTIVE MAINTENANCE SCHEDULES (ALT+3)
 * ========================================================================= */
const PM_SCHEDULES = [
  {
    id: 'PM-2026-001',
    title: 'HVAC Air Filter & Coil Deep Cleaning (Rooms 101-110)',
    area: 'Guest Rooms (Floor 1)',
    category: 'AC / Cooling',
    frequency: 'Monthly',
    nextDue: '20 Sep 2026',
    assignedTo: 'Amit Kumar',
    status: 'Due Soon',
    tasks: ['Vacuum indoor filters', 'Wash condensing coils', 'Inspect condensate drain line', 'Check refrigerant pressures']
  },
  {
    id: 'PM-2026-002',
    title: 'Passenger Elevator #1 Safety Governor & Cable Inspection',
    area: 'Main Lobby',
    category: 'Machinery',
    frequency: 'Quarterly',
    nextDue: '22 Sep 2026',
    assignedTo: 'Otis AMC Engineer',
    status: 'Scheduled',
    tasks: ['Test emergency governor switch', 'Inspect wire rope tension', 'Check pit buffer oil', 'Test car door interlocks']
  },
  {
    id: 'PM-2026-003',
    title: 'Overhead 20,000L Water Tank Disinfection & Chlorination',
    area: 'Rooftop Utility',
    category: 'Plumbing',
    frequency: 'Bi-Monthly',
    nextDue: '25 Sep 2026',
    assignedTo: 'Rajesh Verma',
    status: 'Scheduled',
    tasks: ['Empty & scrub inner tank sediment', 'Apply food-grade UV/chlorine dose', 'Test TDS & hardness at outlet']
  },
  {
    id: 'PM-2026-004',
    title: '125kVA Diesel Generator 50-Hour Load Run & Battery Check',
    area: 'Utility Yard',
    category: 'Power & Utility',
    frequency: 'Monthly',
    nextDue: '28 Sep 2026',
    assignedTo: 'Sunil Kumar',
    status: 'Upcoming',
    tasks: ['Check lube oil viscosity & level', 'Measure battery specific gravity', 'Run under 50% load for 20 mins']
  },
  {
    id: 'PM-2026-005',
    title: 'Commercial Kitchen Exhaust Hood & Grease Trap Degreasing',
    area: 'Main Kitchen',
    category: 'Fire Safety & Exhaust',
    frequency: 'Bi-Weekly',
    nextDue: '19 Sep 2026',
    assignedTo: 'Deepak Service',
    status: 'Due Soon',
    tasks: ['Scrape baffle filters', 'Degrease plenum chamber', 'Inspect rooftop exhaust fan motor & belt']
  }
];

/* =========================================================================
 * SPARE PARTS & MATERIALS CATALOG (INVENTORY INTEGRATION)
 * ========================================================================= */
const SPARE_PARTS_CATALOG = [
  { id: 'PART-01', name: 'AC Capacitor 45uF (Daikin/Carrier)', unitPrice: 280, unit: 'Pcs', inStock: 14 },
  { id: 'PART-02', name: 'AC Gas R32 Canister (1 Kg)', unitPrice: 850, unit: 'Can', inStock: 8 },
  { id: 'PART-03', name: 'Jaquar Ceramic Disc Spindle Cartridge 35mm', unitPrice: 450, unit: 'Pcs', inStock: 12 },
  { id: 'PART-04', name: 'Heavy-Duty Teflon Tape (Pack of 5)', unitPrice: 40, unit: 'Roll', inStock: 35 },
  { id: 'PART-05', name: 'Rubber O-Ring Washer Assortment Kit', unitPrice: 35, unit: 'Set', inStock: 22 },
  { id: 'PART-06', name: 'Schneider 16A Single Pole MCB Breaker', unitPrice: 190, unit: 'Pcs', inStock: 18 },
  { id: 'PART-07', name: 'LED Bulb 9W Warm White B22 (Philips)', unitPrice: 120, unit: 'Pcs', inStock: 40 },
  { id: 'PART-08', name: 'WD-40 Specialist Penetrant Spray 400ml', unitPrice: 380, unit: 'Can', inStock: 9 },
  { id: 'PART-09', name: 'Wardrobe Hydraulic Soft-Close Hinge', unitPrice: 160, unit: 'Pair', inStock: 15 },
  { id: 'PART-10', name: 'High-Temp Oven Silicone Door Gasket (1m)', unitPrice: 650, unit: 'Metre', inStock: 6 }
];

/* =========================================================================
 * TECHNICIANS & ENGINEERING STAFF
 * ========================================================================= */
const STAFF_OPTIONS = [
  { label: 'Amit Kumar (AC / HVAC Specialist)', value: 'Amit Kumar', role: 'HVAC Specialist', avatar: 'AK', phone: '+91 98101 22334' },
  { label: 'Sunil Kumar (HVAC & Mechanical Lead)', value: 'Sunil Kumar', role: 'HVAC & Mechanical Lead', avatar: 'SK', phone: '+91 98112 33445' },
  { label: 'Rajesh Verma (Senior Electrician)', value: 'Rajesh Verma', role: 'Senior Electrician', avatar: 'RV', phone: '+91 98223 44556' },
  { label: 'Suresh Patil (Plumbing & Sanitation)', value: 'Suresh Patil', role: 'Plumbing Specialist', avatar: 'SP', phone: '+91 98334 55667' },
  { label: 'Vikram Singh (Carpentry & Civil)', value: 'Vikram Singh', role: 'General Maintenance', avatar: 'VS', phone: '+91 98445 66778' }
];

const AREA_OPTIONS = [
  'All Areas',
  'Guest Rooms',
  'Restaurant & F&B',
  'Kitchen',
  'Lobby & Public',
  'Parking & Exterior'
];

const PRIORITY_OPTIONS = [
  'All Priorities',
  'Low',
  'Medium',
  'High',
  'Critical / Emergency'
];

const STATUS_OPTIONS = [
  'All Status',
  'Pending',
  'In Progress',
  'Completed'
];

export default function MaintenanceModule() {
  const navigate = useNavigate();
  const { notify, updateRoomCleaning, updateRoomStatus, rooms } = useHotelContext();

  // 1. Core State with LocalStorage Persistence
  const [requests, setRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_maintenance_requests');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Could not read saved maintenance requests', e);
    }
    return INITIAL_MAINTENANCE_REQUESTS;
  });

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('moliaan_erp_maintenance_requests', JSON.stringify(requests));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.warn('Could not persist maintenance requests', e);
    }
  }, [requests]);

  // 2. Active Tab & Views ('task-list', 'assets', 'pm-schedule', 'reports')
  const [activeTab, setActiveTab] = useState('task-list');

  // 3. Selection & Keyboard Navigation
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [focusedIndex, setFocusedIndex] = useState(0);

  // 4. Filters & Search Toolbar
  const [searchQuery, setSearchQuery] = useState('');
  const [filterArea, setFilterArea] = useState('All Areas');
  const [filterPriority, setFilterPriority] = useState('All Priorities');
  const [filterStatus, setFilterStatus] = useState('All Status');
  const [activeFilterPill, setActiveFilterPill] = useState('all');
  const [dateRange, setDateRange] = useState('All Time'); // 'Today', 'This Week', 'All Time'

  // 5. Modals State
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isPrintSlipOpen, setIsPrintSlipOpen] = useState(false);
  const [printSlipTicket, setPrintSlipTicket] = useState(null);

  // Modal Editing Draft State
  const [draftTechnician, setDraftTechnician] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftParts, setDraftParts] = useState([]);
  const [releaseRoomChecked, setReleaseRoomChecked] = useState(false);
  const [selectedPartToAdd, setSelectedPartToAdd] = useState('');
  const [partQtyToAdd, setPartQtyToAdd] = useState(1);

  // New Request Form State
  const [newForm, setNewForm] = useState({
    area: 'Guest Rooms',
    room: '101',
    requestType: 'AC / Cooling',
    priority: 'Medium',
    title: '',
    description: '',
    assignedTo: 'Amit Kumar',
    expectedDate: '18 Sep 2026',
    expectedTime: '02:00 PM'
  });

  // Bulk Assign Tech State
  const [bulkTech, setBulkTech] = useState('Amit Kumar');

  // Search input ref
  const searchInputRef = useRef(null);
  const tableRef = useRef(null);

  // 6. Metrics Calculation
  const metrics = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter(r => r.status === 'Pending').length;
    const inProgress = requests.filter(r => r.status === 'In Progress').length;
    const completed = requests.filter(r => r.status === 'Completed').length;
    return { total, pending, inProgress, completed };
  }, [requests]);

  // Quick Filter Pills Definition
  const FILTER_PILLS = useMemo(() => [
    { id: 'all', label: 'All', count: requests.length },
    { id: 'open', label: 'Open', count: metrics.pending },
    { id: 'in-progress', label: 'In Progress', count: metrics.inProgress },
    { id: 'resolved', label: 'Resolved', count: metrics.completed },
    { id: 'urgent-critical', label: 'Urgent / Critical', count: requests.filter(r => r.priority === 'High' || r.priority === 'Critical' || (r.priority && r.priority.includes('Emergency'))).length },
    { id: 'electrical', label: 'Electrical', count: requests.filter(r => (r.requestType || '').toLowerCase().includes('electr')).length },
    { id: 'plumbing', label: 'Plumbing', count: requests.filter(r => (r.requestType || '').toLowerCase().includes('plumb')).length },
    { id: 'hvac', label: 'HVAC', count: requests.filter(r => {
      const t = (r.requestType || '').toLowerCase();
      return t.includes('ac') || t.includes('cool') || t.includes('hvac');
    }).length }
  ], [requests, metrics]);

  // 7. Filtered Requests Pipeline
  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      // Quick Filter Pills
      if (activeFilterPill === 'open' && req.status !== 'Pending') return false;
      if (activeFilterPill === 'in-progress' && req.status !== 'In Progress') return false;
      if (activeFilterPill === 'resolved' && req.status !== 'Completed') return false;
      if (activeFilterPill === 'urgent-critical') {
        const p = req.priority || '';
        if (!['Critical', 'High', 'Emergency'].includes(p) && !p.includes('Critical')) return false;
      }
      if (activeFilterPill === 'electrical' && !(req.requestType || '').toLowerCase().includes('electr')) return false;
      if (activeFilterPill === 'plumbing' && !(req.requestType || '').toLowerCase().includes('plumb')) return false;
      if (activeFilterPill === 'hvac') {
        const t = (req.requestType || '').toLowerCase();
        if (!t.includes('ac') && !t.includes('cool') && !t.includes('hvac')) return false;
      }

      // Area Filter
      if (filterArea !== 'All Areas') {
        if (filterArea === 'Guest Rooms' && req.area !== 'Guest Rooms') return false;
        if (filterArea === 'Restaurant & F&B' && !['Restaurant', 'F&B'].includes(req.area)) return false;
        if (filterArea === 'Kitchen' && req.area !== 'Kitchen') return false;
        if (filterArea === 'Lobby & Public' && !['Lobby', 'Common Area', 'Public'].includes(req.area)) return false;
        if (filterArea === 'Parking & Exterior' && !['Parking', 'Utility Yard'].includes(req.area)) return false;
      }

      // Priority Filter
      if (filterPriority !== 'All Priorities') {
        if (filterPriority === 'Critical / Emergency') {
          if (!['Critical', 'Emergency'].includes(req.priority)) return false;
        } else if (req.priority !== filterPriority) {
          return false;
        }
      }

      // Status Filter
      if (filterStatus !== 'All Status' && req.status !== filterStatus) {
        return false;
      }

      // Search Query Filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesCode = req.code?.toLowerCase().includes(q);
        const matchesRoom = req.room?.toLowerCase().includes(q);
        const matchesArea = req.area?.toLowerCase().includes(q);
        const matchesTitle = req.title?.toLowerCase().includes(q);
        const matchesDesc = req.description?.toLowerCase().includes(q);
        const matchesTech = req.assignedTo?.toLowerCase().includes(q);
        const matchesAsset = (req.brand + ' ' + req.model + ' ' + req.assetType).toLowerCase().includes(q);
        if (!matchesCode && !matchesRoom && !matchesArea && !matchesTitle && !matchesDesc && !matchesTech && !matchesAsset) {
          return false;
        }
      }

      return true;
    });
  }, [requests, activeFilterPill, filterArea, filterPriority, filterStatus, searchQuery]);

  // Keep focused index within bounds
  useEffect(() => {
    if (focusedIndex >= filteredRequests.length) {
      setFocusedIndex(Math.max(0, filteredRequests.length - 1));
    }
  }, [filteredRequests.length, focusedIndex]);

  // 8. Open Ticket Detail Modal
  const handleOpenDetail = useCallback((ticket) => {
    setSelectedTicket(ticket);
    setDraftTechnician(ticket.assignedTo || 'Amit Kumar');
    setDraftNotes(ticket.progressNotes || ticket.completionNotes || '');
    setDraftParts(ticket.partsUsed || []);
    setReleaseRoomChecked(ticket.area === 'Guest Rooms');
    setIsDetailModalOpen(true);
  }, []);

  // 9. Fast-Forward Status (Inline 'U' or button)
  const handleFastForwardStatus = useCallback((id) => {
    setRequests(prev => prev.map(item => {
      if (item.id === id) {
        let nextStatus = 'Pending';
        if (item.status === 'Pending') nextStatus = 'In Progress';
        else if (item.status === 'In Progress') nextStatus = 'Completed';
        else if (item.status === 'Completed') nextStatus = 'Pending';

        if (notify) notify(`Ticket ${item.code} updated to ${nextStatus}`, 'info');
        return {
          ...item,
          status: nextStatus,
          completionNotes: nextStatus === 'Completed' ? (item.completionNotes || 'Work verified & completed.') : item.completionNotes
        };
      }
      return item;
    }));
  }, [notify]);

  // 10. Quick Assign Tech
  const handleAssignTech = useCallback((ticketId, techName) => {
    setRequests(prev => prev.map(item => {
      if (item.id === ticketId) {
        const staffObj = STAFF_OPTIONS.find(s => s.value === techName);
        return {
          ...item,
          assignedTo: techName,
          assignedRole: staffObj?.role || 'Maintenance Staff',
          avatar: staffObj?.avatar || 'ST'
        };
      }
      return item;
    }));
    if (notify) notify(`Assigned to ${techName}`, 'success');
  }, [notify]);

  // 11. Add Part to Detail Draft
  const handleAddPartToDraft = () => {
    if (!selectedPartToAdd) return;
    const catalogItem = SPARE_PARTS_CATALOG.find(p => p.id === selectedPartToAdd);
    if (!catalogItem) return;

    setDraftParts(prev => [
      ...prev,
      {
        id: Date.now(),
        partId: catalogItem.id,
        name: catalogItem.name,
        qty: String(partQtyToAdd || 1),
        unitPrice: catalogItem.unitPrice,
        action: 'Installed & Tested'
      }
    ]);
    setSelectedPartToAdd('');
    setPartQtyToAdd(1);
  };

  // Remove Part from Draft
  const handleRemoveDraftPart = (idx) => {
    setDraftParts(prev => prev.filter((_, i) => i !== idx));
  };

  // 12. Save & Close Ticket Modal
  const handleSaveTicketDetail = (markAsCompleted = false) => {
    if (!selectedTicket) return;

    const newStatus = markAsCompleted ? 'Completed' : selectedTicket.status;
    const staffObj = STAFF_OPTIONS.find(s => s.value === draftTechnician);

    // If room release checked and area is guest room, sync to Front Desk as DIRTY
    if (markAsCompleted && releaseRoomChecked && selectedTicket.room) {
      if (updateRoomCleaning) {
        updateRoomCleaning(selectedTicket.room, 'Dirty');
      }
      if (updateRoomStatus) {
        updateRoomStatus(selectedTicket.room, 'Dirty', { note: 'Released from maintenance' });
      }
      try {
        const cleaningState = JSON.parse(localStorage.getItem('moliaan_erp_room_cleaning') || '{}');
        cleaningState[selectedTicket.room] = 'Dirty';
        localStorage.setItem('moliaan_erp_room_cleaning', JSON.stringify(cleaningState));
      } catch (e) {
        console.warn('Room cleaning localStorage sync', e);
      }
      if (notify) notify(`Room ${selectedTicket.room} released to Front Desk (Status: DIRTY)`, 'success');
    }

    // Deduct inventory parts if any
    if (draftParts.length > 0) {
      try {
        const inventoryStr = localStorage.getItem('moliaan_inventory_items');
        if (inventoryStr) {
          const invList = JSON.parse(inventoryStr);
          if (Array.isArray(invList)) {
            const updatedInv = invList.map(invItem => {
              const matchedPart = draftParts.find(dp => dp.name.toLowerCase().includes(invItem.name?.toLowerCase()) || invItem.name?.toLowerCase().includes(dp.name.toLowerCase()));
              if (matchedPart) {
                const deduction = Number(matchedPart.qty) || 1;
                return {
                  ...invItem,
                  currentStock: Math.max(0, (Number(invItem.currentStock) || 0) - deduction)
                };
              }
              return invItem;
            });
            localStorage.setItem('moliaan_inventory_items', JSON.stringify(updatedInv));
          }
        }
      } catch (err) {
        console.warn('Inventory deduction error', err);
      }
    }

    setRequests(prev => prev.map(item => {
      if (item.id === selectedTicket.id) {
        return {
          ...item,
          status: newStatus,
          assignedTo: draftTechnician,
          assignedRole: staffObj?.role || item.assignedRole,
          avatar: staffObj?.avatar || item.avatar,
          progressNotes: draftNotes,
          completionNotes: markAsCompleted ? (draftNotes || 'Maintenance verified and resolved.') : item.completionNotes,
          partsUsed: draftParts
        };
      }
      return item;
    }));

    if (notify) {
      notify(markAsCompleted ? `Ticket ${selectedTicket.code} closed successfully` : `Ticket ${selectedTicket.code} updated`, 'success');
    }

    setIsDetailModalOpen(false);
    setSelectedTicket(null);
  };

  // 13. Create New Maintenance Request (F1)
  const handleCreateNewRequest = (e) => {
    if (e) e.preventDefault();
    if (!newForm.title.trim()) {
      if (notify) notify('Please provide an issue title', 'error');
      return;
    }

    const nextId = requests.length > 0 ? Math.max(...requests.map(r => r.id || 0)) + 1 : 1;
    const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const datePrefix = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const code = `#MR-${datePrefix}-${String(nextId).padStart(3, '0')}`;
    const staffObj = STAFF_OPTIONS.find(s => s.value === newForm.assignedTo);

    const newTicket = {
      id: nextId,
      code,
      date: dateStr,
      time: timeStr,
      reportedBy: 'Rahul Sharma (General Manager)',
      area: newForm.area,
      room: newForm.room,
      roomType: newForm.area === 'Guest Rooms' ? `Room ${newForm.room}` : newForm.area,
      floor: newForm.room.startsWith('1') ? '1st Floor' : newForm.room.startsWith('2') ? '2nd Floor' : 'Ground Floor',
      requestType: newForm.requestType,
      assetType: newForm.requestType,
      brand: 'Standard Asset',
      model: 'General Unit',
      serialNo: `AST-${Date.now().toString().slice(-5)}`,
      title: newForm.title,
      description: newForm.description || newForm.title,
      priority: newForm.priority,
      status: 'Pending',
      cost: newForm.cost || 0,
      assignedTo: newForm.assignedTo,
      assignedRole: staffObj?.role || 'Maintenance Staff',
      avatar: staffObj?.avatar || 'AK',
      expectedDate: newForm.expectedDate,
      expectedTime: newForm.expectedTime,
      photos: [],
      progressNotes: '',
      completionNotes: '',
      resolutionDetails: '',
      timeTaken: '',
      partsUsed: []
    };

    setRequests(prev => [newTicket, ...prev]);
    if (notify) notify(`Created maintenance ticket ${code}`, 'success');
    setIsNewModalOpen(false);
    setNewForm({
      area: 'Guest Rooms',
      room: '101',
      requestType: 'AC / Cooling',
      priority: 'Medium',
      title: '',
      description: '',
      assignedTo: 'Amit Kumar',
      expectedDate: '18 Sep 2026',
      expectedTime: '02:00 PM'
    });
  };

  // 14. Bulk Actions
  const handleBulkAssign = () => {
    if (selectedIds.size === 0) {
      if (notify) notify('No requests selected', 'error');
      return;
    }
    const staffObj = STAFF_OPTIONS.find(s => s.value === bulkTech);
    setRequests(prev => prev.map(item => {
      if (selectedIds.has(item.id)) {
        return {
          ...item,
          assignedTo: bulkTech,
          assignedRole: staffObj?.role || item.assignedRole,
          avatar: staffObj?.avatar || item.avatar
        };
      }
      return item;
    }));
    if (notify) notify(`Assigned ${selectedIds.size} request(s) to ${bulkTech}`, 'success');
    setIsAssignModalOpen(false);
  };

  const handleBulkStatusChange = (newStatus) => {
    if (selectedIds.size === 0) {
      if (notify) notify('No requests selected', 'error');
      return;
    }
    setRequests(prev => prev.map(item => {
      if (selectedIds.has(item.id)) {
        return {
          ...item,
          status: newStatus,
          completionNotes: newStatus === 'Completed' ? (item.completionNotes || 'Resolved in bulk update') : item.completionNotes
        };
      }
      return item;
    }));
    if (notify) notify(`Updated ${selectedIds.size} request(s) to ${newStatus}`, 'success');
  };

  // 15. Export CSV
  const handleExportCSV = useCallback(() => {
    const rows = filteredRequests.map(r => ({
      'REQ ID': r.code,
      'DATE': r.date,
      'TIME': r.time,
      'AREA': r.area,
      'ROOM': r.room,
      'CATEGORY': r.requestType,
      'TITLE': r.title,
      'DESCRIPTION': r.description?.replace(/\n/g, ' '),
      'TECHNICIAN': r.assignedTo,
      'PRIORITY': r.priority,
      'STATUS': r.status
    }));

    if (rows.length === 0) {
      if (notify) notify('No data to export', 'error');
      return;
    }

    const headers = Object.keys(rows[0]).join(',');
    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers, ...rows.map(row => Object.values(row).map(v => `"${v || ''}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Hotel_Maintenance_WorkOrders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (notify) notify(`Exported ${rows.length} work orders to CSV`, 'success');
  }, [filteredRequests, notify]);

  // 16. Print Slip
  const handlePrintSlip = useCallback((ticket) => {
    setPrintSlipTicket(ticket || filteredRequests[focusedIndex] || requests[0]);
    setIsPrintSlipOpen(true);
  }, [filteredRequests, focusedIndex, requests]);

  // 17. 100% Mouse-Free Keyboard Ergonomics (useEffect)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // If typing inside an input/textarea and not Escape/Enter
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName);

      if (e.key === 'Escape') {
        if (isDetailModalOpen) {
          setIsDetailModalOpen(false);
          return;
        }
        if (isNewModalOpen) {
          setIsNewModalOpen(false);
          return;
        }
        if (isAssignModalOpen) {
          setIsAssignModalOpen(false);
          return;
        }
        if (isPrintSlipOpen) {
          setIsPrintSlipOpen(false);
          return;
        }
        if (searchQuery) {
          setSearchQuery('');
          return;
        }
        if (selectedIds.size > 0) {
          setSelectedIds(new Set());
          return;
        }
      }

      // F1: New Work Order / Ticket
      if (e.key === 'F1') {
        e.preventDefault();
        setIsNewModalOpen(true);
        return;
      }

      // F2: Assign Technician
      if (e.key === 'F2') {
        e.preventDefault();
        const target = filteredRequests[focusedIndex] || requests[0];
        if (target) {
          setSelectedIds(new Set([target.id]));
          setIsAssignModalOpen(true);
        }
        return;
      }

      // F5 or Ctrl+P: Print Work Orders
      if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P'))) {
        e.preventDefault();
        window.print();
        return;
      }

      // F6: Export CSV
      if (e.key === 'F6') {
        e.preventDefault();
        handleExportCSV();
        return;
      }

      // Tabs: Alt+1, Alt+2, Alt+3, Alt+4
      if (e.altKey && e.key === '1') {
        e.preventDefault();
        setActiveTab('task-list');
        return;
      }
      if (e.altKey && e.key === '2') {
        e.preventDefault();
        setActiveTab('assets');
        return;
      }
      if (e.altKey && e.key === '3') {
        e.preventDefault();
        setActiveTab('pm-schedule');
        return;
      }
      if (e.altKey && e.key === '4') {
        e.preventDefault();
        setActiveTab('reports');
        return;
      }

      // Alt+A: Assign Technician Modal
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setIsAssignModalOpen(true);
        return;
      }

      // Alt+I: Mark Selected In-Progress
      if (e.altKey && (e.key === 'i' || e.key === 'I')) {
        e.preventDefault();
        handleBulkStatusChange('In Progress');
        return;
      }

      // Alt+C: Mark Selected Completed
      if (e.altKey && (e.key === 'c' || e.key === 'C')) {
        e.preventDefault();
        handleBulkStatusChange('Completed');
        return;
      }

      // Alt+E: Export CSV
      if (e.altKey && (e.key === 'e' || e.key === 'E')) {
        e.preventDefault();
        handleExportCSV();
        return;
      }

      // Don't intercept table navigation if inside form inputs
      if (isInput) {
        if (e.key === 'Enter' && e.ctrlKey && isDetailModalOpen) {
          handleSaveTicketDetail(true);
        }
        return;
      }

      // ↑ / ↓ : Row selection
      if (activeTab === 'task-list' && !isDetailModalOpen && !isNewModalOpen && !isAssignModalOpen && !isPrintSlipOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setFocusedIndex(prev => Math.min(filteredRequests.length - 1, prev + 1));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setFocusedIndex(prev => Math.max(0, prev - 1));
          return;
        }

        // Space: Toggle Checkbox of focused row
        if (e.key === ' ') {
          e.preventDefault();
          const targetItem = filteredRequests[focusedIndex];
          if (targetItem) {
            setSelectedIds(prev => {
              const next = new Set(prev);
              if (next.has(targetItem.id)) next.delete(targetItem.id);
              else next.add(targetItem.id);
              return next;
            });
          }
          return;
        }

        // Enter: Open Details Modal of focused row
        if (e.key === 'Enter') {
          e.preventDefault();
          const targetItem = filteredRequests[focusedIndex];
          if (targetItem) {
            handleOpenDetail(targetItem);
          }
          return;
        }

        // 'u' or 'U': Fast-Forward Status
        if (e.key === 'u' || e.key === 'U') {
          e.preventDefault();
          const targetItem = filteredRequests[focusedIndex];
          if (targetItem) {
            handleFastForwardStatus(targetItem.id);
          }
          return;
        }

        // 'a' or 'A': Assign Modal for focused row
        if (e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          const targetItem = filteredRequests[focusedIndex];
          if (targetItem) {
            setSelectedIds(new Set([targetItem.id]));
            setIsAssignModalOpen(true);
          }
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    isDetailModalOpen,
    isNewModalOpen,
    isAssignModalOpen,
    isPrintSlipOpen,
    filteredRequests,
    focusedIndex,
    selectedIds,
    searchQuery,
    handleOpenDetail,
    handleFastForwardStatus,
    handleExportCSV,
    handlePrintSlip
  ]);

  // Select all toggle
  const isAllSelected = filteredRequests.length > 0 && filteredRequests.every(r => selectedIds.has(r.id));
  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredRequests.map(r => r.id)));
    }
  };

  // Technician Workload calculation
  const techWorkload = useMemo(() => {
    const counts = {};
    STAFF_OPTIONS.forEach(s => { counts[s.value] = 0; });
    requests.forEach(r => {
      if (r.status !== 'Completed' && counts[r.assignedTo] !== undefined) {
        counts[r.assignedTo]++;
      }
    });
    return counts;
  }, [requests]);

  return (
    <div className="flex flex-col h-full bg-slate-100/70 overflow-hidden select-none font-sans text-slate-800">
      {/* =========================================================================
       * STEP 1: HERO ACTION BAR (h-14 / 56px) - ZERO CLIPPING ON 1366x768
       * ========================================================================= */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between z-10 shadow-2xs gap-3">
        {/* Left: Icon + Title + Live Badge */}
        <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
          <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
            <Wrench className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm tracking-tight text-slate-900 whitespace-nowrap">
            Repairs &amp; Maintenance
          </span>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-bold font-mono shrink-0 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
            <span>{metrics.pending} OPEN TICKETS</span>
          </div>
        </div>

        {/* Right: Uniform Hero Actions Buttons (h-9 / 36px, px-3 text-xs, zero overflow) */}
        <div className="flex items-center gap-2 select-none shrink-0">
          {/* + New Ticket / Report Issue (F1) */}
          <button
            type="button"
            data-testid="btn-new-ticket"
            onClick={() => setIsNewModalOpen(true)}
            className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs cursor-pointer transition-all active:scale-95"
            title="Create New Ticket (F1)"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>+ New Ticket</span>
            <kbd className="bg-slate-800 text-slate-300 text-[10px] px-1 py-0.5 rounded font-mono shrink-0">F1</kbd>
          </button>

          {/* Assign Technician (F2) */}
          <button
            type="button"
            data-testid="btn-assign-tech"
            onClick={() => {
              const target = filteredRequests[focusedIndex] || requests[0];
              if (target) {
                setSelectedIds(new Set([target.id]));
                setIsAssignModalOpen(true);
              }
            }}
            className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 shadow-2xs cursor-pointer transition-all active:scale-95"
            title="Assign Technician (F2)"
          >
            <UserPlus className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>Assign Tech</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.5 rounded font-mono border border-slate-200 shrink-0">F2</kbd>
          </button>

          {/* Print Work Orders (Ctrl+P / F5) */}
          <button
            type="button"
            data-testid="btn-print-work-orders"
            onClick={() => window.print()}
            className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 shadow-2xs cursor-pointer transition-all active:scale-95"
            title="Print Work Orders (Ctrl+P / F5)"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>Print</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.5 rounded font-mono border border-slate-200 shrink-0">Ctrl+P</kbd>
          </button>

          {/* Export CSV (F6) */}
          <button
            type="button"
            data-testid="btn-export-csv"
            onClick={handleExportCSV}
            className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer transition-all active:scale-95"
            title="Export CSV (F6)"
          >
            <Download className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>Export CSV</span>
            <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.5 rounded font-mono border border-slate-200 shrink-0">F6</kbd>
          </button>
        </div>
      </header>

      {/* =========================================================================
       * STEP 1.5: DEDICATED VIEW TABS STRIP (Row 2: Task List | Asset Registry | PM Schedule | Reports)
       * ========================================================================= */}
      <nav className="h-10 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar select-none">
        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('task-list')}
            className={`whitespace-nowrap shrink-0 h-7 px-2.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'task-list'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <ListTodo className="w-3.5 h-3.5 shrink-0" />
            <span>Task List</span>
            <kbd className={`text-[9px] px-1 py-0.2 rounded font-mono ${activeTab === 'task-list' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>
              Alt+1
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('assets')}
            className={`whitespace-nowrap shrink-0 h-7 px-2.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'assets'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Building className="w-3.5 h-3.5 shrink-0" />
            <span>Asset Registry</span>
            <kbd className={`text-[9px] px-1 py-0.2 rounded font-mono ${activeTab === 'assets' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>
              Alt+2
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pm-schedule')}
            className={`whitespace-nowrap shrink-0 h-7 px-2.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'pm-schedule'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>PM Schedule</span>
            <kbd className={`text-[9px] px-1 py-0.2 rounded font-mono ${activeTab === 'pm-schedule' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>
              Alt+3
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`whitespace-nowrap shrink-0 h-7 px-2.5 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'reports'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" />
            <span>Reports</span>
            <kbd className={`text-[9px] px-1 py-0.2 rounded font-mono ${activeTab === 'reports' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>
              Alt+4
            </kbd>
          </button>
        </div>

        <div className="text-[11px] font-mono text-slate-500 whitespace-nowrap shrink-0 hidden sm:block">
          Shift: <strong className="text-slate-800">Engineering &amp; Facility KDS</strong>
        </div>
      </nav>

      {/* =========================================================================
       * STEP 2: COMPACT TELEMETRY STRIP (grid-cols-2 lg:grid-cols-4)
       * ========================================================================= */}
      <section className="shrink-0 px-4 py-2 bg-slate-50 border-b border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {/* Total Requests */}
        <div
          onClick={() => { setActiveFilterPill('all'); setFilterStatus('All Status'); setFilterPriority('All Priorities'); }}
          className="bg-white rounded-xl px-3 py-1.5 border border-slate-200 shadow-2xs flex items-center justify-between cursor-pointer hover:border-slate-300 transition-all min-w-0"
        >
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono truncate">Total Requests</div>
            <div className="text-lg font-black text-slate-900 leading-tight font-mono">{metrics.total}</div>
          </div>
          <div className="text-right shrink-0 ml-2">
            <span className="text-[10px] font-medium text-slate-400 whitespace-nowrap">All work orders</span>
          </div>
        </div>

        {/* Pending (Amber) */}
        <div
          onClick={() => { setActiveFilterPill('open'); setFilterStatus('Pending'); }}
          className={`rounded-xl px-3 py-1.5 border transition-all cursor-pointer flex items-center justify-between min-w-0 ${
            activeFilterPill === 'open' || filterStatus === 'Pending' ? 'bg-amber-100/70 border-amber-400 ring-1 ring-amber-400' : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800 font-mono truncate">Pending / Open</div>
            <div className="text-lg font-black text-amber-900 leading-tight font-mono">{metrics.pending}</div>
          </div>
          <div className="text-right shrink-0 ml-2">
            <span className="text-[10px] font-bold text-amber-700 bg-amber-100/80 px-1.5 py-0.5 rounded whitespace-nowrap">
              Needs technician
            </span>
          </div>
        </div>

        {/* In Progress (Indigo) */}
        <div
          onClick={() => { setActiveFilterPill('in-progress'); setFilterStatus('In Progress'); }}
          className={`rounded-xl px-3 py-1.5 border transition-all cursor-pointer flex items-center justify-between min-w-0 ${
            activeFilterPill === 'in-progress' || filterStatus === 'In Progress' ? 'bg-indigo-100/70 border-indigo-400 ring-1 ring-indigo-400' : 'bg-indigo-50 border-indigo-200 text-indigo-900'
          }`}
        >
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-800 font-mono truncate">In Progress</div>
            <div className="text-lg font-black text-indigo-900 leading-tight font-mono">{metrics.inProgress}</div>
          </div>
          <div className="text-right shrink-0 ml-2">
            <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/80 px-1.5 py-0.5 rounded whitespace-nowrap">
              Work underway
            </span>
          </div>
        </div>

        {/* Completed (Emerald) */}
        <div
          onClick={() => { setActiveFilterPill('resolved'); setFilterStatus('Completed'); }}
          className={`rounded-xl px-3 py-1.5 border transition-all cursor-pointer flex items-center justify-between min-w-0 ${
            activeFilterPill === 'resolved' || filterStatus === 'Completed' ? 'bg-emerald-100/70 border-emerald-400 ring-1 ring-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}
        >
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 font-mono truncate">Completed</div>
            <div className="text-lg font-black text-emerald-900 leading-tight font-mono">{metrics.completed}</div>
          </div>
          <div className="text-right shrink-0 ml-2">
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded whitespace-nowrap">
              Verified &amp; closed
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
       * STEP 2: STREAMLINED FILTER TOOLBAR (Single Row, Height 44px) - UNSLOP (32px Pills)
       * ========================================================================= */}
      {activeTab === 'task-list' && (
        <section className="h-11 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
          {/* Left: Filter Pills */}
          <div className="flex items-center gap-1.5 shrink-0">
            {FILTER_PILLS.map((pill) => (
              <button
                key={pill.id}
                type="button"
                data-testid={`filter-pill-${pill.id}`}
                onClick={() => setActiveFilterPill(pill.id)}
                className={`whitespace-nowrap shrink-0 h-8 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition-all border ${
                  activeFilterPill === pill.id
                    ? 'bg-slate-900 text-white border-slate-900 shadow-2xs font-bold'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="whitespace-nowrap">{pill.label}</span>
                <span className="text-[10px] font-mono opacity-80 font-bold">[{pill.count}]</span>
              </button>
            ))}
          </div>

          {/* Right: Search Input (h-8 / 32px) + Status counter */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative w-64 h-8 shrink-0 flex items-center">
              <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search room, ticket #, issue..."
                className="w-full h-8 pl-8 pr-7 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900 focus:bg-white text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="text-[11px] font-semibold text-slate-500 whitespace-nowrap hidden sm:block">
              Showing <span className="font-bold text-slate-800">{filteredRequests.length}</span> of {requests.length}
              {selectedIds.size > 0 && (
                <span className="ml-1.5 text-indigo-600 font-bold">({selectedIds.size} selected)</span>
              )}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
       * MAIN CONTENT WORKSPACE (FLEX-1)
       * ========================================================================= */}
      <div className="flex-1 flex overflow-hidden">
        {/* =====================================================================
         * TAB 1: TASK LIST TABLE (LEFT WORKSPACE)
         * ===================================================================== */}
        {activeTab === 'task-list' && (
          <div className="flex-1 flex overflow-hidden">
            {/* Table Container - flex-1 min-w-0 overflow-auto */}
            <div ref={tableRef} className="flex-1 min-w-0 overflow-auto bg-white">
              <table className="w-full text-left border-collapse text-xs">
                {/* Sticky Header */}
                <thead className="sticky top-0 bg-slate-100/90 backdrop-blur-xs text-[11px] font-bold text-slate-600 border-b border-slate-200 z-10 select-none">
                  <tr>
                    <th className="py-2.5 px-3 w-10 text-center">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={toggleSelectAll}
                        className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                      />
                    </th>
                    <th className="py-2.5 px-2.5 w-24 font-bold tracking-tight whitespace-nowrap"># REQ ID</th>
                    <th className="py-2.5 px-2.5 w-28 font-bold tracking-tight whitespace-nowrap">DATE &amp; TIME</th>
                    <th className="py-2.5 px-2.5 w-32 font-bold tracking-tight whitespace-nowrap">ROOM / AREA</th>
                    <th className="py-2.5 px-2.5 w-28 font-bold tracking-tight whitespace-nowrap">CATEGORY</th>
                    <th className="py-2.5 px-3 font-bold tracking-tight">ISSUE DESCRIPTION</th>
                    <th className="py-2.5 px-2.5 w-32 font-bold tracking-tight whitespace-nowrap">ASSIGNED TO</th>
                    <th className="py-2.5 px-2.5 w-20 font-bold tracking-tight whitespace-nowrap">PRIORITY</th>
                    <th className="py-2.5 px-2.5 min-w-[118px] font-bold tracking-tight whitespace-nowrap">STATUS</th>
                    <th className="py-2.5 px-3 w-40 text-right font-bold tracking-tight whitespace-nowrap">ACTIONS</th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-slate-100">
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-16 text-center text-slate-400">
                        <Wrench className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-1" />
                        <div className="text-sm font-bold text-slate-600">No maintenance requests found</div>
                        <div className="text-xs text-slate-400 mt-0.5">Try adjusting your filters or search keyword</div>
                      </td>
                    </tr>
                  ) : (
                    filteredRequests.map((req, idx) => {
                      const isSelected = selectedIds.has(req.id);
                      const isFocused = focusedIndex === idx;

                      // 4px Left Accent Border based on status
                      let borderStatusClass = 'border-l-4 border-l-slate-300';
                      let rowBgClass = 'hover:bg-slate-50/80';

                      if (req.status === 'Pending') {
                        borderStatusClass = 'border-l-4 border-l-amber-500';
                        rowBgClass = 'bg-amber-50/20 hover:bg-amber-50/40';
                      } else if (req.status === 'In Progress') {
                        borderStatusClass = 'border-l-4 border-l-indigo-600';
                        rowBgClass = 'bg-indigo-50/20 hover:bg-indigo-50/40';
                      } else if (req.status === 'Completed') {
                        borderStatusClass = 'border-l-4 border-l-emerald-500';
                        rowBgClass = 'bg-white hover:bg-slate-50/70';
                      }

                      // Priority Badge
                      let priorityBadge = (
                        <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded">
                          {req.priority}
                        </span>
                      );
                      if (req.priority === 'Medium') {
                        priorityBadge = (
                          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded">
                            Medium
                          </span>
                        );
                      } else if (req.priority === 'High') {
                        priorityBadge = (
                          <span className="bg-orange-100 text-orange-900 text-[10px] font-bold px-2 py-0.5 rounded border border-orange-300">
                            High
                          </span>
                        );
                      } else if (req.priority === 'Critical' || req.priority === 'Critical / Emergency') {
                        priorityBadge = (
                          <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2 py-0.5 rounded border border-rose-300 animate-pulse">
                            Critical
                          </span>
                        );
                      }

                      // Status Badge - Zero Text Truncation (min-w-[118px] whitespace-nowrap)
                      let statusBadge = (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300 whitespace-nowrap">
                          <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                          <span>Pending</span>
                        </span>
                      );
                      if (req.status === 'In Progress') {
                        statusBadge = (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 whitespace-nowrap">
                            <RefreshCw className="w-3 h-3 text-indigo-600 animate-spin shrink-0" />
                            <span>In Progress</span>
                          </span>
                        );
                      } else if (req.status === 'Completed') {
                        statusBadge = (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>Completed</span>
                          </span>
                        );
                      }

                      return (
                        <tr
                          key={req.id}
                          onClick={() => setFocusedIndex(idx)}
                          onDoubleClick={() => handleOpenDetail(req)}
                          className={`${borderStatusClass} ${rowBgClass} transition-colors cursor-pointer ${
                            isFocused ? 'ring-1 ring-inset ring-indigo-500 bg-indigo-50/30' : ''
                          } ${isSelected ? 'bg-indigo-50/50' : ''}`}
                        >
                          {/* Checkbox */}
                          <td className="py-2 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {
                                setSelectedIds(prev => {
                                  const next = new Set(prev);
                                  if (next.has(req.id)) next.delete(req.id);
                                  else next.add(req.id);
                                  return next;
                                });
                              }}
                              className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                            />
                          </td>

                          {/* REQ ID */}
                          <td className="py-2 px-2.5 font-mono text-[11px] font-bold text-slate-900 whitespace-nowrap">
                            {req.code}
                          </td>

                          {/* Date & Time */}
                          <td className="py-2 px-2.5 text-slate-600 whitespace-nowrap">
                            <div className="font-semibold text-slate-800">{req.date}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{req.time}</div>
                          </td>

                          {/* Room / Area */}
                          <td className="py-2 px-2.5 whitespace-nowrap">
                            <div className="font-bold text-slate-900 flex items-center gap-1">
                              {req.area === 'Guest Rooms' ? (
                                <DoorOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                              ) : (
                                <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              )}
                              <span>{req.area === 'Guest Rooms' ? `Room ${req.room}` : req.room}</span>
                            </div>
                            <div className="text-[10px] text-slate-500 truncate">{req.area}</div>
                          </td>

                          {/* Category */}
                          <td className="py-2 px-2.5 whitespace-nowrap">
                            <span className="font-medium text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
                              {req.requestType}
                            </span>
                          </td>

                          {/* Issue Description (tightened for laptop viewport) */}
                          <td className="py-2 px-3 max-w-[220px] xl:max-w-[320px]">
                            <div className="font-bold text-slate-900 truncate">{req.title}</div>
                            <div className="text-[11px] text-slate-500 truncate mt-0.5">
                              {req.description}
                            </div>
                          </td>

                          {/* Assigned To */}
                          <td className="py-2 px-2.5 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                                {req.avatar || 'TC'}
                              </div>
                              <span className="font-medium text-slate-800 text-[11px] truncate max-w-[100px]">
                                {req.assignedTo}
                              </span>
                            </div>
                          </td>

                          {/* Priority */}
                          <td className="py-2 px-2.5 whitespace-nowrap">{priorityBadge}</td>

                          {/* Status - Explicit min-w-[118px] and whitespace-nowrap */}
                          <td className="py-2 px-2.5 min-w-[118px] whitespace-nowrap">{statusBadge}</td>

                          {/* Actions */}
                          <td className="py-2 px-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              {/* Assign */}
                              <button
                                type="button"
                                title="Assign Technician"
                                onClick={() => {
                                  setSelectedIds(new Set([req.id]));
                                  setIsAssignModalOpen(true);
                                }}
                                className="h-7 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1 shadow-2xs transition-all whitespace-nowrap"
                              >
                                <span>Assign</span>
                              </button>

                              {/* Start Work / Mark Resolved */}
                              {req.status === 'Pending' && (
                                <button
                                  type="button"
                                  title="Start Work (Alt+I)"
                                  onClick={() => handleFastForwardStatus(req.id)}
                                  className="h-7 px-2.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold inline-flex items-center justify-center gap-1 shadow-2xs transition-all whitespace-nowrap"
                                >
                                  <span>Start Work</span>
                                </button>
                              )}
                              {req.status === 'In Progress' && (
                                <button
                                  type="button"
                                  title="Mark Resolved (Alt+C)"
                                  onClick={() => handleFastForwardStatus(req.id)}
                                  className="h-7 px-2.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold inline-flex items-center justify-center gap-1 shadow-2xs transition-all whitespace-nowrap"
                                >
                                  <span>Mark Resolved</span>
                                </button>
                              )}

                              {/* View Ticket (Enter) */}
                              <button
                                type="button"
                                title="View Ticket Details (Enter)"
                                onClick={() => handleOpenDetail(req)}
                                className="h-7 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1 shadow-2xs transition-all whitespace-nowrap"
                              >
                                <span>View</span>
                                <ArrowRight className="w-3 h-3" />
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

            {/* =====================================================================
             * STEP 4: FUNCTIONAL RIGHT-SIDE QUICK ACTIONS WORKSPACE (w-[250px] xl:w-[270px])
             * ===================================================================== */}
            <aside className="w-[250px] xl:w-[270px] shrink-0 border-l border-slate-200 bg-slate-50/70 p-3 space-y-3 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-3">
                {/* Workspace Title */}
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    Quick Actions
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 bg-slate-200/80 px-1.5 py-0.5 rounded whitespace-nowrap">
                    Workstation
                  </span>
                </div>

                {/* Primary Action Buttons with Keyboard Badges */}
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setIsNewModalOpen(true)}
                    className="w-full h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs flex items-center justify-between transition-all whitespace-nowrap"
                  >
                    <span className="flex items-center gap-1.5">
                      <Plus className="w-3.5 h-3.5 shrink-0" />
                      <span>+ New Work Order</span>
                    </span>
                    <kbd className="bg-slate-800 text-slate-300 text-[10px] px-1 py-0.2 rounded font-mono shrink-0">F1</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAssignModalOpen(true)}
                    className="w-full h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center justify-between transition-all whitespace-nowrap"
                  >
                    <span className="flex items-center gap-1.5">
                      <UserPlus className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      <span>Assign Technician</span>
                    </span>
                    <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.2 rounded font-mono shrink-0">Alt+A</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleBulkStatusChange('In Progress')}
                    className="w-full h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center justify-between transition-all whitespace-nowrap"
                  >
                    <span className="flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>Mark In-Progress</span>
                    </span>
                    <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.2 rounded font-mono shrink-0">Alt+I</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleBulkStatusChange('Completed')}
                    className="w-full h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center justify-between transition-all whitespace-nowrap"
                  >
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Mark Completed</span>
                    </span>
                    <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.2 rounded font-mono shrink-0">Alt+C</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="w-full h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center justify-between transition-all whitespace-nowrap"
                  >
                    <span className="flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      <span>Export CSV</span>
                    </span>
                    <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.2 rounded font-mono shrink-0">Alt+E</kbd>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePrintSlip()}
                    className="w-full h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center justify-between transition-all whitespace-nowrap"
                  >
                    <span className="flex items-center gap-1.5">
                      <Printer className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                      <span>Print Duty Slips</span>
                    </span>
                    <kbd className="bg-slate-100 text-slate-500 text-[10px] px-1 py-0.2 rounded font-mono shrink-0">Ctrl+P</kbd>
                  </button>
                </div>

                {/* Status Breakdown Progress Bar */}
                <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 whitespace-nowrap">Status Distribution</span>
                    <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap">{requests.length} Total</span>
                  </div>

                  {/* Multi-Segment Bar */}
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      style={{ width: `${(metrics.pending / (metrics.total || 1)) * 100}%` }}
                      className="bg-amber-500 h-full transition-all"
                      title={`Pending: ${metrics.pending}`}
                    />
                    <div
                      style={{ width: `${(metrics.inProgress / (metrics.total || 1)) * 100}%` }}
                      className="bg-indigo-600 h-full transition-all"
                      title={`In Progress: ${metrics.inProgress}`}
                    />
                    <div
                      style={{ width: `${(metrics.completed / (metrics.total || 1)) * 100}%` }}
                      className="bg-emerald-500 h-full transition-all"
                      title={`Completed: ${metrics.completed}`}
                    />
                  </div>

                  {/* Legend - Zero Clipping */}
                  <div className="flex items-center justify-between pt-1 text-[11px] gap-1">
                    <div className="flex items-center gap-1 text-amber-800 font-semibold whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                      <span>{metrics.pending} Pending</span>
                    </div>
                    <div className="flex items-center gap-1 text-indigo-800 font-semibold whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />
                      <span>{metrics.inProgress} Active</span>
                    </div>
                    <div className="flex items-center gap-1 text-emerald-800 font-semibold whitespace-nowrap">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <span>{metrics.completed} Done</span>
                    </div>
                  </div>
                </div>

                {/* Technician Workload Distribution */}
                <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">Technician Load</span>
                    <span className="text-[10px] font-semibold text-slate-400">Active Jobs</span>
                  </div>

                  <div className="space-y-1.5">
                    {STAFF_OPTIONS.map(staff => {
                      const activeCount = techWorkload[staff.value] || 0;
                      return (
                        <div key={staff.value} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 truncate max-w-[160px]">
                            <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 text-[9px] font-bold flex items-center justify-center shrink-0">
                              {staff.avatar}
                            </span>
                            <span className="text-slate-700 font-medium truncate text-[11px]">{staff.value}</span>
                          </div>
                          <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                            activeCount >= 3 ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {activeCount} active
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom Quick Advice */}
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-2.5 text-[11px] text-amber-900 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Tip: Press <kbd className="font-mono bg-amber-100 px-1 py-0.2 rounded font-bold">Space</kbd> to select rows, <kbd className="font-mono bg-amber-100 px-1 py-0.2 rounded font-bold">Enter</kbd> to view details.
                </span>
              </div>
            </aside>
          </div>
        )}

        {/* =====================================================================
         * TAB 2: ASSET REGISTRY VIEW (ALT+2)
         * ===================================================================== */}
        {activeTab === 'assets' && (
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Hotel Equipment &amp; Asset Registry</h2>
                <p className="text-xs text-slate-500">Centralized database of HVAC, plumbing, electrical, and commercial kitchen assets</p>
              </div>
              <button
                type="button"
                onClick={() => setIsNewModalOpen(true)}
                className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Register New Asset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {ASSETS_DATA.map(asset => (
                <div key={asset.id} className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs space-y-2 hover:border-slate-300 transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-400">{asset.id}</span>
                      <h3 className="font-bold text-xs text-slate-900 mt-0.5">{asset.name}</h3>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      asset.status === 'Operational' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                      asset.status === 'Under Repair' ? 'bg-rose-50 text-rose-800 border border-rose-200' :
                      'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}>
                      {asset.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600 pt-1 border-t border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Location:</span>
                      <span className="font-bold text-slate-800">{asset.area}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Brand / Model:</span>
                      <span className="font-medium text-slate-700">{asset.brand} • {asset.model}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Last Service:</span>
                      <span className="font-medium text-slate-700">{asset.lastService}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Next PM Due:</span>
                      <span className="font-bold text-amber-800">{asset.nextPM}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setNewForm(prev => ({
                        ...prev,
                        area: asset.area.includes('Room') ? 'Guest Rooms' : asset.area,
                        room: asset.area.replace(/[^0-9]/g, '') || asset.area,
                        requestType: asset.category,
                        title: `Inspection / Service for ${asset.name}`
                      }));
                      setIsNewModalOpen(true);
                    }}
                    className="w-full mt-2 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                  >
                    <Wrench className="w-3 h-3 text-slate-600" />
                    <span>Create Ticket</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================================================
         * TAB 3: PM SCHEDULE VIEW (ALT+3)
         * ===================================================================== */}
        {activeTab === 'pm-schedule' && (
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Preventive Maintenance (PM) Calendar</h2>
                <p className="text-xs text-slate-500">Scheduled inspections to prevent equipment downtime and extend hotel asset lifecycle</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (notify) notify('PM plan exported to engineering supervisor', 'success');
                }}
                className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Export PM Plan</span>
              </button>
            </div>

            <div className="space-y-3">
              {PM_SCHEDULES.map(pm => (
                <div key={pm.id} className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex items-center justify-between gap-4 hover:border-slate-300 transition-all">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-slate-400">{pm.id}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {pm.frequency}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        pm.status === 'Due Soon' ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {pm.status}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900">{pm.title}</h3>
                    <div className="text-xs text-slate-500 flex items-center gap-4">
                      <span>Area: <strong className="text-slate-800">{pm.area}</strong></span>
                      <span>Assigned: <strong className="text-slate-800">{pm.assignedTo}</strong></span>
                      <span>Next Due: <strong className="text-amber-700">{pm.nextDue}</strong></span>
                    </div>

                    {/* Checkpoints */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {pm.tasks.map((task, idx) => (
                        <span key={idx} className="text-[10px] bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md text-slate-600">
                          ✓ {task}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (notify) notify(`Executed ${pm.title}. Logged to service history.`, 'success');
                      }}
                      className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Execute PM Now</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePrintSlip()}
                      className="h-7 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Printer className="w-3 h-3 text-slate-500" />
                      <span>Print Checklist</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =====================================================================
         * TAB 4: REPORTS VIEW (ALT+4)
         * ===================================================================== */}
        {activeTab === 'reports' && (
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Engineering &amp; Maintenance Analytics</h2>
                <p className="text-xs text-slate-500">Asset downtime metrics, spare parts consumption, and technician resolution velocity</p>
              </div>
              <button
                type="button"
                onClick={handleExportCSV}
                className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Audit Report</span>
              </button>
            </div>

            {/* KPI Metric Cards */}
            <div className="grid grid-cols-4 gap-3">
              <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
                <div className="text-[10px] font-bold uppercase text-slate-400">Total Spend (Month)</div>
                <div className="text-xl font-black text-slate-900 mt-1">₹48,250</div>
                <div className="text-[10px] font-semibold text-emerald-600 mt-1">↓ 8% vs last month</div>
              </div>
              <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
                <div className="text-[10px] font-bold uppercase text-slate-400">Avg Turnaround Time</div>
                <div className="text-xl font-black text-slate-900 mt-1">2.4 hrs</div>
                <div className="text-[10px] font-semibold text-indigo-600 mt-1">94% within SLA</div>
              </div>
              <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
                <div className="text-[10px] font-bold uppercase text-slate-400">Out-Of-Order Rooms</div>
                <div className="text-xl font-black text-amber-700 mt-1">2 Rooms</div>
                <div className="text-[10px] font-semibold text-amber-700 mt-1">Room 101, Room 104</div>
              </div>
              <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
                <div className="text-[10px] font-bold uppercase text-slate-400">Equipment Uptime</div>
                <div className="text-xl font-black text-emerald-700 mt-1">99.2%</div>
                <div className="text-[10px] font-semibold text-emerald-600 mt-1">Exceeding 98% target</div>
              </div>
            </div>

            {/* Category Cost Breakdown & Tech Leaderboard */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Maintenance Cost By Category</h3>
                <div className="space-y-2">
                  {[
                    { label: 'AC / HVAC Cooling', pct: 42, amount: '₹20,265', color: 'bg-indigo-600' },
                    { label: 'Plumbing & Water Systems', pct: 24, amount: '₹11,580', color: 'bg-cyan-500' },
                    { label: 'Electrical & Warmer Elements', pct: 18, amount: '₹8,685', color: 'bg-amber-500' },
                    { label: 'Carpentry & Doors', pct: 10, amount: '₹4,825', color: 'bg-slate-600' },
                    { label: 'Kitchen Chillers & Ovens', pct: 6, amount: '₹2,895', color: 'bg-emerald-500' }
                  ].map(cat => (
                    <div key={cat.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-700">{cat.label}</span>
                        <span className="font-bold text-slate-900">{cat.amount} ({cat.pct}%)</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div style={{ width: `${cat.pct}%` }} className={`${cat.color} h-full`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Staff Performance &amp; Closed Tickets</h3>
                <div className="space-y-2.5">
                  {STAFF_OPTIONS.map((staff, i) => {
                    const closedCount = requests.filter(r => r.assignedTo === staff.value && r.status === 'Completed').length;
                    return (
                      <div key={staff.value} className="flex items-center justify-between text-xs p-2 bg-slate-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-400">#{i + 1}</span>
                          <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                            {staff.avatar}
                          </span>
                          <div>
                            <div className="font-bold text-slate-800">{staff.value}</div>
                            <div className="text-[10px] text-slate-400">{staff.role}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-emerald-700">{closedCount} Resolved</div>
                          <div className="text-[10px] text-slate-400">100% Quality Pass</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
       * STEP 5: INTERACTIVE WORK ORDER DETAIL & SPARE PARTS MODAL
       * ========================================================================= */}
      {isDetailModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <header className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold">
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-amber-400">{selectedTicket.code}</span>
                    <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-semibold">
                      {selectedTicket.area === 'Guest Rooms' ? `Room ${selectedTicket.room}` : selectedTicket.room}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      selectedTicket.status === 'Completed' ? 'bg-emerald-500 text-white' :
                      selectedTicket.status === 'In Progress' ? 'bg-indigo-500 text-white' : 'bg-amber-500 text-slate-900'
                    }`}>
                      {selectedTicket.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{selectedTicket.title}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 font-mono">Esc to close</span>
                <button
                  type="button"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {/* Reported Defect Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Defect Details</span>
                  <span className="font-mono text-slate-400 text-[10px]">{selectedTicket.date} • {selectedTicket.time}</span>
                </div>
                <div className="font-bold text-slate-900 text-sm">{selectedTicket.title}</div>
                <p className="text-slate-700 leading-relaxed">{selectedTicket.description}</p>
                <div className="flex items-center gap-4 text-slate-500 pt-1 text-[11px]">
                  <span>Asset: <strong className="text-slate-800">{selectedTicket.brand} {selectedTicket.model}</strong></span>
                  <span>Serial: <strong className="font-mono text-slate-800">{selectedTicket.serialNo}</strong></span>
                  <span>Priority: <strong className="text-amber-700">{selectedTicket.priority}</strong></span>
                </div>
              </div>

              {/* Technician Assignment */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Assigned Technician</label>
                  <select
                    value={draftTechnician}
                    onChange={(e) => setDraftTechnician(e.target.value)}
                    className="w-full h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-slate-900"
                  >
                    {STAFF_OPTIONS.map(staff => (
                      <option key={staff.value} value={staff.value}>{staff.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Estimated SLA / Time</label>
                  <input
                    type="text"
                    defaultValue={selectedTicket.expectedTime || '02:00 PM'}
                    className="w-full h-8 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800"
                    readOnly
                  />
                </div>
              </div>

              {/* Spare Parts & Materials Consumption (Inventory Sync) */}
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800 text-xs">Spare Parts &amp; Materials Consumed</span>
                    <p className="text-[10px] text-slate-400">Directly syncs with and deducts stock from Stock &amp; Inventory</p>
                  </div>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs">
                    Parts Total: ₹{draftParts.reduce((acc, p) => acc + ((Number(p.qty) || 1) * (Number(p.unitPrice) || 0)), 0)}
                  </span>
                </div>

                {/* Add Part Form */}
                <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
                  <select
                    value={selectedPartToAdd}
                    onChange={(e) => setSelectedPartToAdd(e.target.value)}
                    className="flex-1 h-7 px-2 rounded border border-slate-200 bg-white text-xs font-medium"
                  >
                    <option value="">-- Select Spare Part from Inventory --</option>
                    {SPARE_PARTS_CATALOG.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (₹{p.unitPrice} / {p.unit} • {p.inStock} in stock)</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={partQtyToAdd}
                    onChange={(e) => setPartQtyToAdd(Number(e.target.value))}
                    className="w-16 h-7 px-2 rounded border border-slate-200 bg-white text-xs font-bold text-center"
                    placeholder="Qty"
                  />
                  <button
                    type="button"
                    onClick={handleAddPartToDraft}
                    className="h-7 px-3 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                  >
                    + Add Part
                  </button>
                </div>

                {/* Consumed Parts List */}
                {draftParts.length > 0 ? (
                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg overflow-hidden">
                    {draftParts.map((part, idx) => (
                      <div key={idx} className="flex items-center justify-between py-1.5 px-3 bg-white text-xs">
                        <div>
                          <span className="font-bold text-slate-800">{part.name}</span>
                          <span className="text-slate-400 ml-2">Qty: {part.qty}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-slate-700">₹{(Number(part.qty) || 1) * (Number(part.unitPrice) || 280)}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDraftPart(idx)}
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-2 text-slate-400 text-[11px] italic">
                    No spare parts billed to this work order yet.
                  </div>
                )}
              </div>

              {/* Progress / Completion Notes */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700">Resolution &amp; Technician Notes</label>
                <textarea
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Record defect root cause, replacement details, and testing notes..."
                  rows={2}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-xs focus:ring-1 focus:ring-slate-900 text-slate-800"
                />
              </div>

              {/* Room Release Toggle */}
              {selectedTicket.area === 'Guest Rooms' && (
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3 flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="releaseRoom"
                    checked={releaseRoomChecked}
                    onChange={(e) => setReleaseRoomChecked(e.target.checked)}
                    className="mt-0.5 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-600 cursor-pointer"
                  />
                  <label htmlFor="releaseRoom" className="cursor-pointer">
                    <span className="font-bold text-indigo-950 block">
                      Release room back to Front Desk as DIRTY (ready for Housekeeping turnaround)
                    </span>
                    <span className="text-[11px] text-indigo-800 block mt-0.5">
                      Clears the maintenance block on Room {selectedTicket.room} so Front Desk and Housekeeping can proceed with guest prep.
                    </span>
                  </label>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <footer className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => handlePrintSlip(selectedTicket)}
                className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold flex items-center gap-1.5 shadow-2xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Work Order (F5)</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-200/60 text-xs font-bold"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveTicketDetail(false)}
                  className="h-8 px-3.5 rounded-lg bg-white border border-slate-300 text-slate-800 hover:bg-slate-100 text-xs font-bold shadow-2xs"
                >
                  Update Details
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveTicketDetail(true)}
                  className="h-8 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Save &amp; Close Ticket (Enter)</span>
                </button>
              </div>
            </footer>
          </div>
        </div>
      )}

      {/* =========================================================================
       * STEP 1: NEW WORK ORDER MODAL (F1)
       * ========================================================================= */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Plus className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-sm">Create New Maintenance Request</span>
              </div>
              <button
                type="button"
                onClick={() => setIsNewModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <form onSubmit={handleCreateNewRequest} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Target Area *</label>
                  <select
                    value={newForm.area}
                    onChange={(e) => setNewForm(prev => ({ ...prev, area: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    <option value="Guest Rooms">Guest Rooms</option>
                    <option value="Restaurant">Restaurant</option>
                    <option value="Kitchen">Kitchen</option>
                    <option value="Lobby">Lobby</option>
                    <option value="Parking">Parking</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Room / Location ID *</label>
                  <input
                    type="text"
                    value={newForm.room}
                    onChange={(e) => setNewForm(prev => ({ ...prev, room: e.target.value }))}
                    placeholder="e.g. 101, Buffet Bar"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category / Asset Type *</label>
                  <select
                    value={newForm.requestType}
                    onChange={(e) => setNewForm(prev => ({ ...prev, requestType: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    <option value="AC / Cooling">AC / Cooling</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Carpentry">Carpentry</option>
                    <option value="Appliances">Appliances</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Priority Level *</label>
                  <select
                    value={newForm.priority}
                    onChange={(e) => setNewForm(prev => ({ ...prev, priority: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical / Emergency">Critical / Emergency</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Issue Title *</label>
                <input
                  type="text"
                  value={newForm.title}
                  onChange={(e) => setNewForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. AC compressor humming loud, water dripping"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Detailed Description</label>
                <textarea
                  value={newForm.description}
                  onChange={(e) => setNewForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Add specific defect indicators, guest remarks, or breaker switch IDs..."
                  rows={2}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Assign Technician</label>
                <select
                  value={newForm.assignedTo}
                  onChange={(e) => setNewForm(prev => ({ ...prev, assignedTo: e.target.value }))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                >
                  {STAFF_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs"
                >
                  Create Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * QUICK ASSIGN MODAL (Alt+A)
       * ========================================================================= */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl border border-slate-200 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-slate-900">Assign Technician</span>
              <button type="button" onClick={() => setIsAssignModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Assign {selectedIds.size > 0 ? `${selectedIds.size} selected ticket(s)` : 'highlighted ticket'} to an on-duty technician:
            </p>
            <select
              value={bulkTech}
              onChange={(e) => setBulkTech(e.target.value)}
              className="w-full h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
            >
              {STAFF_OPTIONS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAssignModalOpen(false)}
                className="h-7 px-3 rounded-lg text-slate-600 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkAssign}
                className="h-7 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
              >
                Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * PRINTABLE DUTY SLIP MODAL (F5)
       * ========================================================================= */}
      {isPrintSlipOpen && printSlipTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="border-b border-slate-200 pb-3 flex justify-between items-start">
              <div>
                <div className="text-xs font-mono font-bold text-slate-400">HOTEL ENGINEERING &amp; PMS</div>
                <h2 className="text-base font-black text-slate-900">MAINTENANCE WORK ORDER</h2>
              </div>
              <span className="font-mono font-bold text-xs bg-slate-100 px-2 py-1 rounded text-slate-800">
                {printSlipTicket.code}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[10px]">TARGET LOCATION:</span>
                  <strong className="text-slate-800 text-sm">
                    {printSlipTicket.area === 'Guest Rooms' ? `Room ${printSlipTicket.room}` : printSlipTicket.room}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">CATEGORY:</span>
                  <strong className="text-slate-800">{printSlipTicket.requestType}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">ASSIGNED TECHNICIAN:</span>
                  <strong className="text-slate-800">{printSlipTicket.assignedTo}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">PRIORITY:</span>
                  <strong className="text-amber-800">{printSlipTicket.priority}</strong>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 text-[10px] font-bold uppercase">Reported Defect:</span>
                <div className="p-2.5 bg-slate-50 rounded-lg text-slate-800 font-medium">
                  {printSlipTicket.description || printSlipTicket.title}
                </div>
              </div>

              <div className="pt-4 border-t border-dashed border-slate-300 grid grid-cols-2 gap-4 text-[10px] text-slate-500">
                <div>
                  <div className="border-b border-slate-400 h-6 mb-1" />
                  <span>Technician Signature</span>
                </div>
                <div>
                  <div className="border-b border-slate-400 h-6 mb-1" />
                  <span>Supervisor Sign-Off</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsPrintSlipOpen(false)}
                className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * PRINTABLE MAINTENANCE & WORK ORDER DISPATCH SHEET
       * Rendered strictly inside #printable-maintenance-sheet for print preview
       * ========================================================================= */}
      <div id="printable-maintenance-sheet" className="hidden">
        {/* Print Header */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-950 uppercase">
                Moliaan Grand Hotel &amp; Resort
              </h1>
              <p className="text-xs font-semibold text-slate-700">
                Engineering &amp; Facility Maintenance Work Order Dispatch Sheet
              </p>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                Station Road, Chhindwara, MP • Phone: +91 7162 245890 • GSTIN: 23AAACA1234D1Z8
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block border border-slate-800 px-2.5 py-1 text-xs font-mono font-black uppercase tracking-wider">
                Shift: Maintenance KDS
              </span>
              <p className="text-[10px] text-slate-600 font-mono mt-1">
                Printed: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>

        {/* Telemetry Summary Strip */}
        <div className="grid grid-cols-5 gap-2 border border-slate-300 p-2.5 rounded mb-4 text-center text-xs font-mono">
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-slate-500 block uppercase">Total Orders</span>
            <strong className="text-sm font-bold text-slate-900">{requests.length}</strong>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-amber-600 block uppercase font-bold">Open / Pending</span>
            <strong className="text-sm font-bold text-amber-700">{metrics.pending}</strong>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-blue-600 block uppercase font-bold">In Progress</span>
            <strong className="text-sm font-bold text-blue-700">{metrics.inProgress}</strong>
          </div>
          <div className="border-r border-slate-200">
            <span className="text-[10px] text-emerald-600 block uppercase font-bold">Resolved</span>
            <strong className="text-sm font-bold text-emerald-700">{metrics.completed}</strong>
          </div>
          <div>
            <span className="text-[10px] text-rose-600 block uppercase font-bold">Urgent / Critical</span>
            <strong className="text-sm font-bold text-rose-700">
              {requests.filter(r => r.priority === 'High' || r.priority === 'Critical' || (r.priority && r.priority.includes('Emergency'))).length}
            </strong>
          </div>
        </div>

        {/* Tabular Work Orders List */}
        <table className="w-full text-left text-xs border border-slate-300 border-collapse mb-6">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-300 text-[10px] uppercase font-bold text-slate-700">
              <th className="p-2 border-r border-slate-300">Ticket #</th>
              <th className="p-2 border-r border-slate-300">Location / Room</th>
              <th className="p-2 border-r border-slate-300">Category</th>
              <th className="p-2 border-r border-slate-300">Issue / Defect</th>
              <th className="p-2 border-r border-slate-300">Priority</th>
              <th className="p-2 border-r border-slate-300">Status</th>
              <th className="p-2 border-r border-slate-300">Assigned Tech</th>
              <th className="p-2">Tech Sign-Off</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id} className="border-b border-slate-200 text-[11px]">
                <td className="p-2 font-mono font-bold text-slate-800 border-r border-slate-200">{req.id}</td>
                <td className="p-2 font-bold text-slate-900 border-r border-slate-200">
                  {req.area === 'Guest Rooms' ? `Room ${req.room}` : req.room}
                </td>
                <td className="p-2 font-medium text-slate-700 border-r border-slate-200">{req.requestType}</td>
                <td className="p-2 text-slate-800 max-w-xs border-r border-slate-200">
                  <div className="font-semibold">{req.title}</div>
                  <div className="text-[10px] text-slate-500 truncate">{req.description}</div>
                </td>
                <td className="p-2 font-semibold border-r border-slate-200">
                  <span className={req.priority === 'Critical' || req.priority === 'High' ? 'text-rose-700 font-bold' : 'text-slate-700'}>
                    {req.priority}
                  </span>
                </td>
                <td className="p-2 font-semibold border-r border-slate-200">{req.status}</td>
                <td className="p-2 font-medium text-slate-800 border-r border-slate-200">{req.assignedTo || 'Unassigned'}</td>
                <td className="p-2 border-slate-200">
                  <div className="h-6 border-b border-dashed border-slate-300 w-24"></div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Signatures & Approvals */}
        <div className="pt-6 border-t-2 border-slate-800 grid grid-cols-3 gap-6 text-[10px] text-slate-600">
          <div>
            <div className="border-b border-slate-400 h-8 mb-1.5" />
            <p className="font-bold text-slate-900 uppercase">Chief Engineer</p>
            <p>Verification &amp; Dispatch Sign-off</p>
          </div>
          <div>
            <div className="border-b border-slate-400 h-8 mb-1.5" />
            <p className="font-bold text-slate-900 uppercase">Duty Manager</p>
            <p>Front Office &amp; Operations Review</p>
          </div>
          <div>
            <div className="border-b border-slate-400 h-8 mb-1.5" />
            <p className="font-bold text-slate-900 uppercase">Quality Assurance</p>
            <p>Post-Resolution Audit Sign-off</p>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * STEP 6: BOTTOM HOTKEY TELEMETRY BAR
       * ========================================================================= */}
      <footer className="h-7 shrink-0 bg-slate-900 text-slate-300 px-4 flex items-center justify-between text-[11px] font-mono z-10 border-t border-slate-800 select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">↑/↓</kbd> Select Row
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Space</kbd> Check
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Enter</kbd> Details
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">F1</kbd> New Request
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+1..4</kbd> Views
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+A</kbd> Assign
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+I</kbd> In-Prog
          </span>
          <span className="flex items-center gap-1">
            <kbd className="bg-slate-800 text-slate-200 px-1 rounded text-[10px]">Alt+C</kbd> Done
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span>Maintenance KDS Workstation</span>
          <span className="text-emerald-400">● LIVE</span>
        </div>
      </footer>
    </div>
  );
}
