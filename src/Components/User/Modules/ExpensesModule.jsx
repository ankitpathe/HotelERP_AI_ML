import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Receipt,
  ReceiptText,
  PlusCircle,
  Download,
  Printer,
  Eye,
  Check,
  CheckCircle2,
  X,
  XCircle,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Wallet,
  Coins,
  Building,
  CreditCard,
  Smartphone,
  Filter,
  Search,
  RotateCcw,
  FileSpreadsheet,
  UploadCloud,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreVertical,
  Sparkles,
  Clock,
  FileCheck2,
  Tags,
  Sliders,
  DollarSign,
  Layers,
  ShieldCheck,
  FileText,
  PieChart,
  Percent,
  Trash2,
  Edit,
  ArrowUpRight,
  FileUp,
  CheckCheck
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * 20 REALISTIC HOTEL OPERATING EXPENSES DATASET (CHHINDWARA / MP HOTEL)
 * ========================================================================= */
const INITIAL_EXPENSES = [
  {
    id: 1,
    voucherNo: 'EXP-2026-0941',
    date: '18 Sep 2026',
    time: '10:15 AM',
    category: 'Food & Beverage',
    subCategory: 'Dairy & Vegetables',
    payee: 'Chhindwara Sabzi Mandi (Ramesh Traders)',
    payeePhone: '+91 98261 45890',
    payeeGstin: '23AAACG1234D1ZP',
    billNo: 'CSM-4412',
    description: 'Fresh dairy supplies, paneer, curd & organic vegetables for restaurant & breakfast buffet',
    baseAmount: 3450,
    gstRate: '5%',
    gstAmount: 172.5,
    totalAmount: 3622.5,
    paymentMode: 'Petty Cash',
    paidBy: 'Rahul Sharma',
    department: 'Kitchen & F&B',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '18 Sep 2026 10:45 AM',
    receiptAttached: true,
  },
  {
    id: 2,
    voucherNo: 'EXP-2026-0940',
    date: '18 Sep 2026',
    time: '09:30 AM',
    category: 'Maintenance & POMEC',
    subCategory: 'Diesel & Fuel',
    payee: 'Indian Oil Fuel Station (Station Road)',
    payeePhone: '+91 94251 77890',
    payeeGstin: '23IOCD4567E1ZQ',
    billNo: 'IOC-88219',
    description: '45 Litres high-speed diesel for 125 kVA Kirloskar silent standby generator backup',
    baseAmount: 4185,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 4185,
    paymentMode: 'UPI / QR',
    paidBy: 'Sunil Verma',
    department: 'Engineering',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '18 Sep 2026 09:40 AM',
    receiptAttached: true,
  },
  {
    id: 3,
    voucherNo: 'EXP-2026-0939',
    date: '17 Sep 2026',
    time: '04:45 PM',
    category: 'Housekeeping Supplies',
    subCategory: 'Guest Amenities & Linen',
    payee: 'SafeHands Hygiene & Chemicals Ltd',
    payeePhone: '+91 99264 11200',
    payeeGstin: '23SHCL7890F1ZR',
    billNo: 'SH-2026-109',
    description: '100 sets guest herbal shampoo, dental kit, body wash & laundry dry washing powder (25kg drum)',
    baseAmount: 7800,
    gstRate: '18%',
    gstAmount: 1404,
    totalAmount: 9204,
    paymentMode: 'Bank Transfer (NEFT)',
    paidBy: 'Pooja Rathore',
    department: 'Housekeeping',
    status: 'Approved & Paid',
    approvalBy: 'Accounts Officer',
    approvalDate: '17 Sep 2026 05:10 PM',
    receiptAttached: true,
  },
  {
    id: 4,
    voucherNo: 'EXP-2026-0938',
    date: '17 Sep 2026',
    time: '02:15 PM',
    category: 'Energy & Utilities',
    subCategory: 'Commercial LPG Cylinder',
    payee: 'Bharat Gas Agency (VIP Road Distributor)',
    payeePhone: '+91 7162 233400',
    payeeGstin: '23BGA9912G1ZS',
    billNo: 'BGA-90234',
    description: '3 Commercial 19kg blue LPG cylinders delivery for main kitchen cooking range',
    baseAmount: 5380,
    gstRate: '5%',
    gstAmount: 269,
    totalAmount: 5649,
    paymentMode: 'Corporate Credit Card',
    paidBy: 'Chef Sanjeev Roy',
    department: 'Kitchen & F&B',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '17 Sep 2026 02:30 PM',
    receiptAttached: true,
  },
  {
    id: 5,
    voucherNo: 'EXP-2026-0937',
    date: '17 Sep 2026',
    time: '11:00 AM',
    category: 'Front Office & Admin',
    subCategory: 'Keycards & Printing',
    payee: 'Apex Digital Print Solutions',
    payeePhone: '+91 98930 22441',
    payeeGstin: '23ADPS3344H1ZT',
    billNo: 'AD-4402',
    description: '500 Nos custom RFID contactless room key cards & 50 thermal receipt paper rolls for POS billing',
    baseAmount: 4500,
    gstRate: '18%',
    gstAmount: 810,
    totalAmount: 5310,
    paymentMode: 'UPI / QR',
    paidBy: 'Rahul Sharma',
    department: 'Front Desk',
    status: 'Approved & Paid',
    approvalBy: 'Accounts Officer',
    approvalDate: '17 Sep 2026 11:30 AM',
    receiptAttached: true,
  },
  {
    id: 6,
    voucherNo: 'EXP-2026-0936',
    date: '16 Sep 2026',
    time: '05:30 PM',
    category: 'Maintenance & POMEC',
    subCategory: 'HVAC Air Conditioning',
    payee: 'Voltas Authorised Service Hub',
    payeePhone: '+91 7162 245100',
    payeeGstin: '23VOLT5566I1ZU',
    billNo: 'VT-8812',
    description: 'Refrigerant gas R32 top-up and capacitor replacement for 2.0 Ton split AC in Banquet Hall #2',
    baseAmount: 3200,
    gstRate: '18%',
    gstAmount: 576,
    totalAmount: 3776,
    paymentMode: 'Petty Cash',
    paidBy: 'Sunil Verma',
    department: 'Engineering',
    status: 'Pending Approval',
    approvalBy: 'Pending GM Review',
    approvalDate: '-',
    receiptAttached: true,
  },
  {
    id: 7,
    voucherNo: 'EXP-2026-0935',
    date: '16 Sep 2026',
    time: '01:20 PM',
    category: 'Food & Beverage',
    subCategory: 'Bakery & Confectionery',
    payee: 'Golden Crust Bakery & Patisserie',
    payeePhone: '+91 97550 44321',
    payeeGstin: '23GCB7788J1ZV',
    billNo: 'GCB-3310',
    description: 'Artisan burger buns, sandwich bread, French baguettes & celebration cake for corporate VIP dinner',
    baseAmount: 1850,
    gstRate: '5%',
    gstAmount: 92.5,
    totalAmount: 1942.5,
    paymentMode: 'Petty Cash',
    paidBy: 'Chef Sanjeev Roy',
    department: 'Kitchen & F&B',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '16 Sep 2026 01:50 PM',
    receiptAttached: true,
  },
  {
    id: 8,
    voucherNo: 'EXP-2026-0934',
    date: '16 Sep 2026',
    time: '10:00 AM',
    category: 'Energy & Utilities',
    subCategory: 'Commercial Water Tanker',
    payee: 'Narmada Water Supply Carriers',
    payeePhone: '+91 94243 66789',
    payeeGstin: '',
    billNo: 'NWC-552',
    description: 'Emergency 10,000L fresh treated water tanker delivery during municipal line maintenance',
    baseAmount: 2200,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 2200,
    paymentMode: 'Petty Cash',
    paidBy: 'Sunil Verma',
    department: 'Engineering',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '16 Sep 2026 10:15 AM',
    receiptAttached: false,
  },
  {
    id: 9,
    voucherNo: 'EXP-2026-0933',
    date: '15 Sep 2026',
    time: '04:10 PM',
    category: 'Staff Welfare & Kitchen',
    subCategory: 'Staff Canteen Ration',
    payee: 'Kisan Kirana Wholesale Depot',
    payeePhone: '+91 7162 222110',
    payeeGstin: '23KKWD1122K1ZW',
    billNo: 'KK-9921',
    description: 'Basmati rice (50kg), Arhar dal (25kg), cooking oil (15L), tea leaves & sugar for employee mess',
    baseAmount: 6400,
    gstRate: '5%',
    gstAmount: 320,
    totalAmount: 6720,
    paymentMode: 'Bank Transfer (NEFT)',
    paidBy: 'Rohan Gupta',
    department: 'Administration',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '15 Sep 2026 04:40 PM',
    receiptAttached: true,
  },
  {
    id: 10,
    voucherNo: 'EXP-2026-0932',
    date: '15 Sep 2026',
    time: '11:45 AM',
    category: 'Front Office & Admin',
    subCategory: 'Broadband Leased Line',
    payee: 'Airtel Enterprise Business Solutions',
    payeePhone: '+91 1800 102 900',
    payeeGstin: '23AIRT9900L1ZX',
    billNo: 'ART-SEP-881',
    description: 'Dedicated 100 Mbps 1:1 symmetric leased line fiber internet with static IP for guest Wi-Fi',
    baseAmount: 9500,
    gstRate: '18%',
    gstAmount: 1710,
    totalAmount: 11210,
    paymentMode: 'Corporate Credit Card',
    paidBy: 'Rahul Sharma',
    department: 'Administration',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '15 Sep 2026 12:00 PM',
    receiptAttached: true,
  },
  {
    id: 11,
    voucherNo: 'EXP-2026-0931',
    date: '14 Sep 2026',
    time: '03:30 PM',
    category: 'Housekeeping Supplies',
    subCategory: 'Linen Dry Cleaning',
    payee: 'WhiteSnow Commercial Laundries',
    payeePhone: '+91 98934 55123',
    payeeGstin: '23WSCL4455M1ZY',
    billNo: 'WS-7719',
    description: 'Dry cleaning of 40 heavy blackout curtains, banquet table skirts and chef executive coats',
    baseAmount: 4800,
    gstRate: '18%',
    gstAmount: 864,
    totalAmount: 5664,
    paymentMode: 'UPI / QR',
    paidBy: 'Pooja Rathore',
    department: 'Housekeeping',
    status: 'Approved & Paid',
    approvalBy: 'Accounts Officer',
    approvalDate: '14 Sep 2026 04:00 PM',
    receiptAttached: true,
  },
  {
    id: 12,
    voucherNo: 'EXP-2026-0930',
    date: '14 Sep 2026',
    time: '09:15 AM',
    category: 'Food & Beverage',
    subCategory: 'Poultry & Fresh Meats',
    payee: 'Al-Madina Fresh Poultry Farm',
    payeePhone: '+91 94258 11990',
    payeeGstin: '',
    billNo: 'AMF-1102',
    description: '28kg fresh chicken breast & mutton curry cuts for a-la-carte dining and weekend banquet',
    baseAmount: 8400,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 8400,
    paymentMode: 'Petty Cash',
    paidBy: 'Chef Sanjeev Roy',
    department: 'Kitchen & F&B',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '14 Sep 2026 09:30 AM',
    receiptAttached: true,
  },
  {
    id: 13,
    voucherNo: 'EXP-2026-0929',
    date: '13 Sep 2026',
    time: '02:40 PM',
    category: 'Maintenance & POMEC',
    subCategory: 'Electrical Hardware',
    payee: 'Havells Electrical Galleria',
    payeePhone: '+91 7162 238990',
    payeeGstin: '23HEG6677N1ZZ',
    billNo: 'HEG-4019',
    description: '15 Nos 18W warm white ceiling downlight LED panels, 6 modular switches and MCB 32A trip poles',
    baseAmount: 3850,
    gstRate: '18%',
    gstAmount: 693,
    totalAmount: 4543,
    paymentMode: 'UPI / QR',
    paidBy: 'Sunil Verma',
    department: 'Engineering',
    status: 'Approved & Paid',
    approvalBy: 'Accounts Officer',
    approvalDate: '13 Sep 2026 03:00 PM',
    receiptAttached: true,
  },
  {
    id: 14,
    voucherNo: 'EXP-2026-0928',
    date: '13 Sep 2026',
    time: '11:10 AM',
    category: 'Front Office & Admin',
    subCategory: 'Courier & Speed Post',
    payee: 'BlueDart DHL Express Courier',
    payeePhone: '+91 1860 233 1234',
    payeeGstin: '23BDDH8899O1ZA',
    billNo: 'BD-884120',
    description: 'Express consignment of legal corporate agreements to corporate headquarters in New Delhi',
    baseAmount: 850,
    gstRate: '18%',
    gstAmount: 153,
    totalAmount: 1003,
    paymentMode: 'Petty Cash',
    paidBy: 'Rahul Sharma',
    department: 'Front Desk',
    status: 'Approved & Paid',
    approvalBy: 'Accounts Officer',
    approvalDate: '13 Sep 2026 11:25 AM',
    receiptAttached: true,
  },
  {
    id: 15,
    voucherNo: 'EXP-2026-0927',
    date: '12 Sep 2026',
    time: '05:00 PM',
    category: 'Software & OTA',
    subCategory: 'Channel Manager Subscription',
    payee: 'SiteMinder Cloud PMS Technologies',
    payeePhone: '+91 22 6123 4567',
    payeeGstin: '23SMCT1133P1ZB',
    billNo: 'SM-2026-09',
    description: 'Monthly cloud sync connector subscription for OTA inventory distribution (MakeMyTrip, Booking.com)',
    baseAmount: 12500,
    gstRate: '18%',
    gstAmount: 2250,
    totalAmount: 14750,
    paymentMode: 'Corporate Credit Card',
    paidBy: 'Rohan Gupta',
    department: 'Administration',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '12 Sep 2026 05:20 PM',
    receiptAttached: true,
  },
  {
    id: 16,
    voucherNo: 'EXP-2026-0926',
    date: '12 Sep 2026',
    time: '01:15 PM',
    category: 'Maintenance & POMEC',
    subCategory: 'Elevator AMC Inspection',
    payee: 'Schindler Elevators India Pvt Ltd',
    payeePhone: '+91 1800 209 5432',
    payeeGstin: '23SEIP4455Q1ZC',
    billNo: 'SCH-9014',
    description: 'Quarterly comprehensive safety brake inspection, rope lubrication and landing sensor calibration',
    baseAmount: 18500,
    gstRate: '18%',
    gstAmount: 3330,
    totalAmount: 21830,
    paymentMode: 'Bank Transfer (NEFT)',
    paidBy: 'Sunil Verma',
    department: 'Engineering',
    status: 'Pending Approval',
    approvalBy: 'Pending GM Sign-off',
    approvalDate: '-',
    receiptAttached: true,
  },
  {
    id: 17,
    voucherNo: 'EXP-2026-0925',
    date: '11 Sep 2026',
    time: '10:45 AM',
    category: 'Housekeeping Supplies',
    subCategory: 'Bedsheet Replenishment',
    payee: 'Trident Textiles Mills Ltd',
    payeePhone: '+91 1800 180 2999',
    payeeGstin: '23TTML9988R1ZD',
    billNo: 'TTM-7740',
    description: '30 Single bedsheets (300 TC 100% combed cotton) and 60 luxury plush bath towels',
    baseAmount: 14200,
    gstRate: '12%',
    gstAmount: 1704,
    totalAmount: 15904,
    paymentMode: 'Bank Transfer (NEFT)',
    paidBy: 'Pooja Rathore',
    department: 'Housekeeping',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '11 Sep 2026 11:30 AM',
    receiptAttached: true,
  },
  {
    id: 18,
    voucherNo: 'EXP-2026-0924',
    date: '10 Sep 2026',
    time: '04:00 PM',
    category: 'Staff Welfare & Kitchen',
    subCategory: 'Medical & First Aid Kit',
    payee: 'Apollo Pharmacy Retail Chain',
    payeePhone: '+91 7162 239800',
    payeeGstin: '23APRC5566S1ZE',
    billNo: 'AP-55410',
    description: 'Restocking hotel emergency first aid cabinets, burn ointments, ORS sachets and digital thermometers',
    baseAmount: 1650,
    gstRate: '12%',
    gstAmount: 198,
    totalAmount: 1848,
    paymentMode: 'Petty Cash',
    paidBy: 'Rahul Sharma',
    department: 'Front Desk',
    status: 'Approved & Paid',
    approvalBy: 'Accounts Officer',
    approvalDate: '10 Sep 2026 04:15 PM',
    receiptAttached: true,
  },
  {
    id: 19,
    voucherNo: 'EXP-2026-0923',
    date: '09 Sep 2026',
    time: '02:00 PM',
    category: 'Energy & Utilities',
    subCategory: 'Electricity Bill Partial Advance',
    payee: 'MPPKVVCL (M.P. Poorv Kshetra Vidyut Vitaran)',
    payeePhone: '+91 1912',
    payeeGstin: '23MPPK1122T1ZF',
    billNo: 'MP-HT-884102',
    description: 'High Tension (HT) commercial tariff power bill monthly energy charges payment for substation transformer',
    baseAmount: 94000,
    gstRate: '0%',
    gstAmount: 0,
    totalAmount: 94000,
    paymentMode: 'Bank Transfer (NEFT)',
    paidBy: 'Rohan Gupta',
    department: 'Administration',
    status: 'Approved & Paid',
    approvalBy: 'General Manager',
    approvalDate: '09 Sep 2026 02:30 PM',
    receiptAttached: true,
  },
  {
    id: 20,
    voucherNo: 'EXP-2026-0922',
    date: '08 Sep 2026',
    time: '11:20 AM',
    category: 'Food & Beverage',
    subCategory: 'Beverage Syrups & Bar Stock',
    payee: 'Monin & Davinci Beverage Distributors',
    payeePhone: '+91 98260 77112',
    payeeGstin: '23MDBD4433U1ZG',
    billNo: 'MD-1190',
    description: 'Assorted cocktail syrups (Blue Curacao, Passionfruit, Hazelnut), tonic water crates and crushed ice bags',
    baseAmount: 5200,
    gstRate: '18%',
    gstAmount: 936,
    totalAmount: 6136,
    paymentMode: 'UPI / QR',
    paidBy: 'Chef Sanjeev Roy',
    department: 'Kitchen & F&B',
    status: 'Under Audit',
    approvalBy: 'Pending Audit Review',
    approvalDate: '-',
    receiptAttached: true,
  },
];

