import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import MobileHeroSection from '../../Common/MobileHeroSection';
import {
  Wrench,
  AlertTriangle,
  Play,
  CheckCircle2,
  ListTodo,
  Plus,
  BarChart3,
  Search,
  Clock,
  X,
  Calendar,
  RefreshCw,
  Printer,
  Trash2,
  UserPlus,
  Building,
  Info,
  ArrowRight,
  Download,
  DoorOpen,
  History,
  Check
} from 'lucide-react';
import { getStoredInventory, saveStoredInventory } from '../../../Services/stockTransactionService.js';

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

const formatMaintStamp = () => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const shortDate = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const datePrefix = now.toISOString().slice(0, 10).replace(/-/g, '');
  return {
    nowIso: now.toISOString(),
    dateStr,
    timeStr,
    shortDateTime: `${shortDate}, ${timeStr}`,
    formatted: `${dateStr}, ${timeStr}`,
    datePrefix
  };
};

const inferFloorFromRoom = (roomStr) => {
  const s = String(roomStr || '').trim().toUpperCase();
  if (s.startsWith('G')) return 'Ground Floor';
  if (s.startsWith('1')) return '1st Floor';
  if (s.startsWith('2')) return '2nd Floor';
  if (s.startsWith('3')) return '3rd Floor';
  if (s.startsWith('4')) return '4th Floor';
  return 'Ground Floor';
};

const resolvePartUnitPrice = (part) => {
  if (part && Number(part.unitPrice) > 0) return Number(part.unitPrice);
  const nameLower = String(part?.name || '').toLowerCase();
  const matched = SPARE_PARTS_CATALOG.find(
    (p) => nameLower.includes(p.name.toLowerCase().split(' ')[0]) && nameLower.includes(p.name.toLowerCase().split(' ')[1] || '')
  );
  if (matched) return matched.unitPrice;
  if (nameLower.includes('gas') || nameLower.includes('r32')) return 850;
  if (nameLower.includes('filter')) return 150;
  if (nameLower.includes('battery')) return 60;
  return 0;
};

const computeTicketPartsTotal = (partsUsed = []) =>
  (Array.isArray(partsUsed) ? partsUsed : []).reduce(
    (acc, p) => acc + (Number(p?.qty) || 1) * resolvePartUnitPrice(p),
    0
  );

const computeTicketTotalCost = (ticket) =>
  (Number(ticket?.cost) || 0) + computeTicketPartsTotal(ticket?.partsUsed);

const computeNextPmDueDate = (frequency) => {
  const next = new Date();
  const f = String(frequency || '').toLowerCase();
  if (f.includes('bi-weekly')) next.setDate(next.getDate() + 14);
  else if (f.includes('weekly')) next.setDate(next.getDate() + 7);
  else if (f.includes('bi-monthly')) next.setMonth(next.getMonth() + 2);
  else if (f.includes('quarter')) next.setMonth(next.getMonth() + 3);
  else next.setMonth(next.getMonth() + 1);
  return next.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const syncRoomMaintenanceState = ({
  roomNo,
  mode, // 'block' | 'release'
  reason = '',
  ticketCode = '',
  setContextHotelRooms,
  updateRoomCleaning
}) => {
  const targetRoom = String(roomNo || '').trim();
  if (!targetRoom) return;
  const stamp = formatMaintStamp();

  // 1. Update Front Desk (moliaan_hotel_rooms)
  const applyHotelRoomUpdate = (list) => {
    if (!Array.isArray(list)) return list;
    return list.map((hr) => {
      if (String(hr.roomNumber || hr.id) !== targetRoom) return hr;
      if (mode === 'block') {
        return {
          ...hr,
          status: hr.status === 'Occupied' ? 'Occupied' : 'Maintenance',
          housekeepingStatus: 'Out of Order',
          notes: reason ? `Maintenance: ${reason}` : 'Blocked for maintenance repair',
          updatedAt: stamp.nowIso,
          lastStatusChange: stamp.formatted
        };
      }
      const isOccupied = hr.status === 'Occupied' || hr.status === 'Staying';
      return {
        ...hr,
        status: isOccupied ? 'Occupied' : 'Dirty',
        housekeepingStatus: 'Dirty',
        notes: `Maintenance cleared at ${stamp.shortDateTime}. Needs housekeeping turnaround.`,
        updatedAt: stamp.nowIso,
        lastStatusChange: stamp.formatted
      };
    });
  };

  if (typeof setContextHotelRooms === 'function') {
    setContextHotelRooms((prev) => applyHotelRoomUpdate(prev));
  } else {
    try {
      const raw = localStorage.getItem('moliaan_hotel_rooms');
      if (raw) {
        const parsed = JSON.parse(raw);
        localStorage.setItem('moliaan_hotel_rooms', JSON.stringify(applyHotelRoomUpdate(parsed)));
      }
    } catch (e) {}
  }

  // 2. Update Room Cleaning array (moliaan_erp_room_cleaning & moliaan_housekeeping_tasks)
  try {
    const rawCleaning = localStorage.getItem('moliaan_erp_room_cleaning');
    const parsedCleaning = rawCleaning ? JSON.parse(rawCleaning) : [];
    const cleaningList = Array.isArray(parsedCleaning) ? [...parsedCleaning] : [];
    const existingIdx = cleaningList.findIndex((c) => String(c.roomNo || c.id) === targetRoom);

    if (mode === 'block') {
      if (existingIdx >= 0) {
        cleaningList[existingIdx] = {
          ...cleaningList[existingIdx],
          status: 'Out of Order',
          maintenanceReason: reason || cleaningList[existingIdx].maintenanceReason || 'Maintenance Defect',
          maintenanceTicketCode: ticketCode || cleaningList[existingIdx].maintenanceTicketCode
        };
      } else {
        cleaningList.unshift({
          roomNo: targetRoom,
          roomType: 'Standard Room',
          floor: inferFloorFromRoom(targetRoom),
          guest: '-',
          checkinId: null,
          checkout: '-',
          status: 'Out of Order',
          assignedTo: 'Sunita Devi',
          priority: 'Urgent Checkout',
          requestedAt: stamp.shortDateTime,
          lastCleaned: '-',
          maintenanceReason: reason || 'Maintenance Defect',
          maintenanceTicketCode: ticketCode
        });
      }
    } else if (existingIdx >= 0) {
      cleaningList[existingIdx] = {
        ...cleaningList[existingIdx],
        status: 'Dirty',
        maintenanceReason: null,
        maintenanceTicketCode: null,
        requestedAt: stamp.shortDateTime,
        badge: 'Post-Repair Clean'
      };
    }

    localStorage.setItem('moliaan_erp_room_cleaning', JSON.stringify(cleaningList));
    const hkTasks = cleaningList.map((r) => ({
      id: `HK-${r.roomNo}`,
      roomNo: r.roomNo,
      status: r.status,
      assignedTo: r.assignedTo,
      priority: r.priority,
      floor: r.floor
    }));
    localStorage.setItem('moliaan_housekeeping_tasks', JSON.stringify(hkTasks));
  } catch (e) {
    console.warn('Room cleaning array sync failed:', e);
  }

  if (mode === 'release') {
    updateRoomCleaning?.(targetRoom, 'Dirty');
  }

  try {
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new CustomEvent('moliaan:rooms-updated'));
  } catch (e) {}
};