/* =========================================================================
 * 8 DEPARTMENTAL BUDGETS & CATEGORIES DATASET
 * ========================================================================= */
const INITIAL_CATEGORIES = [
  {
    id: 'CAT-1',
    name: 'Food & Beverage',
    code: 'GL-5100',
    department: 'Kitchen & F&B',
    lead: 'Chef Sanjeev Roy',
    monthlyBudget: 85000,
    actualSpend: 62450,
    approvalThreshold: 5000,
    taxEligible: true,
    status: 'Active',
    icon: 'UtensilsCrossed',
  },
  {
    id: 'CAT-2',
    name: 'Maintenance & POMEC',
    code: 'GL-5200',
    department: 'Engineering',
    lead: 'Sunil Verma',
    monthlyBudget: 60000,
    actualSpend: 47924,
    approvalThreshold: 3000,
    taxEligible: true,
    status: 'Active',
    icon: 'Wrench',
  },
  {
    id: 'CAT-3',
    name: 'Housekeeping Supplies',
    code: 'GL-5300',
    department: 'Housekeeping',
    lead: 'Pooja Rathore',
    monthlyBudget: 45000,
    actualSpend: 36472,
    approvalThreshold: 4000,
    taxEligible: true,
    status: 'Active',
    icon: 'Sparkles',
  },
  {
    id: 'CAT-4',
    name: 'Energy & Utilities',
    code: 'GL-5400',
    department: 'Administration',
    lead: 'Rohan Gupta',
    monthlyBudget: 120000,
    actualSpend: 101849,
    approvalThreshold: 10000,
    taxEligible: false,
    status: 'Active',
    icon: 'Zap',
  },
  {
    id: 'CAT-5',
    name: 'Front Office & Admin',
    code: 'GL-5500',
    department: 'Front Desk',
    lead: 'Rahul Sharma',
    monthlyBudget: 25000,
    actualSpend: 18523,
    approvalThreshold: 2500,
    taxEligible: true,
    status: 'Active',
    icon: 'Building2',
  },
  {
    id: 'CAT-6',
    name: 'Staff Welfare & Kitchen',
    code: 'GL-5600',
    department: 'Administration',
    lead: 'Rohan Gupta',
    monthlyBudget: 35000,
    actualSpend: 24268,
    approvalThreshold: 3000,
    taxEligible: true,
    status: 'Active',
    icon: 'HeartHandshake',
  },
  {
    id: 'CAT-7',
    name: 'Software & OTA',
    code: 'GL-5700',
    department: 'Administration',
    lead: 'Anil Verma (GM)',
    monthlyBudget: 30000,
    actualSpend: 22750,
    approvalThreshold: 5000,
    taxEligible: true,
    status: 'Active',
    icon: 'Laptop',
  },
  {
    id: 'CAT-8',
    name: 'Marketing & PR',
    code: 'GL-5800',
    department: 'Front Desk',
    lead: 'Rahul Sharma',
    monthlyBudget: 20000,
    actualSpend: 9500,
    approvalThreshold: 2000,
    taxEligible: true,
    status: 'Active',
    icon: 'Megaphone',
  },
];

/* =========================================================================
 * SAMPLE BULK IMPORT RECORDS (PREVIEW DATA FOR WIZARD)
 * ========================================================================= */
const SAMPLE_BULK_ROWS = [
  {
    id: 'BULK-1',
    date: '18 Sep 2026',
    vendor: 'Shree Balaji Printing Press',
    category: 'Front Office & Admin',
    billNo: 'SBP-1022',
    amount: 1450,
    gstRate: '12%',
    mode: 'Petty Cash',
    status: 'Valid',
  },
  {
    id: 'BULK-2',
    date: '18 Sep 2026',
    vendor: 'Pooja Flower Florists',
    category: 'Housekeeping Supplies',
    billNo: 'PFF-409',
    amount: 750,
    gstRate: '0%',
    mode: 'Petty Cash',
    status: 'Valid',
  },
  {
    id: 'BULK-3',
    date: '17 Sep 2026',
    vendor: 'Chhindwara Plumbing Emporium',
    category: 'Maintenance & POMEC',
    billNo: 'CPE-881',
    amount: 2300,
    gstRate: '18%',
    mode: 'UPI / QR',
    status: 'Valid',
  },
  {
    id: 'BULK-4',
    date: '17 Sep 2026',
    vendor: 'Fresh Garden Herbs & Greens',
    category: 'Food & Beverage',
    billNo: 'FGH-912',
    amount: 980,
    gstRate: '5%',
    mode: 'Petty Cash',
    status: 'Valid',
  },
];

/* =========================================================================
 * DROPDOWN SELECTION DEFINITIONS (ZERO NATIVE SELECTS RULE)
 * ========================================================================= */
const CATEGORY_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Categories' },
  { value: 'Food & Beverage', label: 'Food & Beverage (F&B)' },
  { value: 'Maintenance & POMEC', label: 'Maintenance & Engineering' },
  { value: 'Housekeeping Supplies', label: 'Housekeeping & Linen' },
  { value: 'Energy & Utilities', label: 'Energy & Utilities' },
  { value: 'Front Office & Admin', label: 'Front Office & Admin' },
  { value: 'Staff Welfare & Kitchen', label: 'Staff Welfare & Ration' },
  { value: 'Software & OTA', label: 'Software, Tech & OTA' },
];

const PAYMENT_MODE_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Payment Modes' },
  { value: 'Petty Cash', label: 'Petty Cash Drawer' },
  { value: 'UPI / QR', label: 'UPI / Dynamic QR' },
  { value: 'Bank Transfer (NEFT)', label: 'Bank Transfer (NEFT/RTGS)' },
  { value: 'Corporate Credit Card', label: 'Corporate Credit Card' },
  { value: 'Cheque', label: 'Company Cheque' },
];

const STATUS_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'Approved & Paid', label: 'Approved & Paid' },
  { value: 'Pending Approval', label: 'Pending Approval' },
  { value: 'Under Audit', label: 'Under Audit' },
  { value: 'Rejected', label: 'Rejected' },
];

const DEPARTMENT_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All Departments' },
  { value: 'Kitchen & F&B', label: 'Kitchen & F&B' },
  { value: 'Engineering', label: 'Engineering & POMEC' },
  { value: 'Housekeeping', label: 'Housekeeping' },
  { value: 'Front Desk', label: 'Front Desk' },
  { value: 'Administration', label: 'Administration & GM' },
];

const DATE_RANGE_OPTIONS = [
  { value: 'ALL', label: 'All Dates' },
  { value: 'TODAY', label: 'Today (18 Sep)' },
  { value: 'YESTERDAY', label: 'Yesterday (17 Sep)' },
  { value: 'THIS_WEEK', label: 'This Week' },
  { value: 'THIS_MONTH', label: 'This Month (Sep 2026)' },
];

const FORM_CATEGORY_OPTIONS = [
  { value: 'Food & Beverage', label: 'Food & Beverage (F&B)' },
  { value: 'Maintenance & POMEC', label: 'Maintenance & POMEC' },
  { value: 'Housekeeping Supplies', label: 'Housekeeping & Linen' },
  { value: 'Energy & Utilities', label: 'Energy & Utilities' },
  { value: 'Front Office & Admin', label: 'Front Office & Admin' },
  { value: 'Staff Welfare & Kitchen', label: 'Staff Welfare & Ration' },
  { value: 'Software & OTA', label: 'Software, Tech & OTA' },
];

const FORM_SUBCATEGORY_MAP = {
  'Food & Beverage': [
    { value: 'Dairy & Vegetables', label: 'Dairy & Vegetables' },
    { value: 'Poultry & Fresh Meats', label: 'Poultry & Fresh Meats' },
    { value: 'Bakery & Confectionery', label: 'Bakery & Confectionery' },
    { value: 'Beverage Syrups & Bar Stock', label: 'Beverage Syrups & Bar Stock' },
    { value: 'Chef Knives & Utensils', label: 'Chef Knives & Smallwares' },
  ],
  'Maintenance & POMEC': [
    { value: 'Diesel & Fuel', label: 'Diesel & DG Fuel' },
    { value: 'HVAC Air Conditioning', label: 'HVAC Air Conditioning' },
    { value: 'Electrical Hardware', label: 'Electrical Hardware & Lights' },
    { value: 'Plumbing & Valves', label: 'Plumbing & Brass Valves' },
    { value: 'Elevator AMC Inspection', label: 'Elevator AMC & Service' },
  ],
  'Housekeeping Supplies': [
    { value: 'Guest Amenities & Linen', label: 'Guest Amenities & Linen' },
    { value: 'Linen Dry Cleaning', label: 'Linen Commercial Laundering' },
    { value: 'Bedsheet Replenishment', label: 'Bedsheet & Towel Replacement' },
    { value: 'Cleaning Chemicals', label: 'Cleaning Chemicals & Detergents' },
  ],
  'Energy & Utilities': [
    { value: 'Commercial LPG Cylinder', label: 'Commercial LPG Cylinder (19kg)' },
    { value: 'Commercial Water Tanker', label: 'Commercial Water Tanker' },
    { value: 'Electricity Bill Partial Advance', label: 'Commercial Electricity Bill' },
  ],
  'Front Office & Admin': [
    { value: 'Keycards & Printing', label: 'Keycards & Thermal Paper Rolls' },
    { value: 'Broadband Leased Line', label: 'Broadband Leased Line Internet' },
    { value: 'Courier & Speed Post', label: 'Courier & Speed Post' },
    { value: 'Stationery & Registers', label: 'Stationery & Guest Registers' },
  ],
  'Staff Welfare & Kitchen': [
    { value: 'Staff Canteen Ration', label: 'Staff Canteen Ration' },
    { value: 'Medical & First Aid Kit', label: 'Medical & First Aid Restock' },
    { value: 'Staff Uniforms', label: 'Staff Uniforms & Badges' },
  ],
  'Software & OTA': [
    { value: 'Channel Manager Subscription', label: 'Channel Manager Subscription' },
    { value: 'PMS Software License', label: 'PMS Cloud Software License' },
    { value: 'OTA Commission Outflow', label: 'OTA Commission Payout' },
  ],
};

const FORM_GST_OPTIONS = [
  { value: '0%', label: '0% (Exempt / Fuel / Ration)' },
  { value: '5%', label: '5% (LPG, Essential Food)' },
  { value: '12%', label: '12% (Medicines, Linen)' },
  { value: '18%', label: '18% (Standard Services & Repairs)' },
  { value: '28%', label: '28% (Luxury Goods & Equipment)' },
];

const FORM_PAYMENT_MODE_OPTIONS = [
  { value: 'Petty Cash', label: 'Petty Cash Drawer' },
  { value: 'UPI / QR', label: 'UPI / Dynamic QR' },
  { value: 'Bank Transfer (NEFT)', label: 'Bank Transfer (NEFT/RTGS)' },
  { value: 'Corporate Credit Card', label: 'Corporate Credit Card' },
  { value: 'Cheque', label: 'Company Cheque' },
];

const FORM_DEPARTMENT_OPTIONS = [
  { value: 'Kitchen & F&B', label: 'Kitchen & F&B' },
  { value: 'Engineering', label: 'Engineering & Maintenance' },
  { value: 'Housekeeping', label: 'Housekeeping' },
  { value: 'Front Desk', label: 'Front Desk Station' },
  { value: 'Administration', label: 'Administration & GM' },
];

const FORM_STAFF_OPTIONS = [
  { value: 'Rahul Sharma', label: 'Rahul Sharma (Front Desk Executive)' },
  { value: 'Sunil Verma', label: 'Sunil Verma (Chief Maintenance Engineer)' },
  { value: 'Chef Sanjeev Roy', label: 'Chef Sanjeev Roy (Executive Chef)' },
  { value: 'Pooja Rathore', label: 'Pooja Rathore (Housekeeping Supervisor)' },
  { value: 'Rohan Gupta', label: 'Rohan Gupta (Accounts Officer)' },
  { value: 'Anil Verma (GM)', label: 'Anil Verma (General Manager)' },
];

const FORM_APPROVAL_OPTIONS = [
  { value: 'Approved & Paid', label: 'Direct Disbursed (Pre-approved under budget)' },
  { value: 'Pending Approval', label: 'Requires GM Authorization' },
  { value: 'Under Audit', label: 'Requires Audit Review' },
];

/**
 * Enterprise-Grade Expenses & Outflow Management Module
 * Mapped to route /expenses
 */