export default function MaintenanceModule() {
  const navigate = useNavigate();
  const { notify, updateRoomCleaning, setRooms: setContextHotelRooms, rooms: contextRooms } = useHotelContext();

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
  const requestsRef = useRef(requests);
  requestsRef.current = requests;

  const commitRequests = useCallback((updaterOrNext) => {
    const prev = requestsRef.current;
    const next = typeof updaterOrNext === 'function' ? updaterOrNext(prev) : updaterOrNext;
    requestsRef.current = next;
    try {
      localStorage.setItem('moliaan_erp_maintenance_requests', JSON.stringify(next));
    } catch (e) {}
    setRequests(next);
    return next;
  }, []);

  const [assets, setAssets] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_assets');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return ASSETS_DATA;
  });

  const [pmSchedules, setPmSchedules] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_pm_schedules');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return PM_SCHEDULES;
  });

  const [pmHistory, setPmHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_pm_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });

  // Persist core maintenance stores
  useEffect(() => {
    try {
      localStorage.setItem('moliaan_erp_maintenance_requests', JSON.stringify(requests));
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.warn('Could not persist maintenance requests', e);
    }
  }, [requests]);

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_erp_assets', JSON.stringify(assets));
    } catch (e) {}
  }, [assets]);

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_erp_pm_schedules', JSON.stringify(pmSchedules));
    } catch (e) {}
  }, [pmSchedules]);

  useEffect(() => {
    try {
      localStorage.setItem('moliaan_erp_pm_history', JSON.stringify(pmHistory));
    } catch (e) {}
  }, [pmHistory]);

  // Listen to storage updates from RoomCleaningModule or other tabs
  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const saved = localStorage.getItem('moliaan_erp_maintenance_requests');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setRequests((prev) => (JSON.stringify(prev) === saved ? prev : parsed));
          }
        }
      } catch (e) {}
    };
    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, []);

  // 2. Active Tab & Views ('task-list', 'assets', 'pm-schedule', 'reports')
  const [activeTab, setActiveTab] = useState('task-list');

  // 3. Selection & Keyboard Navigation
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [focusedIndex, setFocusedIndex] = useState(0);

  // 4. Orthogonal Clean Filters (Zero conflicting filterStatus vs pill bug)
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Pending' | 'In Progress' | 'Completed'
  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all' | 'urgent-critical' | 'electrical' | 'plumbing' | 'hvac'
  const [assetSearchQuery, setAssetSearchQuery] = useState('');

  // 5. Modals & Print Mode State
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isPrintSlipOpen, setIsPrintSlipOpen] = useState(false);
  const [printSlipTicket, setPrintSlipTicket] = useState(null);
  const [isAssetModalOpen, setIsAssetModalOpen] = useState(false);
  const [isPmModalOpen, setIsPmModalOpen] = useState(false);
  const [printMode, setPrintMode] = useState('all'); // 'all' | 'slip' | 'pm'
  const [printPmItem, setPrintPmItem] = useState(null);

  // Modal Editing Draft State
  const [draftTechnician, setDraftTechnician] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftParts, setDraftParts] = useState([]);
  const [draftCost, setDraftCost] = useState(0);
  const [draftExpectedTime, setDraftExpectedTime] = useState('02:00 PM');
  const [releaseRoomChecked, setReleaseRoomChecked] = useState(false);
  const [selectedPartToAdd, setSelectedPartToAdd] = useState('');
  const [partQtyToAdd, setPartQtyToAdd] = useState(1);

  // New Request Form State
  const [newForm, setNewForm] = useState(() => ({
    area: 'Guest Rooms',
    room: '101',
    requestType: 'AC / Cooling',
    priority: 'Medium',
    title: '',
    description: '',
    assignedTo: 'Amit Kumar',
    cost: 0,
    blockRoomOutOfOrder: true,
    assetId: null,
    expectedDate: formatMaintStamp().dateStr,
    expectedTime: '02:00 PM'
  }));

  // New Asset Form State
  const [assetForm, setAssetForm] = useState({
    name: '',
    category: 'AC / Cooling',
    area: 'Room 101',
    brand: '',
    model: '',
    serialNo: '',
    status: 'Operational',
    nextPM: computeNextPmDueDate('Monthly')
  });

  // New PM Schedule Form State
  const [pmForm, setPmForm] = useState({
    title: '',
    area: 'Guest Rooms',
    category: 'AC / Cooling',
    frequency: 'Monthly',
    assignedTo: 'Amit Kumar',
    nextDue: computeNextPmDueDate('Monthly'),
    tasksText: 'Inspect unit, Clean filters, Verify safety controls'
  });

  // Bulk Assign Tech State
  const [bulkTech, setBulkTech] = useState('Amit Kumar');

  // Search input ref
  const searchInputRef = useRef(null);
  const tableRef = useRef(null);

  // 6. Metrics Calculation
  const metrics = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.status === 'Pending').length;
    const inProgress = requests.filter((r) => r.status === 'In Progress').length;
    const completed = requests.filter((r) => r.status === 'Completed').length;
    return { total, pending, inProgress, completed };
  }, [requests]);

  // Live Inventory Map for Spare Parts Dropdown
  const livePartsCatalog = useMemo(() => {
    const inv = getStoredInventory();
    return SPARE_PARTS_CATALOG.map((part) => {
      const firstWord = part.name.toLowerCase().split(' ')[0];
      const invMatch = Array.isArray(inv)
        ? inv.find((it) => String(it.name || '').toLowerCase().includes(firstWord))
        : null;
      return {
        ...part,
        inStock: invMatch ? Number(invMatch.currentStock) || 0 : part.inStock
      };
    });
  }, [requests, isDetailModalOpen]);

  // Quick Category Filter Pills Definition (non-redundant with top KPI status cards)
  const CATEGORY_PILLS = useMemo(
    () => [
      { id: 'all', label: 'All Categories', count: requests.length },
      {
        id: 'urgent-critical',
        label: 'Urgent / Critical',
        count: requests.filter(
          (r) => r.priority === 'High' || r.priority === 'Critical' || (r.priority && r.priority.includes('Emergency'))
        ).length
      },
      {
        id: 'electrical',
        label: 'Electrical',
        count: requests.filter((r) => (r.requestType || '').toLowerCase().includes('electr')).length
      },
      {
        id: 'plumbing',
        label: 'Plumbing',
        count: requests.filter((r) => (r.requestType || '').toLowerCase().includes('plumb')).length
      },
      {
        id: 'hvac',
        label: 'HVAC / AC',
        count: requests.filter((r) => {
          const t = (r.requestType || '').toLowerCase();
          return t.includes('ac') || t.includes('cool') || t.includes('hvac');
        }).length
      }
    ],
    [requests]
  );

  // 7. Filtered Requests Pipeline
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      if (statusFilter !== 'All' && req.status !== statusFilter) {
        return false;
      }

      if (categoryFilter === 'urgent-critical') {
        const p = req.priority || '';
        if (!['Critical', 'High', 'Emergency'].includes(p) && !p.includes('Critical') && !p.includes('Emergency')) {
          return false;
        }
      } else if (categoryFilter === 'electrical' && !(req.requestType || '').toLowerCase().includes('electr')) {
        return false;
      } else if (categoryFilter === 'plumbing' && !(req.requestType || '').toLowerCase().includes('plumb')) {
        return false;
      } else if (categoryFilter === 'hvac') {
        const t = (req.requestType || '').toLowerCase();
        if (!t.includes('ac') && !t.includes('cool') && !t.includes('hvac')) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesCode = req.code?.toLowerCase().includes(q);
        const matchesRoom = String(req.room || '').toLowerCase().includes(q);
        const matchesArea = req.area?.toLowerCase().includes(q);
        const matchesTitle = req.title?.toLowerCase().includes(q);
        const matchesDesc = req.description?.toLowerCase().includes(q);
        const matchesTech = req.assignedTo?.toLowerCase().includes(q);
        const matchesAsset = `${req.brand || ''} ${req.model || ''} ${req.assetType || ''}`.toLowerCase().includes(q);
        if (!matchesCode && !matchesRoom && !matchesArea && !matchesTitle && !matchesDesc && !matchesTech && !matchesAsset) {
          return false;
        }
      }

      return true;
    });
  }, [requests, statusFilter, categoryFilter, searchQuery]);

  // Filtered Assets for Asset Registry tab
  const filteredAssets = useMemo(() => {
    if (!assetSearchQuery.trim()) return assets;
    const q = assetSearchQuery.toLowerCase().trim();
    return assets.filter((a) =>
      `${a.id} ${a.name} ${a.area} ${a.category} ${a.brand} ${a.model} ${a.status}`.toLowerCase().includes(q)
    );
  }, [assets, assetSearchQuery]);

  // Keep focused index within bounds
  useEffect(() => {
    if (focusedIndex >= filteredRequests.length) {
      setFocusedIndex(Math.max(0, filteredRequests.length - 1));
    }
  }, [filteredRequests.length, focusedIndex]);

  // Helper: sync asset status when ticket completes or opens
  const syncAssetWithTicket = useCallback((ticket, nextTicketStatus) => {
    if (!ticket) return;
    setAssets((prev) =>
      prev.map((a) => {
        const matchesAsset =
          (ticket.assetId && a.id === ticket.assetId) ||
          (ticket.serialNo && a.serialNo && a.serialNo === ticket.serialNo);
        if (!matchesAsset) return a;
        if (nextTicketStatus === 'Completed') {
          return {
            ...a,
            status: 'Operational',
            lastService: formatMaintStamp().dateStr,
            healthScore: Math.min(100, Math.max(85, (a.healthScore || 75) + 15))
          };
        }
        return { ...a, status: 'Under Repair' };
      })
    );
  }, []);

  // 8. Open Ticket Detail Modal
  const handleOpenDetail = useCallback((ticket) => {
    setSelectedTicket(ticket);
    setDraftTechnician(ticket.assignedTo || 'Amit Kumar');
    setDraftNotes(ticket.progressNotes || ticket.completionNotes || '');
    setDraftParts(
      (ticket.partsUsed || []).map((p) => ({
        ...p,
        unitPrice: resolvePartUnitPrice(p),
        inventoryDeducted: p.inventoryDeducted ?? true
      }))
    );
    setDraftCost(Number(ticket.cost) || 0);
    setDraftExpectedTime(ticket.expectedTime || '02:00 PM');
    setReleaseRoomChecked(ticket.area === 'Guest Rooms');
    setIsDetailModalOpen(true);
  }, []);

  // 9. Fast-Forward Status (row button or 'U')
  const handleFastForwardStatus = useCallback(
    (id) => {
      const target = requests.find((item) => item.id === id);
      if (!target) return;

      let nextStatus = 'Pending';
      if (target.status === 'Pending') nextStatus = 'In Progress';
      else if (target.status === 'In Progress') nextStatus = 'Completed';
      else if (target.status === 'Completed') nextStatus = 'Pending';

      const stamp = formatMaintStamp();
      const nextRequests = requests.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: nextStatus,
          completedAt: nextStatus === 'Completed' ? stamp.dateStr : item.completedAt,
          completionNotes:
            nextStatus === 'Completed' ? item.completionNotes || 'Work verified & completed.' : item.completionNotes
        };
      });

      commitRequests(nextRequests);
      syncAssetWithTicket(target, nextStatus);

      if (nextStatus === 'Completed' && target.area === 'Guest Rooms' && target.room) {
        const hasOtherOpen = nextRequests.some(
          (r) => r.id !== target.id && r.area === 'Guest Rooms' && String(r.room) === String(target.room) && r.status !== 'Completed'
        );
        if (!hasOtherOpen) {
          syncRoomMaintenanceState({
            roomNo: target.room,
            mode: 'release',
            setContextHotelRooms,
            updateRoomCleaning
          });
        }
      }

      notify?.(`Ticket ${target.code} updated to ${nextStatus}`, 'info');
    },
    [requests, commitRequests, notify, syncAssetWithTicket, setContextHotelRooms, updateRoomCleaning]
  );

  // 10. Add Part to Detail Draft
  const handleAddPartToDraft = () => {
    if (!selectedPartToAdd) return;
    const catalogItem = livePartsCatalog.find((p) => p.id === selectedPartToAdd);
    if (!catalogItem) return;

    setDraftParts((prev) => [
      ...prev,
      {
        id: Date.now(),
        partId: catalogItem.id,
        name: catalogItem.name,
        qty: String(partQtyToAdd || 1),
        unitPrice: catalogItem.unitPrice,
        action: 'Installed & Tested',
        inventoryDeducted: false
      }
    ]);
    setSelectedPartToAdd('');
    setPartQtyToAdd(1);
  };

  // Remove Part from Draft
  const handleRemoveDraftPart = (idx) => {
    setDraftParts((prev) => prev.filter((_, i) => i !== idx));
  };

  // 12. Save & Close Ticket Modal (with non-duplicating inventory deduction & safe room release)
  const handleSaveTicketDetail = (markAsCompleted = false) => {
    if (!selectedTicket) return;

    const newStatus = markAsCompleted ? 'Completed' : selectedTicket.status;
    const staffObj = STAFF_OPTIONS.find((s) => s.value === draftTechnician);
    const stamp = formatMaintStamp();

    // Deduct ONLY parts not yet deducted from inventory
    const undeductedParts = draftParts.filter((dp) => !dp.inventoryDeducted);
    if (undeductedParts.length > 0) {
      try {
        const invList = getStoredInventory();
        if (Array.isArray(invList) && invList.length > 0) {
          let changed = false;
          const updatedInv = invList.map((invItem) => {
            const invName = String(invItem.name || '').toLowerCase();
            const matchedPart = undeductedParts.find(
              (dp) =>
                dp.name.toLowerCase().includes(invName) ||
                invName.includes(dp.name.toLowerCase().split(' ')[0])
            );
            if (matchedPart) {
              changed = true;
              const deduction = Number(matchedPart.qty) || 1;
              const nextStock = Math.max(0, (Number(invItem.currentStock) || 0) - deduction);
              const minStock = Number(invItem.minStock) || 0;
              return {
                ...invItem,
                currentStock: nextStock,
                status: nextStock <= 0 ? 'Out of Stock' : nextStock <= minStock ? 'Low Stock' : 'In Stock'
              };
            }
            return invItem;
          });
          if (changed) {
            saveStoredInventory(updatedInv);
          }
        }
      } catch (err) {
        console.warn('Inventory deduction error', err);
      }
    }

    const savedParts = draftParts.map((p) => ({ ...p, inventoryDeducted: true }));

    const nextRequests = requests.map((item) => {
      if (item.id !== selectedTicket.id) return item;
      return {
        ...item,
        status: newStatus,
        assignedTo: draftTechnician,
        assignedRole: staffObj?.role || item.assignedRole,
        avatar: staffObj?.avatar || item.avatar,
        expectedTime: draftExpectedTime,
        cost: Number(draftCost) || 0,
        progressNotes: draftNotes,
        completedAt: markAsCompleted ? stamp.dateStr : item.completedAt,
        completionNotes: markAsCompleted ? draftNotes || 'Maintenance verified and resolved.' : item.completionNotes,
        partsUsed: savedParts
      };
    });
    commitRequests(nextRequests);
    syncAssetWithTicket(selectedTicket, newStatus);

    // Safely release room back to Housekeeping (DIRTY) & Front Desk if checked
    if (markAsCompleted && releaseRoomChecked && selectedTicket.area === 'Guest Rooms' && selectedTicket.room) {
      syncRoomMaintenanceState({
        roomNo: selectedTicket.room,
        mode: 'release',
        setContextHotelRooms,
        updateRoomCleaning
      });
      notify?.(`Ticket ${selectedTicket.code} closed. Room ${selectedTicket.room} released to Housekeeping (Dirty).`, 'success');
    } else {
      notify?.(markAsCompleted ? `Ticket ${selectedTicket.code} closed successfully.` : `Ticket ${selectedTicket.code} updated.`, 'success');
    }

    setIsDetailModalOpen(false);
    setSelectedTicket(null);
  };

  // 13. Create New Maintenance Request (F1)
  const handleCreateNewRequest = (e) => {
    if (e) e.preventDefault();
    if (!newForm.title.trim()) {
      notify?.('Please provide an issue title', 'error');
      return;
    }

    const stamp = formatMaintStamp();
    const nextId = requests.length > 0 ? Math.max(...requests.map((r) => r.id || 0)) + 1 : 1;
    const code = `#MR-${stamp.datePrefix}-${String(nextId).padStart(3, '0')}`;
    const staffObj = STAFF_OPTIONS.find((s) => s.value === newForm.assignedTo);

    const newTicket = {
      id: nextId,
      code,
      date: stamp.dateStr,
      time: stamp.timeStr,
      reportedBy: 'Rahul Sharma (General Manager)',
      area: newForm.area,
      room: newForm.room,
      roomType: newForm.area === 'Guest Rooms' ? `Room ${newForm.room}` : newForm.area,
      floor: inferFloorFromRoom(newForm.room),
      requestType: newForm.requestType,
      assetType: newForm.requestType,
      assetId: newForm.assetId || null,
      brand: 'Hotel Facility',
      model: 'Standard Unit',
      serialNo: newForm.assetId || `AST-${Date.now().toString().slice(-5)}`,
      title: newForm.title.trim(),
      description: (newForm.description || newForm.title).trim(),
      priority: newForm.priority,
      status: 'Pending',
      cost: Number(newForm.cost) || 0,
      assignedTo: newForm.assignedTo,
      assignedRole: staffObj?.role || 'Maintenance Staff',
      avatar: staffObj?.avatar || 'AK',
      expectedDate: newForm.expectedDate || stamp.dateStr,
      expectedTime: newForm.expectedTime,
      photos: [],
      progressNotes: '',
      completionNotes: '',
      resolutionDetails: '',
      timeTaken: '',
      partsUsed: []
    };

    commitRequests((prev) => [newTicket, ...prev]);
    if (newForm.assetId) {
      syncAssetWithTicket(newTicket, 'Pending');
    }

    if (newForm.area === 'Guest Rooms' && newForm.blockRoomOutOfOrder && newForm.room) {
      syncRoomMaintenanceState({
        roomNo: newForm.room,
        mode: 'block',
        reason: `${newForm.requestType}: ${newForm.title.trim()}`,
        ticketCode: code,
        setContextHotelRooms,
        updateRoomCleaning
      });
      notify?.(`Ticket ${code} created & Room ${newForm.room} marked Out of Order.`, 'warning');
    } else {
      notify?.(`Created maintenance ticket ${code}.`, 'success');
    }

    setIsNewModalOpen(false);
    setNewForm({
      area: 'Guest Rooms',
      room: '101',
      requestType: 'AC / Cooling',
      priority: 'Medium',
      title: '',
      description: '',
      assignedTo: 'Amit Kumar',
      cost: 0,
      blockRoomOutOfOrder: true,
      assetId: null,
      expectedDate: formatMaintStamp().dateStr,
      expectedTime: '02:00 PM'
    });
  };

  // 14. Bulk Actions
  const handleBulkAssign = () => {
    if (selectedIds.size === 0) {
      notify?.('No requests selected', 'error');
      return;
    }
    const staffObj = STAFF_OPTIONS.find((s) => s.value === bulkTech);
    commitRequests((prev) =>
      prev.map((item) => {
        if (selectedIds.has(item.id)) {
          return {
            ...item,
            assignedTo: bulkTech,
            assignedRole: staffObj?.role || item.assignedRole,
            avatar: staffObj?.avatar || item.avatar
          };
        }
        return item;
      })
    );
    notify?.(`Assigned ${selectedIds.size} request(s) to ${bulkTech}`, 'success');
    setIsAssignModalOpen(false);
  };

  const handleBulkStatusChange = useCallback(
    (newStatus) => {
      if (selectedIds.size === 0) {
        notify?.('Select one or more rows first.', 'error');
        return;
      }
      const stamp = formatMaintStamp();
      const nextRequests = requests.map((item) => {
        if (!selectedIds.has(item.id)) return item;
        return {
          ...item,
          status: newStatus,
          completedAt: newStatus === 'Completed' ? stamp.dateStr : item.completedAt,
          completionNotes:
            newStatus === 'Completed' ? item.completionNotes || 'Resolved in bulk update' : item.completionNotes
        };
      });
      commitRequests(nextRequests);

      if (newStatus === 'Completed') {
        requests.forEach((item) => {
          if (selectedIds.has(item.id)) {
            syncAssetWithTicket(item, 'Completed');
            if (item.area === 'Guest Rooms' && item.room) {
              const hasOtherOpen = nextRequests.some(
                (r) =>
                  r.area === 'Guest Rooms' &&
                  String(r.room) === String(item.room) &&
                  r.status !== 'Completed'
              );
              if (!hasOtherOpen) {
                syncRoomMaintenanceState({
                  roomNo: item.room,
                  mode: 'release',
                  setContextHotelRooms,
                  updateRoomCleaning
                });
              }
            }
          }
        });
      }

      notify?.(`Updated ${selectedIds.size} request(s) to ${newStatus}`, 'success');
    },
    [selectedIds, requests, commitRequests, notify, syncAssetWithTicket, setContextHotelRooms, updateRoomCleaning]
  );

  // Asset Registry Handlers
  const handleAddAssetSubmit = (e) => {
    e.preventDefault();
    if (!assetForm.name.trim()) {
      notify?.('Please enter asset name', 'error');
      return;
    }
    const stamp = formatMaintStamp();
    const newAsset = {
      id: `AST-${Date.now().toString().slice(-4)}`,
      name: assetForm.name.trim(),
      category: assetForm.category,
      area: assetForm.area.trim() || 'Hotel Facility',
      brand: assetForm.brand.trim() || 'Standard',
      model: assetForm.model.trim() || 'Unit',
      serialNo: assetForm.serialNo.trim() || `SN-${Date.now().toString().slice(-5)}`,
      status: assetForm.status,
      installDate: stamp.dateStr,
      lastService: stamp.dateStr,
      nextPM: assetForm.nextPM || computeNextPmDueDate('Monthly'),
      healthScore: assetForm.status === 'Operational' ? 98 : 65
    };
    setAssets((prev) => [newAsset, ...prev]);
    setIsAssetModalOpen(false);
    setAssetForm({
      name: '',
      category: 'AC / Cooling',
      area: 'Room 101',
      brand: '',
      model: '',
      serialNo: '',
      status: 'Operational',
      nextPM: computeNextPmDueDate('Monthly')
    });
    notify?.(`Asset "${newAsset.name}" registered.`, 'success');
  };

  // PM Schedule Handlers (Real Execution, Real CSV Export, Real Checklist Print)
  const handleExecutePm = (pm) => {
    const stamp = formatMaintStamp();
    const nextDue = computeNextPmDueDate(pm.frequency);
    setPmSchedules((prev) =>
      prev.map((item) =>
        item.id === pm.id
          ? {
              ...item,
              status: 'Scheduled',
              lastService: stamp.dateStr,
              nextDue
            }
          : item
      )
    );
    setPmHistory((prev) => [
      {
        id: `PM-RUN-${Date.now()}`,
        pmId: pm.id,
        title: pm.title,
        area: pm.area,
        executedBy: pm.assignedTo,
        executedAt: stamp.formatted,
        nextDue
      },
      ...prev.slice(0, 24)
    ]);
    notify?.(`PM "${pm.title}" executed. Next due updated to ${nextDue}.`, 'success');
  };

  const handleAddPmSubmit = (e) => {
    e.preventDefault();
    if (!pmForm.title.trim()) {
      notify?.('Please enter PM schedule title', 'error');
      return;
    }
    const tasks = pmForm.tasksText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const newPm = {
      id: `PM-${new Date().getFullYear()}-${String(pmSchedules.length + 1).padStart(3, '0')}`,
      title: pmForm.title.trim(),
      area: pmForm.area.trim() || 'Hotel Facility',
      category: pmForm.category,
      frequency: pmForm.frequency,
      nextDue: pmForm.nextDue || computeNextPmDueDate(pmForm.frequency),
      assignedTo: pmForm.assignedTo,
      status: 'Scheduled',
      tasks: tasks.length > 0 ? tasks : ['Inspect unit', 'Safety test']
    };
    setPmSchedules((prev) => [newPm, ...prev]);
    setIsPmModalOpen(false);
    setPmForm({
      title: '',
      area: 'Guest Rooms',
      category: 'AC / Cooling',
      frequency: 'Monthly',
      assignedTo: 'Amit Kumar',
      nextDue: computeNextPmDueDate('Monthly'),
      tasksText: 'Inspect unit, Clean filters, Verify safety controls'
    });
    notify?.(`Scheduled PM "${newPm.title}".`, 'success');
  };

  const handleExportPmPlan = useCallback(() => {
    if (pmSchedules.length === 0) return;
    const headers = ['PM ID', 'Title', 'Area', 'Category', 'Frequency', 'Next Due', 'Assigned To', 'Status', 'Checkpoints'];
    const rows = pmSchedules.map((pm) => [
      `"${pm.id}"`,
      `"${pm.title}"`,
      `"${pm.area}"`,
      `"${pm.category}"`,
      `"${pm.frequency}"`,
      `"${pm.nextDue}"`,
      `"${pm.assignedTo}"`,
      `"${pm.status}"`,
      `"${(pm.tasks || []).join(' | ')}"`
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Hotel_PM_Schedule_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify?.(`Exported ${pmSchedules.length} preventive maintenance schedules to CSV.`, 'success');
  }, [pmSchedules, notify]);

  const handlePrintPmChecklist = (pm) => {
    setPrintPmItem(pm);
    setPrintMode('pm');
    setTimeout(() => {
      window.print();
    }, 50);
  };

  // 15. Export CSV (Work Orders)
  const handleExportCSV = useCallback(() => {
    if (filteredRequests.length === 0) {
      notify?.('No work orders to export', 'error');
      return;
    }

    const headers = ['REQ ID', 'DATE', 'TIME', 'AREA', 'ROOM', 'CATEGORY', 'TITLE', 'DESCRIPTION', 'TECHNICIAN', 'PRIORITY', 'STATUS', 'COST (INR)'];
    const rows = filteredRequests.map((r) => [
      `"${r.code || ''}"`,
      `"${r.date || ''}"`,
      `"${r.time || ''}"`,
      `"${r.area || ''}"`,
      `"${r.room || ''}"`,
      `"${r.requestType || ''}"`,
      `"${(r.title || '').replace(/"/g, '""')}"`,
      `"${(r.description || '').replace(/\n/g, ' ').replace(/"/g, '""')}"`,
      `"${r.assignedTo || ''}"`,
      `"${r.priority || ''}"`,
      `"${r.status || ''}"`,
      `"${computeTicketTotalCost(r)}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Hotel_Maintenance_WorkOrders_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    notify?.(`Exported ${rows.length} work orders to CSV`, 'success');
  }, [filteredRequests, notify]);

  // 16. Print Slip / Full Sheet
  const handlePrintSlip = useCallback(
    (ticket = null) => {
      const target = ticket || filteredRequests[focusedIndex] || requests[0];
      if (!target) return;
      setPrintSlipTicket(target);
      setIsPrintSlipOpen(true);
    },
    [filteredRequests, focusedIndex, requests]
  );

  const handlePrintAllOrders = useCallback(() => {
    setPrintMode('all');
    setTimeout(() => {
      window.print();
    }, 50);
  }, []);

  // 17. Live Reports Analytics (100% Real Computed Data)
  const reportAnalytics = useMemo(() => {
    const totalSpend = requests.reduce((sum, r) => sum + computeTicketTotalCost(r), 0);
    const completionRate = requests.length > 0 ? Math.round((metrics.completed / requests.length) * 100) : 100;

    // Live Out-Of-Order rooms from open guest room tickets + context/localStorage hotel rooms
    const oooRoomSet = new Set();
    requests.forEach((r) => {
      if (r.area === 'Guest Rooms' && r.status !== 'Completed' && r.room) {
        oooRoomSet.add(String(r.room));
      }
    });
    if (Array.isArray(contextRooms)) {
      contextRooms.forEach((hr) => {
        if (hr.status === 'Maintenance') {
          oooRoomSet.add(String(hr.roomNumber || hr.id));
        }
      });
    }
    const oooRoomsList = Array.from(oooRoomSet);

    const operationalAssets = assets.filter((a) => String(a.status || '').toLowerCase().includes('operational')).length;
    const assetUptimePct = assets.length > 0 ? ((operationalAssets / assets.length) * 100).toFixed(1) : '100.0';

    // Category breakdown from real requests
    const catTotals = new Map();
    const palette = ['bg-indigo-600', 'bg-cyan-500', 'bg-amber-500', 'bg-slate-600', 'bg-emerald-500', 'bg-rose-500'];
    requests.forEach((r) => {
      const cat = r.requestType || 'General';
      const entry = catTotals.get(cat) || { label: cat, count: 0, amount: 0 };
      entry.count += 1;
      entry.amount += computeTicketTotalCost(r);
      catTotals.set(cat, entry);
    });
    const maxWeight = Math.max(1, ...Array.from(catTotals.values()).map((c) => (totalSpend > 0 ? c.amount : c.count)));
    const categoryBreakdown = Array.from(catTotals.values())
      .sort((a, b) => b.amount - a.amount || b.count - a.count)
      .slice(0, 6)
      .map((item, idx) => ({
        ...item,
        pct: Math.round(((totalSpend > 0 ? item.amount : item.count) / maxWeight) * 100),
        sharePct: requests.length > 0 ? Math.round((item.count / requests.length) * 100) : 0,
        color: palette[idx % palette.length]
      }));

    return {
      totalSpend,
      completionRate,
      oooRoomsList,
      assetUptimePct,
      operationalAssets,
      categoryBreakdown
    };
  }, [requests, metrics.completed, assets, contextRooms]);

  // 18. Keyboard Ergonomics (useEffect)
  useEffect(() => {
    const anyModalOpen =
      isDetailModalOpen || isNewModalOpen || isAssignModalOpen || isPrintSlipOpen || isAssetModalOpen || isPmModalOpen;

    const handleKeyDown = (e) => {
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
        if (isAssetModalOpen) {
          setIsAssetModalOpen(false);
          return;
        }
        if (isPmModalOpen) {
          setIsPmModalOpen(false);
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

      if (e.key === 'F1') {
        e.preventDefault();
        setIsNewModalOpen(true);
        return;
      }

      if (e.key === 'F2') {
        e.preventDefault();
        const target = filteredRequests[focusedIndex] || requests[0];
        if (target) {
          if (selectedIds.size === 0) setSelectedIds(new Set([target.id]));
          setIsAssignModalOpen(true);
        }
        return;
      }

      if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P'))) {
        e.preventDefault();
        handlePrintAllOrders();
        return;
      }

      if (e.key === 'F6') {
        e.preventDefault();
        handleExportCSV();
        return;
      }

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

      if (isInput) {
        if (e.key === 'Enter' && e.ctrlKey && isDetailModalOpen) {
          handleSaveTicketDetail(true);
        }
        return;
      }

      if (activeTab === 'task-list' && !anyModalOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setFocusedIndex((prev) => Math.min(Math.max(0, filteredRequests.length - 1), prev + 1));
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setFocusedIndex((prev) => Math.max(0, prev - 1));
          return;
        }
        if (e.key === ' ') {
          e.preventDefault();
          const targetItem = filteredRequests[focusedIndex];
          if (targetItem) {
            setSelectedIds((prev) => {
              const next = new Set(prev);
              if (next.has(targetItem.id)) next.delete(targetItem.id);
              else next.add(targetItem.id);
              return next;
            });
          }
          return;
        }
        if (e.key === 'Enter') {
          e.preventDefault();
          const targetItem = filteredRequests[focusedIndex];
          if (targetItem) handleOpenDetail(targetItem);
          return;
        }
        if (e.key === 'u' || e.key === 'U') {
          e.preventDefault();
          const targetItem = filteredRequests[focusedIndex];
          if (targetItem) handleFastForwardStatus(targetItem.id);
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
    isAssetModalOpen,
    isPmModalOpen,
    filteredRequests,
    focusedIndex,
    requests,
    selectedIds,
    searchQuery,
    handleOpenDetail,
    handleFastForwardStatus,
    handleExportCSV,
    handlePrintAllOrders
  ]);

  // Select all toggle
  const isAllSelected = filteredRequests.length > 0 && filteredRequests.every((r) => selectedIds.has(r.id));
  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredRequests.map((r) => r.id)));
    }
  };

  const kpiCards = [
    {
      value: 'All',
      label: 'Total Requests',
      sub: 'All work orders',
      count: metrics.total,
      baseCls: 'bg-white border-slate-200 text-slate-900 hover:border-slate-300',
      activeCls: 'bg-slate-900 text-white border-slate-900 ring-2 ring-slate-900/20',
      labelCls: 'text-slate-500',
      activeLabelCls: 'text-slate-300',
      countCls: 'text-slate-900',
      activeCountCls: 'text-white'
    },
    {
      value: 'Pending',
      label: 'Pending / Open',
      sub: 'Needs technician',
      count: metrics.pending,
      baseCls: 'bg-amber-50/90 border-amber-300 text-amber-900 hover:bg-amber-100/70',
      activeCls: 'bg-amber-100 border-amber-500 ring-2 ring-amber-500/30 text-amber-950',
      labelCls: 'text-amber-800',
      activeLabelCls: 'text-amber-900',
      countCls: 'text-amber-950',
      activeCountCls: 'text-amber-950'
    },
    {
      value: 'In Progress',
      label: 'In Progress',
      sub: 'Work underway',
      count: metrics.inProgress,
      baseCls: 'bg-indigo-50/90 border-indigo-200 text-indigo-900 hover:bg-indigo-100/70',
      activeCls: 'bg-indigo-100 border-indigo-500 ring-2 ring-indigo-500/30 text-indigo-950',
      labelCls: 'text-indigo-800',
      activeLabelCls: 'text-indigo-900',
      countCls: 'text-indigo-950',
      activeCountCls: 'text-indigo-950'
    },
    {
      value: 'Completed',
      label: 'Completed',
      sub: 'Verified & closed',
      count: metrics.completed,
      baseCls: 'bg-emerald-50/90 border-emerald-200 text-emerald-900 hover:bg-emerald-100/70',
      activeCls: 'bg-emerald-100 border-emerald-500 ring-2 ring-emerald-500/30 text-emerald-950',
      labelCls: 'text-emerald-800',
      activeLabelCls: 'text-emerald-900',
      countCls: 'text-emerald-950',
      activeCountCls: 'text-emerald-950'
    }
  ];

  const getPriorityBadge = (priority) => {
    if (priority === 'Critical' || priority === 'Critical / Emergency') {
      return (
        <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2 py-0.5 rounded border border-rose-300">
          Critical
        </span>
      );
    }
    if (priority === 'High') {
      return (
        <span className="bg-orange-100 text-orange-900 text-[10px] font-bold px-2 py-0.5 rounded border border-orange-300">
          High
        </span>
      );
    }
    if (priority === 'Medium') {
      return (
        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded">
          Medium
        </span>
      );
    }
    return <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded">{priority}</span>;
  };

  const getStatusBadge = (status) => {
    if (status === 'In Progress') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200 whitespace-nowrap">
          <RefreshCw className="w-3 h-3 text-indigo-600 animate-spin shrink-0" />
          <span>In Progress</span>
        </span>
      );
    }
    if (status === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
          <span>Completed</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300 whitespace-nowrap">
        <Clock className="w-3 h-3 text-amber-600 shrink-0" />
        <span>Pending</span>
      </span>
    );
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden select-none font-sans text-slate-800">
      {/* =========================================================================
       * 1. DESKTOP FULL-WIDTH WORKSTATION (>= 1024px) - ZERO CLIPPING
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col h-full bg-[#f8fafc] overflow-hidden gap-2.5">
        {/* Header Bar */}
        <header className="min-h-14 py-2 shrink-0 bg-white border border-slate-200 rounded-xl px-4 flex flex-wrap items-center justify-between z-10 shadow-2xs gap-2">
          <div className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <Wrench className="w-4 h-4" />
            </div>
            <h1 className="font-black text-sm tracking-tight text-slate-900 whitespace-nowrap">
              Repairs &amp; Fixes
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-bold shrink-0 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
              <span>{metrics.pending} Open</span>
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-1.5 select-none">
            <button
              type="button"
              data-testid="btn-new-ticket"
              onClick={() => setIsNewModalOpen(true)}
              className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white shadow-xs cursor-pointer transition-all active:scale-95"
              title="Create New Repair Ticket (F1)"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>+ New Ticket</span>
            </button>

            <button
              type="button"
              data-testid="btn-assign-tech"
              onClick={() => {
                const target = filteredRequests[focusedIndex] || requests[0];
                if (target) {
                  if (selectedIds.size === 0) setSelectedIds(new Set([target.id]));
                  setIsAssignModalOpen(true);
                }
              }}
              className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 shadow-2xs cursor-pointer transition-all active:scale-95"
              title="Assign Technician (F2)"
            >
              <UserPlus className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>Assign Tech{selectedIds.size > 0 ? ` (${selectedIds.size})` : ''}</span>
            </button>

            <button
              type="button"
              data-testid="btn-print-work-orders"
              onClick={handlePrintAllOrders}
              className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 shadow-2xs cursor-pointer transition-all active:scale-95"
              title="Print Work Orders (Ctrl+P / F5)"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>Print Work Orders</span>
            </button>

            <button
              type="button"
              data-testid="btn-export-csv"
              onClick={handleExportCSV}
              className="whitespace-nowrap shrink-0 h-9 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs cursor-pointer transition-all active:scale-95"
              title="Export Work Orders CSV (F6)"
            >
              <Download className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Export CSV</span>
            </button>
          </div>
        </header>

        {/* View Tabs Strip */}
        <nav className="h-10 shrink-0 bg-white border border-slate-200 rounded-xl px-3 flex items-center justify-between gap-3 select-none shadow-2xs">
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg shrink-0">
            {[
              { id: 'task-list', label: 'Task List', icon: ListTodo, hint: 'Alt+1' },
              { id: 'assets', label: 'Asset Registry', icon: Building, hint: 'Alt+2' },
              { id: 'pm-schedule', label: 'PM Schedule', icon: Calendar, hint: 'Alt+3' },
              { id: 'reports', label: 'Reports', icon: BarChart3, hint: 'Alt+4' }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  title={`${tab.label} (${tab.hint})`}
                  className={`whitespace-nowrap shrink-0 h-8 px-3 rounded-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isActive ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-medium text-slate-500 whitespace-nowrap shrink-0 flex items-center gap-3">
            <span>
              Blocked Guest Rooms:{' '}
              <strong className={reportAnalytics.oooRoomsList.length > 0 ? 'text-orange-700' : 'text-emerald-700'}>
                {reportAnalytics.oooRoomsList.length > 0 ? reportAnalytics.oooRoomsList.join(', ') : 'None'}
              </strong>
            </span>
          </div>
        </nav>

        {/* 4 Clickable KPI Status Filter Cards */}
        <section className="shrink-0 grid grid-cols-4 gap-2.5">
          {kpiCards.map((card) => {
            const isActive = statusFilter === card.value;
            return (
              <button
                key={card.value}
                type="button"
                data-testid={`kpi-status-${card.value.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() =>
                  setStatusFilter((prev) => (prev === card.value && card.value !== 'All' ? 'All' : card.value))
                }
                className={`h-14 rounded-xl px-3.5 py-2 border transition-all cursor-pointer flex items-center justify-between text-left min-w-0 shadow-2xs ${
                  isActive ? card.activeCls : card.baseCls
                }`}
              >
                <div className="min-w-0">
                  <div
                    className={`text-[10px] font-bold uppercase tracking-wider truncate ${
                      isActive ? card.activeLabelCls : card.labelCls
                    }`}
                  >
                    {card.label}
                  </div>
                  <div
                    className={`text-[10px] font-medium truncate mt-0.5 ${
                      isActive ? card.activeLabelCls : card.labelCls
                    } opacity-80`}
                  >
                    {card.sub}
                  </div>
                </div>
                <span className={`text-xl font-black font-mono ml-2 shrink-0 ${isActive ? card.activeCountCls : card.countCls}`}>
                  {card.count}
                </span>
              </button>
            );
          })}
        </section>

        {/* Category Filter Toolbar + Search (for Task List) */}
        {activeTab === 'task-list' && (
          <section className="shrink-0 bg-white border border-slate-200 rounded-xl px-3 py-2 flex items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              {CATEGORY_PILLS.map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  data-testid={`filter-pill-${pill.id}`}
                  onClick={() => {
                    if (pill.id === 'all') {
                      setStatusFilter('All');
                      setCategoryFilter('all');
                    } else {
                      setCategoryFilter((prev) => (prev === pill.id ? 'all' : pill.id));
                    }
                  }}
                  className={`whitespace-nowrap shrink-0 h-8 px-3 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-medium cursor-pointer transition-all border ${
                    categoryFilter === pill.id
                      ? 'bg-slate-900 text-white border-slate-900 shadow-2xs font-bold'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span>{pill.label}</span>
                  <span className="text-[10px] font-mono opacity-80 font-bold">({pill.count})</span>
                </button>
              ))}

              {(statusFilter !== 'All' || categoryFilter !== 'all' || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('All');
                    setCategoryFilter('all');
                    setSearchQuery('');
                  }}
                  className="h-8 px-2.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {selectedIds.size > 0 && (
                <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg">
                  <span className="text-[11px] font-bold text-indigo-800">{selectedIds.size} selected:</span>
                  <button
                    type="button"
                    onClick={() => handleBulkStatusChange('In Progress')}
                    className="h-6 px-2 rounded bg-white border border-indigo-200 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                  >
                    Start
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkStatusChange('Completed')}
                    className="h-6 px-2 rounded bg-emerald-600 text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    Mark Done
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="text-indigo-500 hover:text-indigo-800 p-0.5 cursor-pointer"
                    title="Clear Selection"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="relative w-72 min-w-[200px] h-8 shrink-0 flex items-center">
                <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search room, ticket #, issue..."
                  className="w-full h-8 pl-8 pr-7 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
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
            </div>
          </section>
        )}

        {/* MAIN CONTENT WORKSPACE (FULL WIDTH) */}
        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* TAB 1: TASK LIST TABLE */}
          {activeTab === 'task-list' && (
            <div
              ref={tableRef}
              data-testid="maintenance-table-wrap"
              className="flex-1 min-w-0 overflow-y-auto overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-2xs"
            >
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono border-b border-slate-200 z-10 select-none">
                  <tr>
                    <th className="py-2.5 px-1.5 w-7 text-center">
                      <input
                        type="checkbox"
                        checked={isAllSelected}
                        onChange={toggleSelectAll}
                        className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                      />
                    </th>
                    <th className="py-2.5 px-1.5 whitespace-nowrap">Ticket</th>
                    <th className="py-2.5 px-1.5 whitespace-nowrap">Location</th>
                    <th className="py-2.5 px-1.5 whitespace-nowrap">Category</th>
                    <th className="py-2.5 px-1.5">Issue</th>
                    <th className="py-2.5 px-1.5 whitespace-nowrap">Technician</th>
                    <th className="py-2.5 px-1.5 whitespace-nowrap">Priority</th>
                    <th className="py-2.5 px-1.5 whitespace-nowrap">Status</th>
                    <th className="py-2.5 px-1.5 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredRequests.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-16 text-center text-slate-400">
                        <Wrench className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-1" />
                        <div className="text-sm font-bold text-slate-600">No repair tickets found</div>
                        <div className="text-xs text-slate-400 mt-0.5">Try clearing filters or search keywords</div>
                      </td>
                    </tr>
                  ) : (
                    filteredRequests.map((req, idx) => {
                      const isSelected = selectedIds.has(req.id);
                      const isFocused = focusedIndex === idx;
                      const shortDate = String(req.date || '').replace(/\s+20\d{2}$/, '');

                      const borderStatusClass =
                        req.status === 'Pending'
                          ? 'border-l-4 border-l-amber-500 bg-amber-50/20 hover:bg-amber-50/40'
                          : req.status === 'In Progress'
                          ? 'border-l-4 border-l-indigo-600 bg-indigo-50/20 hover:bg-indigo-50/40'
                          : 'border-l-4 border-l-emerald-500 bg-white hover:bg-slate-50/70';

                      return (
                        <tr
                          key={req.id}
                          data-testid={`maintenance-row-${req.id}`}
                          onClick={() => setFocusedIndex(idx)}
                          onDoubleClick={() => handleOpenDetail(req)}
                          className={`${borderStatusClass} transition-colors cursor-pointer ${
                            isFocused ? 'ring-2 ring-inset ring-indigo-500/60 bg-indigo-50/30' : ''
                          } ${isSelected ? 'bg-indigo-50/50' : ''}`}
                        >
                          <td className="py-2 px-1.5 text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {
                                setSelectedIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(req.id)) next.delete(req.id);
                                  else next.add(req.id);
                                  return next;
                                });
                              }}
                              className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 cursor-pointer"
                            />
                          </td>

                          <td className="py-2 px-1.5 whitespace-nowrap">
                            <div className="font-mono text-[10.5px] font-bold text-slate-900">{req.code}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {shortDate} · {req.time}
                            </div>
                          </td>

                          <td className="py-2 px-1.5 whitespace-nowrap">
                            <div className="font-bold text-slate-900 text-[11px] flex items-center gap-1">
                              {req.area === 'Guest Rooms' ? (
                                <DoorOpen className="w-3 h-3 text-indigo-600 shrink-0" />
                              ) : (
                                <Building className="w-3 h-3 text-slate-400 shrink-0" />
                              )}
                              <span>{req.area === 'Guest Rooms' ? `Room ${req.room}` : req.room}</span>
                            </div>
                            <div className="text-[10px] text-slate-500">{req.area}</div>
                          </td>

                          <td className="py-2 px-1.5 whitespace-nowrap">
                            <span
                              title={req.requestType}
                              className="font-medium text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[10.5px] inline-block max-w-[96px] 2xl:max-w-[118px] truncate"
                            >
                              {req.requestType}
                            </span>
                          </td>

                          <td className="py-2 px-1.5 max-w-[130px] xl:max-w-[195px] 2xl:max-w-[260px]">
                            <div className="font-bold text-slate-900 text-[11.5px] truncate">{req.title}</div>
                            <div className="text-[10px] text-slate-500 truncate">{req.description}</div>
                          </td>

                          <td className="py-2 px-1.5 whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[9.5px] font-bold flex items-center justify-center shrink-0">
                                {req.avatar || 'TC'}
                              </span>
                              <span className="font-medium text-slate-800 text-[11px] truncate max-w-[78px] xl:max-w-[96px] 2xl:max-w-[115px]">
                                {req.assignedTo}
                              </span>
                            </div>
                          </td>

                          <td className="py-2 px-1.5 whitespace-nowrap">{getPriorityBadge(req.priority)}</td>

                          <td className="py-2 px-1.5 whitespace-nowrap">{getStatusBadge(req.status)}</td>

                          <td className="py-2 px-1.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                title="Assign Technician"
                                onClick={() => {
                                  setSelectedIds(new Set([req.id]));
                                  setIsAssignModalOpen(true);
                                }}
                                className="h-7 px-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-[10.5px] font-semibold inline-flex items-center justify-center shadow-2xs transition-all cursor-pointer"
                              >
                                Assign
                              </button>

                              {req.status === 'Pending' && (
                                <button
                                  type="button"
                                  title="Start Work"
                                  onClick={() => handleFastForwardStatus(req.id)}
                                  className="h-7 px-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10.5px] font-bold inline-flex items-center justify-center shadow-2xs transition-all cursor-pointer"
                                >
                                  Start Work
                                </button>
                              )}
                              {req.status === 'In Progress' && (
                                <button
                                  type="button"
                                  title="Mark Resolved"
                                  onClick={() => handleFastForwardStatus(req.id)}
                                  className="h-7 px-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10.5px] font-bold inline-flex items-center justify-center shadow-2xs transition-all cursor-pointer"
                                >
                                  Resolve
                                </button>
                              )}

                              <button
                                type="button"
                                title="View Ticket Details (Enter)"
                                onClick={() => handleOpenDetail(req)}
                                className="h-7 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[10.5px] font-bold inline-flex items-center justify-center gap-0.5 shadow-2xs transition-all cursor-pointer"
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
          )}

          {/* TAB 2: ASSET REGISTRY (PERSISTED & WORKING) */}
          {activeTab === 'assets' && (
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="flex items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Hotel Equipment &amp; Asset Registry</h2>
                  <p className="text-xs text-slate-500">
                    {assets.length} registered assets • {reportAnalytics.operationalAssets} operational
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative w-60 h-8 flex items-center">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={assetSearchQuery}
                      onChange={(e) => setAssetSearchQuery(e.target.value)}
                      placeholder="Search assets, brand, room..."
                      className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    data-testid="btn-add-asset"
                    onClick={() => setIsAssetModalOpen(true)}
                    className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Register New Asset</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {filteredAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs space-y-2 hover:border-slate-300 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-mono font-bold text-slate-400">{asset.id}</span>
                          <h3 className="font-bold text-xs text-slate-900 mt-0.5">{asset.name}</h3>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            String(asset.status).includes('Operational')
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : String(asset.status).includes('Repair') || String(asset.status).includes('Fault')
                              ? 'bg-rose-50 text-rose-800 border border-rose-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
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
                          <span className="font-medium text-slate-700 truncate max-w-[140px]">
                            {asset.brand} · {asset.model}
                          </span>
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
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setNewForm((prev) => ({
                          ...prev,
                          area: asset.area.includes('Room') ? 'Guest Rooms' : asset.area,
                          room: asset.area.replace(/[^0-9]/g, '') || asset.area,
                          requestType: asset.category,
                          assetId: asset.id,
                          title: `Inspection / Service for ${asset.name}`
                        }));
                        setIsNewModalOpen(true);
                      }}
                      className="w-full mt-2 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                    >
                      <Wrench className="w-3 h-3 text-slate-600" />
                      <span>Create Ticket</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PM SCHEDULE (PERSISTED, REAL EXECUTION, EXPORT & PRINT) */}
          {activeTab === 'pm-schedule' && (
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Preventive Maintenance (PM) Schedule</h2>
                  <p className="text-xs text-slate-500">
                    {pmSchedules.length} recurring schedules • {pmHistory.length} completed executions logged
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="btn-add-pm"
                    onClick={() => setIsPmModalOpen(true)}
                    className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add PM Task</span>
                  </button>
                  <button
                    type="button"
                    data-testid="btn-export-pm"
                    onClick={handleExportPmPlan}
                    className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-600" />
                    <span>Export PM Plan</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {pmSchedules.map((pm) => (
                  <div
                    key={pm.id}
                    className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex items-center justify-between gap-4 hover:border-slate-300 transition-all"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-[11px] font-bold text-slate-400">{pm.id}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {pm.frequency}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            pm.status === 'Due Soon'
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {pm.status}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900">{pm.title}</h3>
                      <div className="text-xs text-slate-500 flex items-center gap-4 flex-wrap">
                        <span>
                          Area: <strong className="text-slate-800">{pm.area}</strong>
                        </span>
                        <span>
                          Assigned: <strong className="text-slate-800">{pm.assignedTo}</strong>
                        </span>
                        <span>
                          Next Due: <strong className="text-amber-700">{pm.nextDue}</strong>
                        </span>
                        {pm.lastService && (
                          <span>
                            Last Executed: <strong className="text-emerald-700">{pm.lastService}</strong>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(pm.tasks || []).map((task, idx) => (
                          <span key={idx} className="text-[10px] bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md text-slate-600">
                            ✓ {task}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="shrink-0 flex flex-col gap-2">
                      <button
                        type="button"
                        data-testid={`btn-execute-pm-${pm.id}`}
                        onClick={() => handleExecutePm(pm)}
                        className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Execute PM Now</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePrintPmChecklist(pm)}
                        className="h-7 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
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

          {/* TAB 4: LIVE REPORTS ANALYTICS (100% DYNAMIC) */}
          {activeTab === 'reports' && (
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Engineering &amp; Maintenance Analytics</h2>
                  <p className="text-xs text-slate-500">Live calculations from active tickets, spare parts, assets, and PM runs</p>
                </div>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="h-8 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Audit Report</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Total Parts &amp; Repair Spend</div>
                  <div className="text-xl font-black text-slate-900 mt-1">
                    ₹{reportAnalytics.totalSpend.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500 mt-1">Across {requests.length} work orders</div>
                </div>
                <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Ticket Resolution Rate</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{reportAnalytics.completionRate}%</div>
                  <div className="text-[10px] font-semibold text-indigo-600 mt-1">
                    {metrics.completed} resolved / {metrics.pending + metrics.inProgress} open
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Active Room Blocks</div>
                  <div className="text-xl font-black text-amber-700 mt-1">
                    {reportAnalytics.oooRoomsList.length} Rooms
                  </div>
                  <div className="text-[10px] font-semibold text-amber-700 mt-1 truncate">
                    {reportAnalytics.oooRoomsList.length > 0
                      ? reportAnalytics.oooRoomsList.map((r) => `Room ${r}`).join(', ')
                      : 'All guest rooms clear'}
                  </div>
                </div>
                <div className="bg-white rounded-xl p-3.5 border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Asset Operational Rate</div>
                  <div className="text-xl font-black text-emerald-700 mt-1">{reportAnalytics.assetUptimePct}%</div>
                  <div className="text-[10px] font-semibold text-emerald-600 mt-1">
                    {reportAnalytics.operationalAssets} of {assets.length} assets operational
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Tickets &amp; Spend By Category</h3>
                  <div className="space-y-2">
                    {reportAnalytics.categoryBreakdown.map((cat) => (
                      <div key={cat.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-700">
                            {cat.label} ({cat.count} tickets)
                          </span>
                          <span className="font-bold text-slate-900">
                            ₹{cat.amount.toLocaleString('en-IN')} ({cat.sharePct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div style={{ width: `${Math.max(6, cat.pct)}%` }} className={`${cat.color} h-full`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Staff Workload &amp; Resolved Tickets</h3>
                  <div className="space-y-2">
                    {STAFF_OPTIONS.map((staff, i) => {
                      const closedCount = requests.filter((r) => r.assignedTo === staff.value && r.status === 'Completed').length;
                      const activeCount = requests.filter((r) => r.assignedTo === staff.value && r.status !== 'Completed').length;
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
                            <div className="text-[10px] text-amber-700 font-semibold">{activeCount} Active</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {pmHistory.length > 0 && (
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-2">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Recent PM Execution Log</span>
                  </h3>
                  <div className="divide-y divide-slate-100 text-xs">
                    {pmHistory.slice(0, 6).map((run) => (
                      <div key={run.id} className="py-1.5 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-slate-800">{run.title}</span>
                          <span className="text-slate-400 ml-2">({run.area} • {run.executedBy})</span>
                        </div>
                        <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                          Done {run.executedAt} · Next {run.nextDue}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clean Bottom Status & Shortcuts Bar */}
        <footer className="h-8 shrink-0 bg-slate-50 border border-slate-200 rounded-xl px-3 flex items-center justify-between text-[11px] text-slate-500">
          <span>
            Showing <strong className="text-slate-800">{filteredRequests.length}</strong> of{' '}
            <strong className="text-slate-800">{requests.length}</strong> tickets
            {statusFilter !== 'All' ? ` • Status: ${statusFilter}` : ''}
          </span>
          <div className="flex items-center gap-3 font-mono text-[10.5px]">
            <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-bold">F1</kbd> New</span>
            <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-bold">F2</kbd> Assign</span>
            <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-bold">F6</kbd> Export</span>
            <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-bold">Ctrl+P</kbd> Print</span>
            <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-bold">↑/↓</kbd> Row</span>
            <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-bold">Enter</kbd> View</span>
            <span><kbd className="px-1 py-0.5 bg-white border border-slate-200 rounded font-bold">Esc</kbd> Close</span>
          </div>
        </footer>
      </div>

      {/* =========================================================================
       * 2. NATIVE MOBILE REPAIRS VIEW (< 1024px)
       * ========================================================================= */}
      <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-[#f8fafc] text-slate-900 pb-20">
        <MobileHeroSection
          title="Repairs & Fixes"
          subtitle={`${metrics.pending} Pending • ${metrics.inProgress} Active`}
          badgeText={`${metrics.pending} Open`}
          badgeColor="bg-amber-100 text-amber-900"
          icon={Wrench}
          onBack={() => navigate('/dashboard')}
          actions={
            <div className="grid grid-cols-2 gap-1.5 w-full">
              <button
                type="button"
                onClick={() => setIsNewModalOpen(true)}
                className="h-8 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Ticket</span>
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="h-8 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          }
        />

        <div className="p-3 space-y-3">
          {/* Mobile Tab Switcher */}
          <div className="overflow-x-auto no-scrollbar flex items-center gap-1.5">
            {[
              { id: 'task-list', label: 'Tickets' },
              { id: 'assets', label: 'Assets' },
              { id: 'pm-schedule', label: 'PM Schedule' },
              { id: 'reports', label: 'Reports' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`h-8 px-3 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                  activeTab === t.id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === 'task-list' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {kpiCards.map((card) => {
                  const isActive = statusFilter === card.value;
                  return (
                    <button
                      key={card.value}
                      type="button"
                      onClick={() =>
                        setStatusFilter((prev) => (prev === card.value && card.value !== 'All' ? 'All' : card.value))
                      }
                      className={`p-2.5 rounded-xl border text-left cursor-pointer ${isActive ? card.activeCls : card.baseCls}`}
                    >
                      <span className={`text-[10px] font-bold uppercase block ${isActive ? card.activeLabelCls : card.labelCls}`}>
                        {card.label}
                      </span>
                      <p className={`text-base font-bold font-mono mt-0.5 ${isActive ? card.activeCountCls : card.countCls}`}>
                        {card.count}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="relative flex items-center w-full h-9 bg-white border border-slate-200 rounded-xl px-2.5">
                <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search room, ticket #, issue..."
                  className="w-full bg-transparent text-xs outline-none"
                />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery('')} className="text-slate-400 p-0.5">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                {filteredRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-[11px] font-bold text-slate-500">{req.code}</span>
                          {getPriorityBadge(req.priority)}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 mt-1">{req.title}</h3>
                        <p className="text-[11px] text-slate-500">
                          {req.area === 'Guest Rooms' ? `Room ${req.room}` : req.room} · {req.requestType}
                        </p>
                      </div>
                      {getStatusBadge(req.status)}
                    </div>

                    <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100 flex justify-between">
                      <span>Tech: <strong>{req.assignedTo}</strong></span>
                      <span className="font-mono">{req.date}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      {req.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleFastForwardStatus(req.id)}
                          className="flex-1 h-8 rounded-xl bg-amber-100 text-amber-900 font-bold text-xs cursor-pointer"
                        >
                          Start Work
                        </button>
                      )}
                      {req.status === 'In Progress' && (
                        <button
                          type="button"
                          onClick={() => handleFastForwardStatus(req.id)}
                          className="flex-1 h-8 rounded-xl bg-emerald-600 text-white font-bold text-xs cursor-pointer"
                        >
                          Mark Resolved
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(req)}
                        className="flex-1 h-8 rounded-xl bg-slate-900 text-white font-bold text-xs cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'assets' && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setIsAssetModalOpen(true)}
                className="w-full h-9 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register New Asset</span>
              </button>
              {filteredAssets.map((a) => (
                <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-3 space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-slate-900">{a.name}</span>
                    <span className="text-[10px] font-bold text-emerald-700">{a.status}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">{a.area} · {a.brand} · Next PM: {a.nextPM}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'pm-schedule' && (
            <div className="space-y-2.5">
              {pmSchedules.map((pm) => (
                <div key={pm.id} className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
                  <div className="font-bold text-xs text-slate-900">{pm.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {pm.frequency} · Next Due: <strong>{pm.nextDue}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleExecutePm(pm)}
                    className="w-full h-8 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                  >
                    Execute PM Now
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Total Spend</div>
                <div className="text-lg font-black text-slate-900">₹{reportAnalytics.totalSpend.toLocaleString('en-IN')}</div>
              </div>
              <div className="bg-white p-3 rounded-xl border border-slate-200">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Resolved</div>
                <div className="text-lg font-black text-emerald-700">{reportAnalytics.completionRate}%</div>
              </div>
            </div>
          )}
        </div>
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

              {/* Technician Assignment, SLA & Labor Cost */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Assigned Technician</label>
                  <select
                    value={draftTechnician}
                    onChange={(e) => setDraftTechnician(e.target.value)}
                    className="w-full h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:ring-1 focus:ring-slate-900"
                  >
                    {STAFF_OPTIONS.map((staff) => (
                      <option key={staff.value} value={staff.value}>
                        {staff.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Expected Completion</label>
                  <input
                    type="text"
                    value={draftExpectedTime}
                    onChange={(e) => setDraftExpectedTime(e.target.value)}
                    placeholder="e.g. 02:00 PM"
                    className="w-full h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-700">Labor / Service Cost (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={draftCost}
                    onChange={(e) => setDraftCost(Number(e.target.value))}
                    className="w-full h-8 px-3 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-800"
                  />
                </div>
              </div>

              {/* Spare Parts & Materials Consumption (Inventory Sync) */}
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800 text-xs">Spare Parts &amp; Materials Consumed</span>
                    <p className="text-[10px] text-slate-400">Deducts newly added parts from Stock &amp; Inventory once on save</p>
                  </div>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs">
                    Parts Total: ₹{computeTicketPartsTotal(draftParts).toLocaleString('en-IN')}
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
                    {livePartsCatalog.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{p.unitPrice} / {p.unit} • {p.inStock} in stock)
                      </option>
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
                    className="h-7 px-3 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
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
                          <span className="font-semibold text-slate-700">
                            ₹{((Number(part.qty) || 1) * resolvePartUnitPrice(part)).toLocaleString('en-IN')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveDraftPart(idx)}
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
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

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Assign Technician</label>
                  <select
                    value={newForm.assignedTo}
                    onChange={(e) => setNewForm((prev) => ({ ...prev, assignedTo: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                  >
                    {STAFF_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Estimated Service Cost (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newForm.cost}
                    onChange={(e) => setNewForm((prev) => ({ ...prev, cost: Number(e.target.value) }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold"
                  />
                </div>
              </div>

              {newForm.area === 'Guest Rooms' && (
                <label className="p-2.5 bg-orange-50 border border-orange-200 rounded-xl flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-bold text-orange-950 block">Take Room Out of Order</span>
                    <span className="text-[11px] text-orange-700">
                      Blocks Room {newForm.room || '—'} on Front Desk &amp; marks Out of Order in Room Cleaning
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={newForm.blockRoomOutOfOrder}
                    onChange={(e) => setNewForm((prev) => ({ ...prev, blockRoomOutOfOrder: e.target.checked }))}
                    className="w-4 h-4 text-orange-600 rounded border-orange-300 cursor-pointer"
                  />
                </label>
              )}

              <div className="pt-2 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Create Work Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * REGISTER NEW ASSET MODAL
       * ========================================================================= */}
      {isAssetModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
              <span className="font-bold text-sm">Register New Hotel Asset</span>
              <button type="button" onClick={() => setIsAssetModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </header>
            <form onSubmit={handleAddAssetSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Asset Name *</label>
                <input
                  type="text"
                  required
                  value={assetForm.name}
                  onChange={(e) => setAssetForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Daikin 2T Split AC"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={assetForm.category}
                    onChange={(e) => setAssetForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="AC / Cooling">AC / Cooling</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Machinery / Elevators">Machinery / Elevators</option>
                    <option value="Refrigeration">Refrigeration</option>
                    <option value="Appliances">Appliances</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Area / Room *</label>
                  <input
                    type="text"
                    required
                    value={assetForm.area}
                    onChange={(e) => setAssetForm((p) => ({ ...p, area: e.target.value }))}
                    placeholder="e.g. Room 202, Kitchen"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Brand</label>
                  <input
                    type="text"
                    value={assetForm.brand}
                    onChange={(e) => setAssetForm((p) => ({ ...p, brand: e.target.value }))}
                    placeholder="e.g. Daikin"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Model / Serial</label>
                  <input
                    type="text"
                    value={assetForm.model}
                    onChange={(e) => setAssetForm((p) => ({ ...p, model: e.target.value }))}
                    placeholder="e.g. FTKC50"
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsAssetModalOpen(false)} className="h-8 px-3 rounded-lg text-slate-600 font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="h-8 px-4 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * ADD PM SCHEDULE MODAL
       * ========================================================================= */}
      {isPmModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <header className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
              <span className="font-bold text-sm">Schedule Preventive Maintenance</span>
              <button type="button" onClick={() => setIsPmModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </header>
            <form onSubmit={handleAddPmSubmit} className="p-5 space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Maintenance Title *</label>
                <input
                  type="text"
                  required
                  value={pmForm.title}
                  onChange={(e) => setPmForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Monthly Fire Extinguisher Pressure Audit"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Area</label>
                  <input
                    type="text"
                    value={pmForm.area}
                    onChange={(e) => setPmForm((p) => ({ ...p, area: e.target.value }))}
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Frequency</label>
                  <select
                    value={pmForm.frequency}
                    onChange={(e) =>
                      setPmForm((p) => ({
                        ...p,
                        frequency: e.target.value,
                        nextDue: computeNextPmDueDate(e.target.value)
                      }))
                    }
                    className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-white"
                  >
                    <option value="Weekly">Weekly</option>
                    <option value="Bi-Weekly">Bi-Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Bi-Monthly">Bi-Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Checklist Steps (comma separated)</label>
                <input
                  type="text"
                  value={pmForm.tasksText}
                  onChange={(e) => setPmForm((p) => ({ ...p, tasksText: e.target.value }))}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsPmModalOpen(false)} className="h-8 px-3 rounded-lg text-slate-600 font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="h-8 px-4 rounded-lg bg-slate-900 text-white font-bold cursor-pointer">
                  Save Schedule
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
                className="h-8 px-3 rounded-lg text-slate-600 hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrintMode('slip');
                  setTimeout(() => window.print(), 50);
                }}
                className="h-8 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * PRINTABLE MAINTENANCE SHEET (Supports Full Work Orders, Single Slip, or PM Checklist)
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
                {printMode === 'pm' && printPmItem
                  ? `Preventive Maintenance Checklist • ${printPmItem.id}`
                  : printMode === 'slip' && printSlipTicket
                  ? `Work Order Dispatch Slip • ${printSlipTicket.code}`
                  : 'Engineering & Facility Maintenance Work Order Dispatch Sheet'}
              </p>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                Station Road, Chhindwara, MP • Phone: +91 7162 245890 • GSTIN: 23AAACA1234D1Z8
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block border border-slate-800 px-2.5 py-1 text-xs font-mono font-black uppercase tracking-wider">
                Maintenance &amp; Engineering
              </span>
              <p className="text-[10px] text-slate-600 font-mono mt-1">
                Printed: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}{' '}
                {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>

        {printMode === 'pm' && printPmItem ? (
          <div className="space-y-4 mb-6 text-xs">
            <div className="border border-slate-300 p-3 rounded">
              <div className="font-bold text-sm text-slate-900">{printPmItem.title}</div>
              <div className="text-slate-600 mt-1">
                Area: <strong>{printPmItem.area}</strong> • Frequency: <strong>{printPmItem.frequency}</strong> •
                Assigned: <strong>{printPmItem.assignedTo}</strong> • Next Due: <strong>{printPmItem.nextDue}</strong>
              </div>
            </div>
            <table className="w-full text-left text-xs border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 font-bold">
                  <th className="p-2 border-r border-slate-300 w-12">Check</th>
                  <th className="p-2 border-r border-slate-300">Inspection Checkpoint</th>
                  <th className="p-2">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {(printPmItem.tasks || []).map((t, i) => (
                  <tr key={i} className="border-b border-slate-200">
                    <td className="p-2 border-r border-slate-200 font-mono">[ ]</td>
                    <td className="p-2 border-r border-slate-200 font-medium">{t}</td>
                    <td className="p-2" />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-5 gap-2 border border-slate-300 p-2.5 rounded mb-4 text-center text-xs font-mono">
              <div className="border-r border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase">Total Orders</span>
                <strong className="text-sm font-bold text-slate-900">
                  {printMode === 'slip' && printSlipTicket ? 1 : filteredRequests.length}
                </strong>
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
                  {
                    requests.filter(
                      (r) =>
                        r.priority === 'High' ||
                        r.priority === 'Critical' ||
                        (r.priority && r.priority.includes('Emergency'))
                    ).length
                  }
                </strong>
              </div>
            </div>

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
                {(printMode === 'slip' && printSlipTicket ? [printSlipTicket] : filteredRequests).map((req) => (
                  <tr key={req.id} className="border-b border-slate-200 text-[11px]">
                    <td className="p-2 font-mono font-bold text-slate-800 border-r border-slate-200">{req.code}</td>
                    <td className="p-2 font-bold text-slate-900 border-r border-slate-200">
                      {req.area === 'Guest Rooms' ? `Room ${req.room}` : req.room}
                    </td>
                    <td className="p-2 font-medium text-slate-700 border-r border-slate-200">{req.requestType}</td>
                    <td className="p-2 text-slate-800 max-w-xs border-r border-slate-200">
                      <div className="font-semibold">{req.title}</div>
                      <div className="text-[10px] text-slate-500">{req.description}</div>
                    </td>
                    <td className="p-2 font-semibold border-r border-slate-200">{req.priority}</td>
                    <td className="p-2 font-semibold border-r border-slate-200">{req.status}</td>
                    <td className="p-2 font-medium text-slate-800 border-r border-slate-200">
                      {req.assignedTo || 'Unassigned'}
                    </td>
                    <td className="p-2 border-slate-200">
                      <div className="h-6 border-b border-dashed border-slate-300 w-24" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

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
    </div>
  );
}