export default function ExpensesModule() {
  const { hotelInfo } = useHotelContext();

  /* -------------------------------------------------------------------------
   * TOP-LEVEL NAVIGATION & MODAL STATE
   * ------------------------------------------------------------------------- */
  const [currentView, setCurrentView] = useState('LEDGER'); // 'LEDGER' | 'CATEGORIES' | 'BULK_UPLOAD'
  const [activeModal, setActiveModal] = useState(null); // 'ADD_EXPENSE' | 'VIEW_EXPENSE' | null
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Core Data Collections
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [bulkRows, setBulkRows] = useState(SAMPLE_BULK_ROWS);

  // Ledger Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterPaymentMode, setFilterPaymentMode] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterDepartment, setFilterDepartment] = useState('ALL');
  const [filterDateRange, setFilterDateRange] = useState('ALL');

  // Table Spatial Navigation & Selection States
  const [highlightedRowIdx, setHighlightedRowIdx] = useState(0);
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  /* -------------------------------------------------------------------------
   * FORM STATE FOR "ADD EXPENSE" MODAL
   * ------------------------------------------------------------------------- */
  const [addForm, setAddForm] = useState({
    voucherNo: `EXP-2026-09${expenses.length + 22}`,
    date: '18 Sep 2026',
    time: '12:00 PM',
    category: 'Food & Beverage',
    subCategory: 'Dairy & Vegetables',
    payee: '',
    payeePhone: '',
    payeeGstin: '',
    billNo: '',
    description: '',
    baseAmount: '',
    gstRate: '5%',
    paymentMode: 'Petty Cash',
    paidBy: 'Rahul Sharma',
    department: 'Kitchen & F&B',
    status: 'Approved & Paid',
    autoPrint: false,
  });

  // Calculate taxes on addForm changes
  const computedGstAmount = useMemo(() => {
    const base = parseFloat(addForm.baseAmount) || 0;
    const rate = parseInt(addForm.gstRate.replace('%', ''), 10) || 0;
    return (base * rate) / 100;
  }, [addForm.baseAmount, addForm.gstRate]);

  const computedTotalAmount = useMemo(() => {
    const base = parseFloat(addForm.baseAmount) || 0;
    return base + computedGstAmount;
  }, [addForm.baseAmount, computedGstAmount]);

  /* -------------------------------------------------------------------------
   * FORM STATE FOR CATEGORIES VIEW (QUICK ADD / EDIT CATEGORY)
   * ------------------------------------------------------------------------- */
  const [newCategoryForm, setNewCategoryForm] = useState({
    name: '',
    code: 'GL-5900',
    department: 'Kitchen & F&B',
    lead: 'Chef Sanjeev Roy',
    monthlyBudget: '',
    approvalThreshold: 3000,
    taxEligible: true,
  });

  /* -------------------------------------------------------------------------
   * COMPUTED METRICS & KPIS
   * ------------------------------------------------------------------------- */
  const stats = useMemo(() => {
    const totalOutflow = expenses.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const pettyCashDisbursed = expenses
      .filter((e) => e.paymentMode === 'Petty Cash')
      .reduce((acc, curr) => acc + curr.totalAmount, 0);
    const pettyCashBalance = Math.max(0, 25000 - pettyCashDisbursed);
    const pendingVouchers = expenses.filter((e) => e.status === 'Pending Approval');
    const pendingAmount = pendingVouchers.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const totalGstItc = expenses.reduce((acc, curr) => acc + curr.gstAmount, 0);

    return {
      totalOutflow,
      pettyCashBalance,
      pendingCount: pendingVouchers.length,
      pendingAmount,
      totalGstItc,
      count: expenses.length,
    };
  }, [expenses]);

  /* -------------------------------------------------------------------------
   * FILTERED & PAGINATED LEDGER ROWS
   * ------------------------------------------------------------------------- */
  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      // Search matching
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.voucherNo.toLowerCase().includes(q) ||
          item.payee.toLowerCase().includes(q) ||
          item.billNo.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Category filter
      if (filterCategory !== 'ALL' && item.category !== filterCategory) {
        return false;
      }

      // Payment Mode filter
      if (filterPaymentMode !== 'ALL' && item.paymentMode !== filterPaymentMode) {
        return false;
      }

      // Status filter
      if (filterStatus !== 'ALL' && item.status !== filterStatus) {
        return false;
      }

      // Department filter
      if (filterDepartment !== 'ALL' && item.department !== filterDepartment) {
        return false;
      }

      // Date range filter
      if (filterDateRange === 'TODAY' && !item.date.includes('18 Sep')) return false;
      if (filterDateRange === 'YESTERDAY' && !item.date.includes('17 Sep')) return false;

      return true;
    });
  }, [
    expenses,
    searchQuery,
    filterCategory,
    filterPaymentMode,
    filterStatus,
    filterDepartment,
    filterDateRange,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredExpenses.length / itemsPerPage));
  const paginatedExpenses = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredExpenses.slice(start, start + itemsPerPage);
  }, [filteredExpenses, currentPage, itemsPerPage]);

  // Keep highlighted index safe
  useEffect(() => {
    if (highlightedRowIdx >= paginatedExpenses.length && paginatedExpenses.length > 0) {
      setHighlightedRowIdx(paginatedExpenses.length - 1);
    }
  }, [paginatedExpenses.length, highlightedRowIdx]);

  /* -------------------------------------------------------------------------
   * CSV EXPORT SERVICE
   * ------------------------------------------------------------------------- */
  const handleExportCSV = () => {
    const headers = [
      'Voucher No',
      'Date',
      'Time',
      'Category',
      'SubCategory',
      'Payee / Vendor',
      'Phone',
      'GSTIN',
      'Bill No',
      'Description',
      'Base Amount (INR)',
      'GST Rate',
      'GST Amount (INR)',
      'Total Amount (INR)',
      'Payment Mode',
      'Paid By',
      'Department',
      'Status',
    ];

    const rows = filteredExpenses.map((e) => [
      `"${e.voucherNo}"`,
      `"${e.date}"`,
      `"${e.time}"`,
      `"${e.category}"`,
      `"${e.subCategory}"`,
      `"${e.payee.replace(/"/g, '""')}"`,
      `"${e.payeePhone}"`,
      `"${e.payeeGstin}"`,
      `"${e.billNo}"`,
      `"${e.description.replace(/"/g, '""')}"`,
      e.baseAmount,
      `"${e.gstRate}"`,
      e.gstAmount,
      e.totalAmount,
      `"${e.paymentMode}"`,
      `"${e.paidBy}"`,
      `"${e.department}"`,
      `"${e.status}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `hotel_expenses_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Operating expenses ledger exported to CSV successfully!');
  };

  /* -------------------------------------------------------------------------
   * BULK TEMPLATE DOWNLOAD
   * ------------------------------------------------------------------------- */
  const handleDownloadTemplate = () => {
    const templateContent =
      'Date,Payee_Vendor,Phone,GSTIN,Bill_No,Category,SubCategory,Department,Base_Amount,GST_Rate,Payment_Mode,Paid_By,Description\n' +
      '18 Sep 2026,Chhindwara Stationery Hub,+91 98261 00112,23CSH1234D1ZP,INV-9901,Front Office & Admin,Keycards & Printing,Front Desk,1200,18%,Petty Cash,Rahul Sharma,Printed guest feedback register books\n' +
      '18 Sep 2026,Kisan Dairy Supplies,+91 94251 88990,,KDS-441,Food & Beverage,Dairy & Vegetables,Kitchen & F&B,2400,5%,Petty Cash,Chef Sanjeev Roy,Fresh paneer and curd crates\n';

    const encodedUri = encodeURI('data:text/csv;charset=utf-8,' + templateContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'expenses_bulk_import_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Sample CSV template downloaded!');
  };

  /* -------------------------------------------------------------------------
   * ISOLATED IFRAME PRINT SERVICE: EXPENSE VOUCHER
   * ------------------------------------------------------------------------- */
  const printExpenseVoucher = (voucherData) => {
    if (!voucherData) return;

    const existingFrame = document.getElementById('moliaan-print-frame');
    if (existingFrame) existingFrame.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'moliaan-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Expense Voucher - ${voucherData.voucherNo}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 15mm;
            }
            * {
              box-sizing: border-box;
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            body {
              margin: 0;
              padding: 0;
              color: #0f172a;
              background: #ffffff;
              font-size: 12px;
              line-height: 1.5;
            }
            .voucher-box {
              width: 100%;
              max-width: 800px;
              margin: 0 auto;
              border: 2px solid #0f172a;
              padding: 24px;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #0f172a;
              padding-bottom: 14px;
              margin-bottom: 18px;
            }
            .hotel-title {
              font-size: 22px;
              font-weight: 800;
              color: #1e3a8a;
              margin: 0 0 4px 0;
              text-transform: uppercase;
              letter-spacing: -0.5px;
            }
            .hotel-meta {
              font-size: 11px;
              color: #475569;
              margin: 2px 0;
            }
            .voucher-heading {
              text-align: center;
              font-size: 15px;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              color: #0f172a;
              background: #f1f5f9;
              padding: 6px 0;
              margin-bottom: 16px;
              border: 1px solid #cbd5e1;
            }
            .details-grid {
              display: flex;
              justify-content: space-between;
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 6px;
              padding: 12px 16px;
              margin-bottom: 18px;
            }
            .col {
              flex: 1;
            }
            .col-title {
              font-size: 10px;
              font-weight: 700;
              color: #64748b;
              text-transform: uppercase;
              margin-bottom: 4px;
            }
            .col-text {
              font-size: 12px;
              margin: 2px 0;
              color: #1e293b;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            th {
              background: #f1f5f9;
              color: #1e293b;
              font-size: 11px;
              text-transform: uppercase;
              padding: 8px 10px;
              border: 1px solid #cbd5e1;
            }
            td {
              padding: 8px 10px;
              border: 1px solid #e2e8f0;
              font-size: 12px;
            }
            .totals-container {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 30px;
            }
            .words-box {
              flex: 1;
              padding-right: 25px;
            }
            .totals-table {
              width: 300px;
              border-collapse: collapse;
            }
            .totals-table td {
              border: none;
              padding: 4px 6px;
            }
            .grand-total {
              border-top: 2px solid #0f172a !important;
              border-bottom: 2px solid #0f172a !important;
              font-size: 14px;
              font-weight: 800;
              color: #991b1b;
              padding: 8px 6px !important;
            }
            .signatures-grid {
              display: flex;
              justify-content: space-between;
              margin-top: 50px;
              padding-top: 10px;
            }
            .sig-box {
              width: 22%;
              text-align: center;
              border-top: 1px solid #0f172a;
              padding-top: 6px;
              font-size: 11px;
              font-weight: 700;
              color: #334155;
            }
            .footer-meta {
              margin-top: 30px;
              border-top: 1px solid #e2e8f0;
              padding-top: 8px;
              font-size: 10px;
              color: #94a3b8;
              display: flex;
              justify-content: space-between;
            }
          </style>
        </head>
        <body>
          <div class="voucher-box">
            <div class="header">
              <div>
                <h1 class="hotel-title">${hotelInfo?.name ? hotelInfo.name.toUpperCase() : 'ABC GRAND HOTEL'}</h1>
                <p class="hotel-meta">${hotelInfo?.address || 'Civil Lines, Station Road'}, ${hotelInfo?.city || 'Chhindwara, MP - 480001'}</p>
                <p class="hotel-meta">GSTIN: 23AAAAA0000A1Z5 | Phone: +91 7162 245000</p>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 14px; font-weight: 800; color: #991b1b;">VOUCHER #${voucherData.voucherNo}</div>
                <p class="hotel-meta">Date: ${voucherData.date} • ${voucherData.time}</p>
                <p class="hotel-meta">Payment Mode: <strong>${voucherData.paymentMode}</strong></p>
                <p class="hotel-meta">Status: <strong style="color: #047857;">${voucherData.status.toUpperCase()}</strong></p>
              </div>
            </div>

            <div class="voucher-heading">Payment & Expense Disbursement Voucher</div>

            <div class="details-grid">
              <div class="col">
                <div class="col-title">Disbursed / Paid To (Vendor)</div>
                <p class="col-text" style="font-weight: 700; font-size: 13px;">${voucherData.payee}</p>
                <p class="col-text">Phone: ${voucherData.payeePhone || 'N/A'}</p>
                <p class="col-text">GSTIN: ${voucherData.payeeGstin || 'Unregistered / Exempt'}</p>
                <p class="col-text">Vendor Bill / Ref: <strong>${voucherData.billNo || 'Cash Memo'}</strong></p>
              </div>
              <div class="col" style="padding-left: 20px;">
                <div class="col-title">Department & Cost Allocation</div>
                <p class="col-text">Cost Center / Dept: <strong>${voucherData.department}</strong></p>
                <p class="col-text">Primary Head: <strong>${voucherData.category}</strong></p>
                <p class="col-text">Sub-classification: ${voucherData.subCategory}</p>
                <p class="col-text">Paid By / Handled By: ${voucherData.paidBy}</p>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th style="width: 30px;">#</th>
                  <th>Particulars / Description of Expense</th>
                  <th style="width: 140px;">Account Head</th>
                  <th class="text-right" style="width: 100px; text-align: right;">Tax Rate</th>
                  <th class="text-right" style="width: 110px; text-align: right;">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="text-align: center;">1</td>
                  <td>
                    <strong>${voucherData.description}</strong>
                    <div style="font-size: 10px; color: #64748b; margin-top: 2px;">
                      Vendor Bill Ref: ${voucherData.billNo} | Payee Contact: ${voucherData.payeePhone}
                    </div>
                  </td>
                  <td>${voucherData.category}</td>
                  <td style="text-align: right;">${voucherData.gstRate} (₹ ${voucherData.gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })})</td>
                  <td style="text-align: right; font-weight: 600;">₹ ${voucherData.baseAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              </tbody>
            </table>

            <div class="totals-container">
              <div class="words-box">
                <div class="col-title">Accounting Note & Ledger Remarks</div>
                <p style="font-size: 11px; color: #475569; margin: 4px 0 10px 0;">
                  Expense cleared against verified invoice memo. Authorized for posting under ${voucherData.category} operational account ledger.
                </p>
                <div style="background: #f1f5f9; padding: 8px 12px; border-radius: 4px; border: 1px dashed #94a3b8; font-size: 11px;">
                  <strong>Payment Channel:</strong> ${voucherData.paymentMode} | <strong>Approval:</strong> ${voucherData.approvalBy}
                </div>
              </div>
              <div>
                <table class="totals-table">
                  <tr>
                    <td>Base Amount:</td>
                    <td style="text-align: right;">₹ ${voucherData.baseAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr>
                    <td>Applicable GST (${voucherData.gstRate}):</td>
                    <td style="text-align: right;">₹ ${voucherData.gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                  <tr class="grand-total">
                    <td>Total Outflow:</td>
                    <td style="text-align: right;">₹ ${voucherData.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  </tr>
                </table>
              </div>
            </div>

            <div class="signatures-grid">
              <div class="sig-box">
                Prepared By<br/>
                <span style="font-size: 10px; font-weight: normal; color: #64748b;">(${voucherData.paidBy})</span>
              </div>
              <div class="sig-box">
                Verified By<br/>
                <span style="font-size: 10px; font-weight: normal; color: #64748b;">(Accounts Officer)</span>
              </div>
              <div class="sig-box">
                Approved By<br/>
                <span style="font-size: 10px; font-weight: normal; color: #64748b;">(${voucherData.approvalBy})</span>
              </div>
              <div class="sig-box">
                Receiver's Signature<br/>
                <span style="font-size: 10px; font-weight: normal; color: #64748b;">(Vendor / Staff)</span>
              </div>
            </div>

            <div class="footer-meta">
              <span>Moliaan Hotel ERP • Financial Outflow Control</span>
              <span>Printed on ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} • Terminal Station #1</span>
            </div>
          </div>
        </body>
      </html>
    `);
    doc.close();

    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
    }, 250);
  };

  /* -------------------------------------------------------------------------
   * ISOLATED IFRAME PRINT SERVICE: LEDGER SUMMARY REPORT
   * ------------------------------------------------------------------------- */
  const printLedgerSummary = () => {
    const existingFrame = document.getElementById('moliaan-print-frame');
    if (existingFrame) existingFrame.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'moliaan-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Operating Expenses Ledger Report</title>
          <style>
            @page { size: A4 portrait; margin: 15mm; }
            * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 20px; font-size: 11px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 15px; }
            .hotel-title { font-size: 18px; font-weight: 800; margin: 0 0 4px 0; color: #1e3a8a; }
            .hotel-meta { font-size: 10px; color: #475569; margin: 2px 0; }
            .metrics { display: flex; gap: 10px; margin-bottom: 15px; }
            .metric-card { flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; text-align: center; }
            .metric-title { font-size: 9px; text-transform: uppercase; font-weight: 700; color: #64748b; margin-bottom: 3px; }
            .metric-value { font-size: 16px; font-weight: 800; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th { background: #f8fafc; border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; font-size: 10px; text-transform: uppercase; color: #475569; }
            td { padding: 6px 8px; border: 1px solid #e2e8f0; font-size: 10px; }
            .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-size: 10px; color: #64748b; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="hotel-title">${hotelInfo?.name ? hotelInfo.name.toUpperCase() : 'ABC GRAND HOTEL'}</h1>
              <p class="hotel-meta">${hotelInfo?.address || 'Civil Lines, Station Road'}, ${hotelInfo?.city || 'Chhindwara, MP - 480001'}</p>
              <p class="hotel-meta">Hotel Operating Expenses & Outflow Audit Ledger</p>
            </div>
            <div style="text-align: right;">
              <p style="font-weight: 800; font-size: 13px; margin: 0 0 2px 0;">REPORT #EXP-AUDIT-2026</p>
              <p class="hotel-meta">Date: ${new Date().toLocaleDateString('en-GB')}</p>
              <p class="hotel-meta">Records: ${filteredExpenses.length} Vouchers</p>
            </div>
          </div>
          <div class="metrics">
            <div class="metric-card" style="background: #fff1f2; border-color: #fecdd3;">
              <div class="metric-title" style="color: #be123c;">Total Outflow</div>
              <div class="metric-value" style="color: #9f1239;">₹ ${stats.totalOutflow.toLocaleString('en-IN')}</div>
            </div>
            <div class="metric-card" style="background: #f0fdf4; border-color: #bbf7d0;">
              <div class="metric-title" style="color: #15803d;">Petty Cash Balance</div>
              <div class="metric-value" style="color: #14532d;">₹ ${stats.pettyCashBalance.toLocaleString('en-IN')}</div>
            </div>
            <div class="metric-card" style="background: #fffbeb; border-color: #fde68a;">
              <div class="metric-title" style="color: #b45309;">Pending Approvals</div>
              <div class="metric-value" style="color: #92400e;">${stats.pendingCount} (₹ ${stats.pendingAmount.toLocaleString('en-IN')})</div>
            </div>
            <div class="metric-card" style="background: #eff6ff; border-color: #bfdbfe;">
              <div class="metric-title" style="color: #1d4ed8;">Eligible GST ITC</div>
              <div class="metric-value" style="color: #1e3a8a;">₹ ${stats.totalGstItc.toLocaleString('en-IN')}</div>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Voucher #</th>
                <th>Date</th>
                <th>Category</th>
                <th>Payee / Vendor</th>
                <th>Bill #</th>
                <th>Mode</th>
                <th>Tax %</th>
                <th style="text-align: right;">Total (₹)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredExpenses.map((e) => `
                <tr>
                  <td><strong>${e.voucherNo}</strong></td>
                  <td>${e.date}</td>
                  <td>${e.category}</td>
                  <td>${e.payee}</td>
                  <td>${e.billNo}</td>
                  <td>${e.paymentMode}</td>
                  <td>${e.gstRate}</td>
                  <td style="text-align: right; font-weight: 700;">₹ ${e.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td>${e.status}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="footer">
            <span>Audit report certified for hotel operational accounts • Station #1</span>
            <span>Audited & Signed by: ________________________ (General Manager)</span>
          </div>
        </body>
      </html>
    `);
    doc.close();
    iframe.contentWindow.focus();
    setTimeout(() => {
      iframe.contentWindow.print();
    }, 250);
  };

  /* -------------------------------------------------------------------------
   * ACTION HANDLERS
   * ------------------------------------------------------------------------- */
  const handleOpenAddExpense = () => {
    setAddForm({
      voucherNo: `EXP-2026-09${expenses.length + 22}`,
      date: '18 Sep 2026',
      time: '12:00 PM',
      category: 'Food & Beverage',
      subCategory: 'Dairy & Vegetables',
      payee: '',
      payeePhone: '',
      payeeGstin: '',
      billNo: '',
      description: '',
      baseAmount: '',
      gstRate: '5%',
      paymentMode: 'Petty Cash',
      paidBy: 'Rahul Sharma',
      department: 'Kitchen & F&B',
      status: 'Approved & Paid',
      autoPrint: false,
    });
    setActiveModal('ADD_EXPENSE');
  };

  const handleOpenViewExpense = (expense) => {
    setSelectedExpense(expense);
    setActiveModal('VIEW_EXPENSE');
  };

  const handleSaveAddExpense = () => {
    if (!addForm.payee.trim()) {
      showToast('Please enter the Payee / Vendor name');
      return;
    }
    const base = parseFloat(addForm.baseAmount);
    if (!base || base <= 0) {
      showToast('Please enter a valid expense base amount');
      return;
    }

    const rate = parseInt(addForm.gstRate.replace('%', ''), 10) || 0;
    const gstAmt = (base * rate) / 100;
    const totAmt = base + gstAmt;

    const newExpense = {
      id: Date.now(),
      voucherNo: addForm.voucherNo || `EXP-2026-09${expenses.length + 22}`,
      date: addForm.date || '18 Sep 2026',
      time: addForm.time || '12:00 PM',
      category: addForm.category,
      subCategory: addForm.subCategory,
      payee: addForm.payee.trim(),
      payeePhone: addForm.payeePhone.trim() || 'N/A',
      payeeGstin: addForm.payeeGstin.trim().toUpperCase(),
      billNo: addForm.billNo.trim() || 'CASH-MEMO',
      description: addForm.description.trim() || `${addForm.category} operational expense`,
      baseAmount: base,
      gstRate: addForm.gstRate,
      gstAmount: gstAmt,
      totalAmount: totAmt,
      paymentMode: addForm.paymentMode,
      paidBy: addForm.paidBy,
      department: addForm.department,
      status: addForm.status,
      approvalBy: addForm.status === 'Approved & Paid' ? 'General Manager' : 'Pending Review',
      approvalDate: addForm.status === 'Approved & Paid' ? '18 Sep 2026 12:05 PM' : '-',
      receiptAttached: true,
    };

    setExpenses((prev) => [newExpense, ...prev]);
    setActiveModal(null);
    showToast(`Expense voucher #${newExpense.voucherNo} recorded successfully!`);

    if (addForm.autoPrint) {
      printExpenseVoucher(newExpense);
    }
  };

  const handleApproveExpense = (id) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              status: 'Approved & Paid',
              approvalBy: 'General Manager',
              approvalDate: '18 Sep 2026 12:15 PM',
            }
          : e
      )
    );
    if (selectedExpense && selectedExpense.id === id) {
      setSelectedExpense((prev) => ({
        ...prev,
        status: 'Approved & Paid',
        approvalBy: 'General Manager',
        approvalDate: '18 Sep 2026 12:15 PM',
      }));
    }
    showToast('Expense voucher approved and cleared for payment!');
  };

  const handleRejectExpense = (id) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              status: 'Rejected',
              approvalBy: 'Rejected by GM',
              approvalDate: '18 Sep 2026 12:15 PM',
            }
          : e
      )
    );
    if (selectedExpense && selectedExpense.id === id) {
      setSelectedExpense((prev) => ({
        ...prev,
        status: 'Rejected',
        approvalBy: 'Rejected by GM',
        approvalDate: '18 Sep 2026 12:15 PM',
      }));
    }
    showToast('Expense voucher rejected.');
  };

  const handleToggleRowSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.length === paginatedExpenses.length && paginatedExpenses.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedExpenses.map((e) => e.id));
    }
  };

  const handleBatchApprove = () => {
    if (selectedIds.length === 0) return;
    setExpenses((prev) =>
      prev.map((e) =>
        selectedIds.includes(e.id)
          ? {
              ...e,
              status: 'Approved & Paid',
              approvalBy: 'General Manager',
              approvalDate: '18 Sep 2026 12:15 PM',
            }
          : e
      )
    );
    showToast(`${selectedIds.length} vouchers approved successfully!`);
    setSelectedIds([]);
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) return;
    setExpenses((prev) => prev.filter((e) => !selectedIds.includes(e.id)));
    showToast(`${selectedIds.length} vouchers removed.`);
    setSelectedIds([]);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!newCategoryForm.name.trim()) {
      showToast('Please enter category name');
      return;
    }
    const budget = parseFloat(newCategoryForm.monthlyBudget) || 30000;
    const newCat = {
      id: `CAT-${categories.length + 1}`,
      name: newCategoryForm.name.trim(),
      code: newCategoryForm.code || `GL-${5900 + categories.length * 10}`,
      department: newCategoryForm.department,
      lead: newCategoryForm.lead,
      monthlyBudget: budget,
      actualSpend: 0,
      approvalThreshold: newCategoryForm.approvalThreshold || 3000,
      taxEligible: newCategoryForm.taxEligible,
      status: 'Active',
      icon: 'Tags',
    };
    setCategories((prev) => [...prev, newCat]);
    setNewCategoryForm({
      name: '',
      code: `GL-${5900 + (categories.length + 1) * 10}`,
      department: 'Kitchen & F&B',
      lead: 'Chef Sanjeev Roy',
      monthlyBudget: '',
      approvalThreshold: 3000,
      taxEligible: true,
    });
    showToast(`New category '${newCat.name}' created with ₹ ${budget.toLocaleString('en-IN')} budget cap!`);
  };

  const handleImportBulkRows = () => {
    if (bulkRows.length === 0) {
      showToast('No valid rows to import');
      return;
    }
    const convertedExpenses = bulkRows.map((r, idx) => ({
      id: Date.now() + idx,
      voucherNo: `EXP-2026-B${100 + idx}`,
      date: r.date,
      time: '11:00 AM',
      category: r.category,
      subCategory: 'Bulk Import',
      payee: r.vendor,
      payeePhone: '+91 98261 00000',
      payeeGstin: '',
      billNo: r.billNo,
      description: `Bulk uploaded operational expense for ${r.category}`,
      baseAmount: r.amount,
      gstRate: r.gstRate,
      gstAmount: (r.amount * (parseInt(r.gstRate) || 0)) / 100,
      totalAmount: r.amount + (r.amount * (parseInt(r.gstRate) || 0)) / 100,
      paymentMode: r.mode,
      paidBy: 'Rahul Sharma',
      department: 'Kitchen & F&B',
      status: 'Approved & Paid',
      approvalBy: 'General Manager',
      approvalDate: '18 Sep 2026 12:00 PM',
      receiptAttached: true,
    }));

    setExpenses((prev) => [...convertedExpenses, ...prev]);
    setCurrentView('LEDGER');
    showToast(`${convertedExpenses.length} bulk expenses successfully ingested into master ledger!`);
  };

  /* -------------------------------------------------------------------------
   * 2D SPATIAL ARROW KEYBOARD ENGINE & GLOBAL HOTKEYS
   * ------------------------------------------------------------------------- */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Hotkey F2: Add Expense
      if (e.key === 'F2') {
        e.preventDefault();
        handleOpenAddExpense();
        return;
      }

      // Hotkey Ctrl + 1: Ledger View
      if (e.ctrlKey && !e.altKey && e.key === '1') {
        e.preventDefault();
        setCurrentView('LEDGER');
        return;
      }
      // Hotkey Ctrl + 2: Categories View
      if (e.ctrlKey && !e.altKey && e.key === '2') {
        e.preventDefault();
        setCurrentView('CATEGORIES');
        return;
      }
      // Hotkey Ctrl + 3: Bulk Upload View
      if (e.ctrlKey && !e.altKey && e.key === '3') {
        e.preventDefault();
        setCurrentView('BULK_UPLOAD');
        return;
      }

      // Hotkey F9 or Ctrl + P: Print Voucher or Ledger
      if (e.key === 'F9' || (e.ctrlKey && (e.key === 'p' || e.key === 'P'))) {
        e.preventDefault();
        if (activeModal === 'VIEW_EXPENSE' && selectedExpense) {
          printExpenseVoucher(selectedExpense);
        } else {
          printLedgerSummary();
        }
        return;
      }

      // Escape key handler
      if (e.key === 'Escape') {
        if (activeModal) {
          e.preventDefault();
          setActiveModal(null);
          return;
        }
        if (currentView !== 'LEDGER') {
          e.preventDefault();
          setCurrentView('LEDGER');
          return;
        }
      }

      // Hotkey F8: Save / Submit active modal
      if (e.key === 'F8') {
        e.preventDefault();
        if (activeModal === 'ADD_EXPENSE') {
          handleSaveAddExpense();
        } else if (activeModal === 'VIEW_EXPENSE' && selectedExpense) {
          printExpenseVoucher(selectedExpense);
        }
        return;
      }

      // Spatial navigation in ledger table when no modal is open
      if (!activeModal && currentView === 'LEDGER') {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedRowIdx((prev) =>
            prev < paginatedExpenses.length - 1 ? prev + 1 : 0
          );
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedRowIdx((prev) =>
            prev > 0 ? prev - 1 : Math.max(0, paginatedExpenses.length - 1)
          );
        } else if (e.key === ' ' && paginatedExpenses[highlightedRowIdx]) {
          e.preventDefault();
          handleToggleRowSelect(paginatedExpenses[highlightedRowIdx].id);
        } else if (e.key === 'Enter' && paginatedExpenses[highlightedRowIdx]) {
          e.preventDefault();
          handleOpenViewExpense(paginatedExpenses[highlightedRowIdx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeModal,
    currentView,
    paginatedExpenses,
    highlightedRowIdx,
    selectedExpense,
    addForm,
  ]);

  /* =========================================================================
   * RENDER MAIN WORKSPACE (VIEWPORT LOCKED TO h-[calc(100vh-4rem)])
   * ========================================================================= */
  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-[#f1f5f9] p-2.5 text-slate-800">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-[99999] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ---------------------------------------------------------------------
       * 1. TOP HEADER & NAVIGATION RIBBON (Height: 46px)
       * --------------------------------------------------------------------- */}
      <div className="h-11 px-3.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2 flex items-center justify-between shrink-0">
        {/* Left: Branding & Module Name */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center shadow-xs">
            <Receipt className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 leading-none">
                Expenses & Outflow
              </h1>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 leading-none">
                Operating Ledger
              </span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
              Petty cash disbursements, vendor liabilities & GST tax audit
            </p>
          </div>
        </div>

        {/* Center: View Switcher Tabs */}
        <div className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200 text-xs font-medium">
          <button
            type="button"
            onClick={() => setCurrentView('LEDGER')}
            className={`h-7 px-3 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              currentView === 'LEDGER'
                ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
            title="Expenses Master Ledger (Alt + 1)"
          >
            <ReceiptText className="w-3.5 h-3.5 text-rose-600" />
            <span>Master Ledger</span>
            <span className="text-[10px] px-1 rounded bg-slate-100 text-slate-500 font-mono">
              Alt+1
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('CATEGORIES')}
            className={`h-7 px-3 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              currentView === 'CATEGORIES'
                ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
            title="Categories & Departmental Budgets (Alt + 2)"
          >
            <Tags className="w-3.5 h-3.5 text-blue-600" />
            <span>Categories & Budgets</span>
            <span className="text-[10px] px-1 rounded bg-slate-100 text-slate-500 font-mono">
              Alt+2
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('BULK_UPLOAD')}
            className={`h-7 px-3 rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
              currentView === 'BULK_UPLOAD'
                ? 'bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
            title="Bulk CSV / Excel Upload (Alt + 3)"
          >
            <UploadCloud className="w-3.5 h-3.5 text-purple-600" />
            <span>Bulk Upload</span>
            <span className="text-[10px] px-1 rounded bg-slate-100 text-slate-500 font-mono">
              Alt+3
            </span>
          </button>
        </div>

        {/* Right: Primary Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            title="Export Ledger to CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={printLedgerSummary}
            className="h-8 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            title="Print Ledger Report (F9)"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print Ledger (F9)</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddExpense}
            className="h-8 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            title="Record New Expense Voucher (F2)"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>+ Add Expense (F2)</span>
          </button>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
       * VIEW 1: MASTER LEDGER VIEW (DEFAULT)
       * --------------------------------------------------------------------- */}
      {currentView === 'LEDGER' && (
        <div className="flex-1 flex flex-col min-h-0 justify-between">
          {/* Top 4 KPI Metric Cards (Height: ~68px) */}
          <div className="grid grid-cols-4 gap-2.5 mb-2 shrink-0">
            {/* Card 1: Total MTD Outflow */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Total MTD Outflow
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-slate-900 font-mono">
                    ₹ {stats.totalOutflow.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </span>
                  <span className="text-[10px] font-semibold text-rose-600 flex items-center">
                    <ArrowUpRight className="w-2.5 h-2.5" /> +4.2%
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {stats.count} recorded vouchers in Sep
                </span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>

            {/* Card 2: Petty Cash Float */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Petty Cash Balance
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-emerald-700 font-mono">
                    ₹ {stats.pettyCashBalance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </span>
                  <span className="text-[10px] font-medium text-slate-400">/ ₹ 25,000 float</span>
                </div>
                <span className="text-[10px] text-emerald-600 font-medium">
                  Desk Cash Drawer Balanced
                </span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Coins className="w-4 h-4" />
              </div>
            </div>

            {/* Card 3: Pending Approvals */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Pending Approvals
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-amber-700 font-mono">
                    {stats.pendingCount} Vouchers
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">
                    (₹ {stats.pendingAmount.toLocaleString('en-IN', { maximumFractionDigits: 0 })})
                  </span>
                </div>
                <span className="text-[10px] text-amber-600 font-medium">
                  Awaiting General Manager sign-off
                </span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
            </div>

            {/* Card 4: Input Tax Credit (ITC) */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  GST Input Credit (ITC)
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-base font-extrabold text-blue-700 font-mono">
                    ₹ {stats.totalGstItc.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </span>
                  <span className="text-[10px] font-bold text-blue-600">100% Tax Bills</span>
                </div>
                <span className="text-[10px] text-slate-400">
                  Ready for GSTR-3B tax offset
                </span>
              </div>
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Compact Filter Ribbon with MoliaanSelect (Height: ~44px) */}
          <div className="p-2 bg-white rounded-xl border border-slate-200/90 shadow-2xs mb-2 flex items-center gap-2 text-xs shrink-0">
            {/* Search Box */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search voucher, vendor, bill #, description... (F5)"
                className="w-full h-8 pl-8 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500 focus:bg-white transition-all placeholder:text-slate-400"
              />
            </div>

            {/* Category Filter */}
            <div className="w-44 shrink-0">
              <MoliaanSelect
                value={filterCategory}
                onChange={(v) => {
                  setFilterCategory(v);
                  setCurrentPage(1);
                }}
                options={CATEGORY_FILTER_OPTIONS}
                placeholder="Category"
                size="sm"
              />
            </div>

            {/* Payment Mode Filter */}
            <div className="w-40 shrink-0">
              <MoliaanSelect
                value={filterPaymentMode}
                onChange={(v) => {
                  setFilterPaymentMode(v);
                  setCurrentPage(1);
                }}
                options={PAYMENT_MODE_FILTER_OPTIONS}
                placeholder="Payment Mode"
                size="sm"
              />
            </div>

            {/* Status Filter */}
            <div className="w-36 shrink-0">
              <MoliaanSelect
                value={filterStatus}
                onChange={(v) => {
                  setFilterStatus(v);
                  setCurrentPage(1);
                }}
                options={STATUS_FILTER_OPTIONS}
                placeholder="Status"
                size="sm"
              />
            </div>

            {/* Department Filter */}
            <div className="w-36 shrink-0">
              <MoliaanSelect
                value={filterDepartment}
                onChange={(v) => {
                  setFilterDepartment(v);
                  setCurrentPage(1);
                }}
                options={DEPARTMENT_FILTER_OPTIONS}
                placeholder="Department"
                size="sm"
              />
            </div>

            {/* Date Range Filter */}
            <div className="w-32 shrink-0">
              <MoliaanSelect
                value={filterDateRange}
                onChange={(v) => {
                  setFilterDateRange(v);
                  setCurrentPage(1);
                }}
                options={DATE_RANGE_OPTIONS}
                placeholder="Date Range"
                size="sm"
              />
            </div>

            {/* Reset Filters */}
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterCategory('ALL');
                setFilterPaymentMode('ALL');
                setFilterStatus('ALL');
                setFilterDepartment('ALL');
                setFilterDateRange('ALL');
                setCurrentPage(1);
                showToast('Ledger filters reset to default');
              }}
              className="h-8 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg flex items-center justify-center transition-all shrink-0 cursor-pointer"
              title="Reset All Filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Master Ledger Table Container (Fills available vertical space, scrollable internally) */}
          <div className="flex-1 min-h-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col justify-between">
            <div className="overflow-y-auto overflow-x-auto flex-1 min-h-0">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50/90 sticky top-0 z-10 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase tracking-wider select-none">
                  <tr>
                    <th className="py-2.5 px-3 w-9 text-center">
                      <input
                        type="checkbox"
                        checked={
                          selectedIds.length === paginatedExpenses.length &&
                          paginatedExpenses.length > 0
                        }
                        onChange={handleToggleSelectAll}
                        className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                      />
                    </th>
                    <th className="py-2.5 px-3 w-28">Voucher #</th>
                    <th className="py-2.5 px-3 w-28">Date & Time</th>
                    <th className="py-2.5 px-3 w-40">Category / Head</th>
                    <th className="py-2.5 px-3">Payee / Vendor</th>
                    <th className="py-2.5 px-3 w-24">Bill / Memo</th>
                    <th className="py-2.5 px-3 w-32">Payment Mode</th>
                    <th className="py-2.5 px-3 w-24">Dept</th>
                    <th className="py-2.5 px-3 w-20 text-center">GST %</th>
                    <th className="py-2.5 px-3 w-28 text-right">Total Outflow</th>
                    <th className="py-2.5 px-3 w-28 text-center">Status</th>
                    <th className="py-2.5 px-3 w-24 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {paginatedExpenses.length === 0 ? (
                    <tr>
                      <td colSpan="12" className="py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Receipt className="w-8 h-8 text-slate-300" />
                          <p className="font-semibold text-slate-600">No expense vouchers found</p>
                          <p className="text-xs text-slate-400">
                            Try adjusting your filters or click "+ Add Expense (F2)" to record a voucher
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedExpenses.map((expense, idx) => {
                      const isHighlighted = idx === highlightedRowIdx;
                      const isSelected = selectedIds.includes(expense.id);

                      return (
                        <tr
                          key={expense.id}
                          onClick={() => setHighlightedRowIdx(idx)}
                          onDoubleClick={() => handleOpenViewExpense(expense)}
                          className={`transition-colors cursor-pointer text-xs ${
                            isSelected
                              ? 'bg-rose-50/70 border-l-2 border-l-rose-600'
                              : isHighlighted
                              ? 'bg-slate-100/70 border-l-2 border-l-slate-400'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          {/* Row Checkbox */}
                          <td className="py-2 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleRowSelect(expense.id)}
                              className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                            />
                          </td>

                          {/* Voucher No */}
                          <td className="py-2 px-3 font-mono font-bold text-slate-900">
                            {expense.voucherNo}
                          </td>

                          {/* Date & Time */}
                          <td className="py-2 px-3 text-[11px] whitespace-nowrap">
                            <span className="font-semibold text-slate-800 block">{expense.date}</span>
                            <span className="text-slate-400 text-[10px]">{expense.time}</span>
                          </td>

                          {/* Category & SubCategory */}
                          <td className="py-2 px-3">
                            <span className="font-semibold text-slate-800 block truncate">
                              {expense.category}
                            </span>
                            <span className="text-[10px] text-slate-500 block truncate">
                              {expense.subCategory}
                            </span>
                          </td>

                          {/* Payee / Vendor */}
                          <td className="py-2 px-3">
                            <span className="font-bold text-slate-900 block truncate">
                              {expense.payee}
                            </span>
                            <span className="text-[10px] text-slate-400 block truncate">
                              {expense.description}
                            </span>
                          </td>

                          {/* Bill No */}
                          <td className="py-2 px-3 font-mono text-[11px] text-slate-600">
                            {expense.billNo}
                          </td>

                          {/* Payment Mode */}
                          <td className="py-2 px-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                              {expense.paymentMode === 'Petty Cash' && <Coins className="w-3 h-3 text-emerald-600" />}
                              {expense.paymentMode === 'UPI / QR' && <Smartphone className="w-3 h-3 text-blue-600" />}
                              {expense.paymentMode.includes('NEFT') && <Building className="w-3 h-3 text-purple-600" />}
                              {expense.paymentMode.includes('Credit') && <CreditCard className="w-3 h-3 text-indigo-600" />}
                              {expense.paymentMode}
                            </span>
                          </td>

                          {/* Department */}
                          <td className="py-2 px-3 text-[11px] text-slate-600 truncate">
                            {expense.department}
                          </td>

                          {/* GST Rate */}
                          <td className="py-2 px-3 text-center font-mono text-[11px] text-slate-500">
                            {expense.gstRate}
                          </td>

                          {/* Total Amount */}
                          <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                            ₹ {expense.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>

                          {/* Status Badge */}
                          <td className="py-2 px-3 text-center">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                expense.status === 'Approved & Paid'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : expense.status === 'Pending Approval'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : expense.status === 'Under Audit'
                                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  expense.status === 'Approved & Paid'
                                    ? 'bg-emerald-500'
                                    : expense.status === 'Pending Approval'
                                    ? 'bg-amber-500 animate-pulse'
                                    : expense.status === 'Under Audit'
                                    ? 'bg-blue-500'
                                    : 'bg-rose-500'
                                }`}
                              />
                              {expense.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-2 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenViewExpense(expense)}
                                className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                                title="View Audit Details (Enter)"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => printExpenseVoucher(expense)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-all"
                                title="Print Voucher (F9)"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                              {expense.status === 'Pending Approval' && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveExpense(expense.id)}
                                  className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-all"
                                  title="Quick Approve"
                                >
                                  <Check className="w-3.5 h-3.5" />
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

            {/* Bottom Pagination & Keyboard Hints Ribbon (Height: 38px) */}
            <div className="h-9 px-3 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-500 shrink-0">
              {/* Batch Actions & Selected Count */}
              <div className="flex items-center gap-2">
                {selectedIds.length > 0 ? (
                  <div className="flex items-center gap-2 animate-in fade-in">
                    <span className="font-bold text-slate-800 text-[11px] px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                      {selectedIds.length} Selected
                    </span>
                    <button
                      type="button"
                      onClick={handleBatchApprove}
                      className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Check className="w-3 h-3" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={handleBatchDelete}
                      className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                ) : (
                  <span>
                    Showing <strong className="text-slate-800">{filteredExpenses.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</strong> to{' '}
                    <strong className="text-slate-800">
                      {Math.min(currentPage * itemsPerPage, filteredExpenses.length)}
                    </strong>{' '}
                    of <strong className="text-slate-800">{filteredExpenses.length}</strong> vouchers
                  </span>
                )}
              </div>

              {/* Spatial Keyboard Hints Pill */}
              <div className="hidden lg:flex items-center gap-2 text-[10px] text-slate-400 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
                <span>↑↓ Navigate</span>
                <span>•</span>
                <span>Enter View</span>
                <span>•</span>
                <span>Space Select</span>
                <span>•</span>
                <span>F2 Add</span>
                <span>•</span>
                <span>F8 Submit</span>
                <span>•</span>
                <span>F9 Print</span>
                <span>•</span>
                <span>Esc Close</span>
              </div>

              {/* Pagination Controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(1)}
                  className="p-1 rounded text-slate-500 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  title="First Page"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded text-slate-500 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Previous Page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <span className="px-2 text-[11px] font-semibold text-slate-700">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1 rounded text-slate-500 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Next Page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(totalPages)}
                  className="p-1 rounded text-slate-500 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
                  title="Last Page"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------
       * VIEW 2: CATEGORIES & DEPARTMENTAL BUDGETS (SUB-VIEW)
       * --------------------------------------------------------------------- */}
      {currentView === 'CATEGORIES' && (
        <div className="flex-1 flex flex-col min-h-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 overflow-hidden justify-between">
          {/* Sub-view Top Header */}
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 shrink-0">
            <div>
              <h2 className="text-sm font-bold text-slate-900 leading-none flex items-center gap-2">
                <Tags className="w-4 h-4 text-blue-600" />
                Departmental Budgets & Expense Categories
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Configure monthly cost center budget caps, GL accounts, and approval thresholds
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentView('LEDGER')}
              className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <ReceiptText className="w-3.5 h-3.5 text-slate-600" />
              <span>Back to Master Ledger</span>
            </button>
          </div>

          {/* Budget Overview KPI Banner */}
          <div className="grid grid-cols-4 gap-2.5 my-2.5 shrink-0">
            <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-[10px] text-slate-500 uppercase font-bold block">
                Total Allocated Budget
              </span>
              <span className="text-base font-extrabold text-slate-900 font-mono">₹ 4,25,000</span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Monthly ceiling cap</span>
            </div>
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl">
              <span className="text-[10px] text-emerald-700 uppercase font-bold block">
                Actual Spend MTD
              </span>
              <span className="text-base font-extrabold text-emerald-800 font-mono">₹ 3,23,736</span>
              <span className="text-[10px] text-emerald-600 block mt-0.5">76.1% budget utilized</span>
            </div>
            <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl">
              <span className="text-[10px] text-blue-700 uppercase font-bold block">
                Remaining Safety Buffer
              </span>
              <span className="text-base font-extrabold text-blue-900 font-mono">₹ 1,01,264</span>
              <span className="text-[10px] text-blue-600 block mt-0.5">Buffer for remaining 12 days</span>
            </div>
            <div className="p-2.5 bg-purple-50 border border-purple-200 rounded-xl">
              <span className="text-[10px] text-purple-700 uppercase font-bold block">
                Active Cost Centers
              </span>
              <span className="text-base font-extrabold text-purple-900 font-mono">{categories.length} Categories</span>
              <span className="text-[10px] text-purple-600 block mt-0.5">100% Tax mapped</span>
            </div>
          </div>

          {/* Main 2-Column Section */}
          <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 overflow-hidden">
            {/* Left 8 Cols: Category List with Progress Bars */}
            <div className="col-span-8 border border-slate-200 rounded-xl overflow-y-auto p-2.5 space-y-2 bg-slate-50/50">
              <div className="text-xs font-bold text-slate-700 px-1 mb-1 flex justify-between">
                <span>Active Expense Categories ({categories.length})</span>
                <span className="text-[10px] text-slate-500 font-normal">Spend vs Monthly Budget Cap</span>
              </div>

              {categories.map((cat) => {
                const percent = Math.min(100, Math.round((cat.actualSpend / cat.monthlyBudget) * 100));
                const isOverBudget = cat.actualSpend > cat.monthlyBudget;

                return (
                  <div
                    key={cat.id}
                    className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs hover:shadow-xs transition-all"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                          {cat.code.replace('GL-', '')}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-xs">{cat.name}</span>
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-slate-100 text-slate-600 border border-slate-200">
                              {cat.code}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            Dept: {cat.department} • Lead: {cat.lead}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="flex items-baseline gap-1 font-mono">
                          <span className="font-extrabold text-slate-900 text-xs">
                            ₹ {cat.actualSpend.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            / ₹ {cat.monthlyBudget.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span
                          className={`text-[10px] font-bold ${
                            isOverBudget
                              ? 'text-rose-600'
                              : percent > 85
                              ? 'text-amber-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {percent}% Used
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-1.5">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isOverBudget
                            ? 'bg-rose-500'
                            : percent > 85
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500">
                      <span>Approval required above: <strong>₹ {cat.approvalThreshold.toLocaleString('en-IN')}</strong></span>
                      <span className="flex items-center gap-1">
                        <CheckCheck className="w-3 h-3 text-emerald-600" />
                        {cat.taxEligible ? 'GST ITC Eligible' : 'Non-GST'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right 4 Cols: Quick Add Category Form */}
            <div className="col-span-4 border border-slate-200 rounded-xl p-3 bg-white flex flex-col justify-between overflow-y-auto">
              <form onSubmit={handleSaveCategory} className="space-y-2.5">
                <div className="border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <PlusCircle className="w-3.5 h-3.5 text-rose-600" />
                    Create New Category Head
                  </h3>
                  <p className="text-[10px] text-slate-400">Add custom cost centers to hotel chart of accounts</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    value={newCategoryForm.name}
                    onChange={(e) =>
                      setNewCategoryForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Linen Replenishment"
                    className="w-full h-8 px-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Parent Department *
                  </label>
                  <MoliaanSelect
                    value={newCategoryForm.department}
                    onChange={(v) =>
                      setNewCategoryForm((p) => ({ ...p, department: v }))
                    }
                    options={FORM_DEPARTMENT_OPTIONS}
                    size="sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      GL Account Code
                    </label>
                    <input
                      type="text"
                      value={newCategoryForm.code}
                      onChange={(e) =>
                        setNewCategoryForm((p) => ({ ...p, code: e.target.value }))
                      }
                      placeholder="GL-5900"
                      className="w-full h-8 px-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Monthly Cap (₹) *
                    </label>
                    <input
                      type="number"
                      value={newCategoryForm.monthlyBudget}
                      onChange={(e) =>
                        setNewCategoryForm((p) => ({ ...p, monthlyBudget: e.target.value }))
                      }
                      placeholder="35000"
                      className="w-full h-8 px-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-rose-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Department In-charge / Lead
                  </label>
                  <MoliaanSelect
                    value={newCategoryForm.lead}
                    onChange={(v) => setNewCategoryForm((p) => ({ ...p, lead: v }))}
                    options={FORM_STAFF_OPTIONS}
                    size="sm"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="taxEligibleCheck"
                    checked={newCategoryForm.taxEligible}
                    onChange={(e) =>
                      setNewCategoryForm((p) => ({ ...p, taxEligible: e.target.checked }))
                    }
                    className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                  />
                  <label htmlFor="taxEligibleCheck" className="text-[11px] text-slate-700 cursor-pointer">
                    Eligible for GST Input Tax Credit (ITC)
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full h-8 mt-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Save Category Head</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------------------------
       * VIEW 3: BULK UPLOAD EXPENSES WIZARD (SUB-VIEW)
       * --------------------------------------------------------------------- */}
      {currentView === 'BULK_UPLOAD' && (
        <div className="flex-1 flex flex-col min-h-0 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3 overflow-hidden justify-between">
          {/* Sub-view Top Header */}
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 shrink-0">
            <div>
              <h2 className="text-sm font-bold text-slate-900 leading-none flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-purple-600" />
                Bulk Expense Ingestion Wizard
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Import multiple expense invoices, petty cash logs, and vendor batches from CSV or Excel
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer text-slate-700 shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-purple-600" />
                <span>Download Sample CSV Template</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('LEDGER')}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ReceiptText className="w-3.5 h-3.5 text-slate-600" />
                <span>Back to Master Ledger</span>
              </button>
            </div>
          </div>

          {/* Drag & Drop Simulation Dropzone */}
          <div className="my-2 p-4 border-2 border-dashed border-purple-200 hover:border-purple-400 bg-purple-50/30 rounded-xl text-center transition-all cursor-pointer shrink-0">
            <div className="flex flex-col items-center justify-center gap-1">
              <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-1">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-800">
                Click to browse or drag & drop CSV / Excel files here
              </p>
              <p className="text-[10px] text-slate-400">
                Supported formats: .CSV, .XLSX (Max file size 5MB • Up to 500 rows per batch)
              </p>
            </div>
          </div>

          {/* Live Preview Table of Parsed Data */}
          <div className="flex-1 min-h-0 border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="h-7 px-3 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-700 shrink-0">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Live Ingestion Preview ({bulkRows.length} Valid Records Detected)
              </span>
              <span className="text-[10px] text-slate-500 font-normal">
                0 Syntax Errors • Verified against Hotel Chart of Accounts
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase">
                  <tr>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Payee / Vendor</th>
                    <th className="py-2 px-3">Category Head</th>
                    <th className="py-2 px-3">Bill Ref</th>
                    <th className="py-2 px-3 text-right">Base Amount (₹)</th>
                    <th className="py-2 px-3 text-center">Tax %</th>
                    <th className="py-2 px-3">Payment Channel</th>
                    <th className="py-2 px-3 text-center">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {bulkRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-semibold">{row.date}</td>
                      <td className="py-2 px-3 font-bold text-slate-900">{row.vendor}</td>
                      <td className="py-2 px-3">{row.category}</td>
                      <td className="py-2 px-3 font-mono text-[11px]">{row.billNo}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold">
                        ₹ {row.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2 px-3 text-center font-mono">{row.gstRate}</td>
                      <td className="py-2 px-3 font-semibold text-slate-600">{row.mode}</td>
                      <td className="py-2 px-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Check className="w-3 h-3" /> Valid
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Ingestion Trigger Strip */}
            <div className="h-10 px-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <span className="text-[11px] text-slate-500">
                Ready to commit to hotel master operating ledger
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentView('LEDGER')}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportBulkRows}
                  className="h-8 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Import {bulkRows.length} Expenses into Ledger</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 1: "ADD EXPENSE" DIALOG - PORTALED
       * ===================================================================== */}
      {activeModal === 'ADD_EXPENSE' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-xs">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      Record Operating Expense
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Disbursement voucher, vendor liabilities & GST tax breakdown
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

              {/* Form Body (Scrollable, 2-Columns) */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs">
                {/* 2-Column Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Left Column: Classification & Allocation */}
                  <div className="space-y-3">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
                      1. Voucher & Cost Allocation
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Voucher No
                        </label>
                        <input
                          type="text"
                          value={addForm.voucherNo}
                          readOnly
                          className="w-full h-9 px-3 bg-slate-100 font-mono font-bold text-slate-700 border border-slate-200 rounded-xl text-xs cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Voucher Date *
                        </label>
                        <input
                          type="text"
                          value={addForm.date}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, date: e.target.value }))
                          }
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-rose-500 font-semibold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Primary Category Head *
                      </label>
                      <MoliaanSelect
                        value={addForm.category}
                        onChange={(v) =>
                          setAddForm((prev) => ({
                            ...prev,
                            category: v,
                            subCategory: (FORM_SUBCATEGORY_MAP[v] && FORM_SUBCATEGORY_MAP[v][0]?.value) || 'General',
                          }))
                        }
                        options={FORM_CATEGORY_OPTIONS}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Sub-classification *
                      </label>
                      <MoliaanSelect
                        value={addForm.subCategory}
                        onChange={(v) =>
                          setAddForm((prev) => ({ ...prev, subCategory: v }))
                        }
                        options={FORM_SUBCATEGORY_MAP[addForm.category] || []}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Department *
                        </label>
                        <MoliaanSelect
                          value={addForm.department}
                          onChange={(v) =>
                            setAddForm((prev) => ({ ...prev, department: v }))
                          }
                          options={FORM_DEPARTMENT_OPTIONS}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Payment Mode *
                        </label>
                        <MoliaanSelect
                          value={addForm.paymentMode}
                          onChange={(v) =>
                            setAddForm((prev) => ({ ...prev, paymentMode: v }))
                          }
                          options={FORM_PAYMENT_MODE_OPTIONS}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Handled / Disbursed By *
                      </label>
                      <MoliaanSelect
                        value={addForm.paidBy}
                        onChange={(v) =>
                          setAddForm((prev) => ({ ...prev, paidBy: v }))
                        }
                        options={FORM_STAFF_OPTIONS}
                      />
                    </div>
                  </div>

                  {/* Right Column: Vendor & Financial Breakdown */}
                  <div className="space-y-3">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100">
                      2. Vendor Dossier & Invoice Amounts
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Payee / Vendor Name *
                      </label>
                      <input
                        type="text"
                        value={addForm.payee}
                        onChange={(e) =>
                          setAddForm((prev) => ({ ...prev, payee: e.target.value }))
                        }
                        placeholder="e.g. Chhindwara Mandi Supplier"
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-rose-500 font-semibold placeholder:font-normal"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Vendor Phone
                        </label>
                        <input
                          type="text"
                          value={addForm.payeePhone}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, payeePhone: e.target.value }))
                          }
                          placeholder="+91 98261 00000"
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-rose-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Vendor Bill / Memo #
                        </label>
                        <input
                          type="text"
                          value={addForm.billNo}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, billNo: e.target.value }))
                          }
                          placeholder="INV-9901"
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-rose-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Vendor GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        value={addForm.payeeGstin}
                        onChange={(e) =>
                          setAddForm((prev) => ({
                            ...prev,
                            payeeGstin: e.target.value.toUpperCase(),
                          }))
                        }
                        placeholder="23AAAAA0000A1Z5"
                        maxLength={15}
                        className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:outline-none focus:ring-1 focus:ring-rose-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Base Outflow Amount (₹) *
                        </label>
                        <input
                          type="number"
                          value={addForm.baseAmount}
                          onChange={(e) =>
                            setAddForm((prev) => ({ ...prev, baseAmount: e.target.value }))
                          }
                          placeholder="0.00"
                          className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-rose-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          GST / Tax Rate *
                        </label>
                        <MoliaanSelect
                          value={addForm.gstRate}
                          onChange={(v) => setAddForm((prev) => ({ ...prev, gstRate: v }))}
                          options={FORM_GST_OPTIONS}
                        />
                      </div>
                    </div>

                    {/* Computed Tax Summary Card */}
                    <div className="p-3 bg-rose-50/70 border border-rose-200/90 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-rose-800 font-bold block">
                          Tax: ₹ {computedGstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} ({addForm.gstRate})
                        </span>
                        <span className="text-[10px] text-rose-600">
                          ITC Input Tax Credit Available
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 uppercase font-bold block">
                          Net Disbursed Total
                        </span>
                        <span className="text-base font-extrabold text-slate-900 font-mono">
                          ₹ {computedTotalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description & Approval Route (Full Width) */}
                <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Expense Purpose / Particulars Description *
                    </label>
                    <textarea
                      rows={2}
                      value={addForm.description}
                      onChange={(e) =>
                        setAddForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Enter detailed purpose of purchase, quantities, or invoice reference particulars..."
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Approval Routing *
                    </label>
                    <MoliaanSelect
                      value={addForm.status}
                      onChange={(v) => setAddForm((prev) => ({ ...prev, status: v }))}
                      options={FORM_APPROVAL_OPTIONS}
                    />

                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="autoPrintCheck"
                        checked={addForm.autoPrint}
                        onChange={(e) =>
                          setAddForm((prev) => ({ ...prev, autoPrint: e.target.checked }))
                        }
                        className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                      />
                      <label htmlFor="autoPrintCheck" className="text-[11px] text-slate-700 cursor-pointer">
                        Print voucher automatically on save
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-500">
                  Press <strong className="text-slate-800">F8</strong> to commit • <strong className="text-slate-800">Esc</strong> to cancel
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all cursor-pointer"
                  >
                    Cancel (Esc)
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAddExpense}
                    className="h-9 px-5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Record Expense (F8)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* =====================================================================
       * MODAL 2: "VIEW EXPENSE" AUDIT DIALOG - PORTALED
       * ===================================================================== */}
      {activeModal === 'VIEW_EXPENSE' && selectedExpense &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-100"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveModal(null);
            }}
          >
            <div
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden flex flex-col justify-between animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                    <ReceiptText className="w-5 h-5 text-rose-400" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 leading-tight flex items-center gap-2">
                      Expense Voucher Audit Trail
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {selectedExpense.voucherNo}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Recorded on {selectedExpense.date} at {selectedExpense.time} • Handled by {selectedExpense.paidBy}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => printExpenseVoucher(selectedExpense)}
                    className="h-8 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    title="Print Voucher (F9)"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Voucher (F9)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-lg transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto space-y-4 text-xs">
                {/* Status & Overview Strip */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                      <Wallet className="w-5 h-5 text-rose-600" />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Cost Allocation
                      </span>
                      <span className="font-bold text-slate-900 text-xs">
                        {selectedExpense.category} • {selectedExpense.subCategory}
                      </span>
                      <span className="text-[10px] text-slate-500 block">
                        Cost Center: {selectedExpense.department}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Disbursement Total
                    </span>
                    <span className="text-lg font-extrabold text-slate-900 font-mono">
                      ₹ {selectedExpense.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold block mt-0.5 ${
                        selectedExpense.status === 'Approved & Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {selectedExpense.status}
                    </span>
                  </div>
                </div>

                {/* Vendor Dossier Card */}
                <div className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-2">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-100 flex justify-between">
                    <span>Payee / Vendor Particulars</span>
                    <span className="text-slate-400 font-mono">Bill #{selectedExpense.billNo}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Payee Entity</span>
                      <span className="font-bold text-slate-900 block">{selectedExpense.payee}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Vendor Phone</span>
                      <span className="font-mono text-slate-700 block">{selectedExpense.payeePhone}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">GSTIN Registration</span>
                      <span className="font-mono text-slate-700 block">
                        {selectedExpense.payeeGstin || 'Unregistered / Exempt'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 block">Description & Justification</span>
                    <p className="text-slate-800 font-medium mt-0.5">{selectedExpense.description}</p>
                  </div>
                </div>

                {/* Financial Ledger Table */}
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600 uppercase text-[10px]">
                      <tr>
                        <th className="py-2 px-3">Item / Service Component</th>
                        <th className="py-2 px-3 text-right">Base Disbursed (₹)</th>
                        <th className="py-2 px-3 text-center">Tax %</th>
                        <th className="py-2 px-3 text-right">GST Amount (₹)</th>
                        <th className="py-2 px-3 text-right">Net Outflow (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">
                          {selectedExpense.category} - {selectedExpense.subCategory}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono">
                          ₹ {selectedExpense.baseAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono">
                          {selectedExpense.gstRate}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono">
                          ₹ {selectedExpense.gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                          ₹ {selectedExpense.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Multi-tier Approval & Audit Trail */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider pb-1 border-b border-slate-200/80">
                    Audit Verification & Authorization Timeline
                  </div>

                  <div className="space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Stage 1: Disbursed & Recorded by {selectedExpense.paidBy}
                      </span>
                      <span className="text-slate-400 font-mono text-[10px]">
                        {selectedExpense.date} {selectedExpense.time}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                        Stage 2: Verified with Invoice Bill by Accounts Section
                      </span>
                      <span className="text-slate-400 font-mono text-[10px]">
                        {selectedExpense.billNo ? 'Memo Matched' : 'Verified'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        {selectedExpense.status === 'Approved & Paid' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                        )}
                        Stage 3: Management Authorization: {selectedExpense.approvalBy}
                      </span>
                      <span className="text-slate-400 font-mono text-[10px]">
                        {selectedExpense.approvalDate}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="h-14 px-5 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  {selectedExpense.status === 'Pending Approval' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApproveExpense(selectedExpense.id)}
                        className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                      >
                        <Check className="w-4 h-4" />
                        <span>Authorize & Clear Voucher</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectExpense(selectedExpense.id)}
                        className="h-9 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject Voucher</span>
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-semibold text-slate-700 text-xs transition-all cursor-pointer"
                >
                  ✕ Close (Esc)
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
