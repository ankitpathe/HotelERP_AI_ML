import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import MobileHeroSection from '../../Common/MobileHeroSection';
import {
  ShoppingCart,
  Truck,
  Building2,
  Calendar,
  IndianRupee,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  FilterX,
  Plus,
  Minus,
  Check,
  X,
  Printer,
  FileText,
  PhoneCall,
  Mail,
  User,
  CreditCard,
  Layers,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  SlidersHorizontal,
  ChevronDown,
  Trash2,
  Eye,
  Download,
  Share2,
  ExternalLink,
  FileSpreadsheet,
  Sparkles,
  MapPin,
  Phone,
  Landmark,
  Hash,
  Upload,
  Image,
  Camera,
  QrCode,
  RotateCcw,
  MessageSquare,
  BookOpen,
  Receipt,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowDownRight,
  Tag
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

const HOTEL_DEPARTMENTS = [
  'Kitchen & F&B',
  'Housekeeping & Laundry',
  'Front Office & Stationery',
  'Bar & Beverages',
  'Engineering & Maintenance'
];

const DEPARTMENT_BADGES = {
  'Kitchen & F&B': {
    label: 'Kitchen & F&B',
    color: 'bg-amber-50 text-amber-800 border-amber-300',
    dot: 'bg-amber-500'
  },
  'Housekeeping & Laundry': {
    label: 'Housekeeping',
    color: 'bg-purple-50 text-purple-800 border-purple-300',
    dot: 'bg-purple-500'
  },
  'Front Office & Stationery': {
    label: 'Front Office',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-500'
  },
  'Bar & Beverages': {
    label: 'Bar & Beverages',
    color: 'bg-rose-50 text-rose-800 border-rose-300',
    dot: 'bg-rose-500'
  },
  'Engineering & Maintenance': {
    label: 'Maintenance',
    color: 'bg-blue-50 text-blue-800 border-blue-300',
    dot: 'bg-blue-500'
  }
};

const RETURN_REASONS = [
  'Spoiled / Stale / Quality Issue',
  'Damaged / Broken in Transit',
  'Excess Delivery / Not Ordered',
  'Rate Difference / Discrepancy',
  'Expired / Near Expiry',
  'Short Weight / Less Quantity',
  'Other / Miscellaneous'
];

const VENDOR_TAX_TYPES = [
  'Regular GST',
  'Composition Scheme',
  'Unregistered / Exempt',
  'Overseas / Import'
];

const INDIAN_STATES = [
  'Madhya Pradesh',
  'Maharashtra',
  'Delhi',
  'Rajasthan',
  'Gujarat',
  'Karnataka',
  'Uttar Pradesh',
  'Punjab',
  'Haryana',
  'West Bengal',
  'Tamil Nadu',
  'Telangana',
  'Andhra Pradesh',
  'Kerala',
  'Goa',
  'Bihar',
  'Odisha',
  'Assam',
  'Uttarakhand',
  'Himachal Pradesh'
];

/* =========================================================================
 * INDIAN RUPEE NUMBER-TO-WORDS CONVERTER (GST Standard)
 * ========================================================================= */
const numberToIndianWords = (num) => {
  if (!num || isNaN(num)) return 'Zero Rupees Only';
  const units = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const n = Math.round(Math.abs(num));
  if (n === 0) return 'Zero Rupees Only';

  const formatSmall = (val) => {
    let str = '';
    if (val >= 100) {
      str += units[Math.floor(val / 100)] + ' Hundred ';
      val %= 100;
    }
    if (val >= 20) {
      str += tens[Math.floor(val / 10)] + ' ';
      val %= 10;
    }
    if (val > 0) {
      str += units[val] + ' ';
    }
    return str;
  };

  const crore = Math.floor(n / 10000000);
  let remainder = n % 10000000;
  const lakh = Math.floor(remainder / 100000);
  remainder %= 100000;
  const thousand = Math.floor(remainder / 1000);
  remainder %= 1000;
  const hundred = remainder;

  let res = '';
  if (crore > 0) res += formatSmall(crore) + 'Crore ';
  if (lakh > 0) res += formatSmall(lakh) + 'Lakh ';
  if (thousand > 0) res += formatSmall(thousand) + 'Thousand ';
  if (hundred > 0) res += formatSmall(hundred);

  return `${res.trim()} Rupees Only`;
};

/* =========================================================================
 * INITIAL AUTHENTIC SUPPLIERS DIRECTORY
 * ========================================================================= */
const INITIAL_SUPPLIERS = [
  {
    id: 'SUP-001',
    name: 'Fresh Mart Supply Co.',
    category: 'Vegetables & Fruits',
    contactPerson: 'Ramesh Patel',
    phone: '+91 98201 12345',
    email: 'orders@freshmart.in',
    gstin: '23AABCF1234M1Z5',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    location: 'APMC Wholesale Yard, Shop #14',
    outstandingBalance: 12400,
    creditLimit: 50000,
    paymentTerms: 'Net 15 Days',
    status: 'Active'
  },
  {
    id: 'SUP-002',
    name: 'Amul Dairy Depot',
    category: 'Dairy & Milk',
    contactPerson: 'Vikram Joshi',
    phone: '+91 98110 55443',
    email: 'depot.bhopal@amul.coop',
    gstin: '23AABCA9876P1Z2',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    location: 'Civil Lines Cold Storage Hub',
    outstandingBalance: 8650,
    creditLimit: 30000,
    paymentTerms: 'Weekly Settlement',
    status: 'Active'
  },
  {
    id: 'SUP-003',
    name: 'Royal Grain Mills',
    category: 'Grains & Flours',
    contactPerson: 'Sanjay Agarwal',
    phone: '+91 98771 88990',
    email: 'sales@royalgrains.com',
    gstin: '23AABCR5566K1Z9',
    city: 'Indore',
    state: 'Madhya Pradesh',
    location: 'Industrial Area, Sector 3',
    outstandingBalance: 18200,
    creditLimit: 100000,
    paymentTerms: 'Net 30 Days',
    status: 'Active'
  },
  {
    id: 'SUP-004',
    name: 'MDH Spices Agency',
    category: 'Spices & Seasonings',
    contactPerson: 'Karan Malhotra',
    phone: '+91 98223 77665',
    email: 'karan@mdhagency.in',
    gstin: '23AABCM3322L1Z3',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    location: 'Kirana Gali, Old City',
    outstandingBalance: 0,
    creditLimit: 40000,
    paymentTerms: 'Net 15 Days',
    status: 'Active'
  },
  {
    id: 'SUP-005',
    name: 'Premium Poultry Farm',
    category: 'Meat & Poultry',
    contactPerson: 'Mohd. Irfan',
    phone: '+91 98190 44332',
    email: 'irfan.poultry@gmail.com',
    gstin: '23AABCP4411Q1Z7',
    city: 'Sehore',
    state: 'Madhya Pradesh',
    location: 'Ring Road Bypass Farm #2',
    outstandingBalance: 9250,
    creditLimit: 25000,
    paymentTerms: 'Cash on Delivery (COD)',
    status: 'Active'
  },
  {
    id: 'SUP-006',
    name: 'Golden Crust Bakery',
    category: 'Bakery & Confectionery',
    contactPerson: 'Anita D\'Souza',
    phone: '+91 98334 22119',
    email: 'goldencrust@bakeryhub.com',
    gstin: '23AABCG7788R1Z1',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    location: 'Model Town Market #08',
    outstandingBalance: 0,
    creditLimit: 20000,
    paymentTerms: 'Net 7 Days',
    status: 'Active'
  }
];

/* =========================================================================
 * INITIAL AUTHENTIC PURCHASE BILLS (GRN Inward Invoices with HSN Codes)
 * ========================================================================= */
const INITIAL_BILLS = [
  {
    id: 'BILL-2026-00143',
    invoiceRef: 'INV-FM-9080',
    billDate: '29 Sep 2026',
    dueDate: '14 Oct 2026',
    supplierId: 'SUP-001',
    supplierName: 'Fresh Mart Supply Co.',
    department: 'Kitchen & F&B',
    paymentStatus: 'Partially Paid',
    subtotal: 6200,
    taxGst: 310,
    grandTotal: 6510,
    paidAmount: 3000,
    returnedAmount: 252,
    paymentMode: 'UPI / QR Code Scan',
    paidDate: '30 Sep 2026',
    billSlipImage: '',
    payments: [
      { id: 'PAY-101', date: '30 Sep 2026', amount: 3000, mode: 'UPI / QR Code Scan', referenceNote: 'Part payment via UPI ref #UPI99218' }
    ],
    returns: [
      {
        id: 'DN-2026-001',
        billId: 'BILL-2026-00143',
        invoiceRef: 'INV-FM-9080',
        supplierName: 'Fresh Mart Supply Co.',
        date: '29 Sep 2026',
        itemName: 'Tomato (Grade A)',
        qty: 10,
        unit: 'Kg',
        rate: 24,
        gstPct: 5,
        amount: 252,
        reason: 'Spoiled / Stale / Quality Issue',
        notes: '10kg rotten tomatoes returned to vendor vehicle'
      }
    ],
    items: [
      { name: 'Tomato (Grade A)', hsn: '0702', qty: 50, unit: 'Kg', rate: 24, gstPct: 5, total: 1260 },
      { name: 'Bell Peppers / Shimla Mirch', hsn: '0709', qty: 30, unit: 'Kg', rate: 70, gstPct: 5, total: 2205 },
      { name: 'Cauliflower (Fresh Crates)', hsn: '0704', qty: 40, unit: 'Kg', rate: 65, gstPct: 5, total: 2730 }
    ],
    notes: 'Partial payment settled on unloading. Balance due.'
  },
  {
    id: 'BILL-2026-00142',
    invoiceRef: 'INV-FM-9021',
    billDate: '28 Sep 2026',
    dueDate: '12 Oct 2026',
    supplierId: 'SUP-001',
    supplierName: 'Fresh Mart Supply Co.',
    department: 'Kitchen & F&B',
    paymentStatus: 'Credit / Unpaid',
    subtotal: 3560,
    taxGst: 178,
    grandTotal: 3738,
    paidAmount: 0,
    returnedAmount: 0,
    paymentMode: '',
    paidDate: '',
    billSlipImage: '',
    payments: [],
    returns: [],
    items: [
      { name: 'Tomato (Grade A)', hsn: '0702', qty: 40, unit: 'Kg', rate: 24, gstPct: 5, total: 1008 },
      { name: 'Onion (Nashik Red)', hsn: '0703', qty: 50, unit: 'Kg', rate: 28, gstPct: 5, total: 1470 },
      { name: 'Potatoes (Storage)', hsn: '0701', qty: 60, unit: 'Kg', rate: 20, gstPct: 5, total: 1260 }
    ],
    notes: 'Delivered to Main Kitchen Cold Storage Shelf A1'
  },
  {
    id: 'BILL-2026-00141',
    invoiceRef: 'INV-AM-4412',
    billDate: '26 Sep 2026',
    dueDate: '05 Oct 2026',
    supplierId: 'SUP-002',
    supplierName: 'Amul Dairy Depot',
    department: 'Kitchen & F&B',
    paymentStatus: 'Credit / Unpaid',
    subtotal: 12150,
    taxGst: 800,
    grandTotal: 12950,
    paidAmount: 0,
    returnedAmount: 0,
    paymentMode: '',
    paidDate: '',
    billSlipImage: '',
    payments: [],
    returns: [],
    items: [
      { name: 'Paneer (Malai Block)', hsn: '0406', qty: 20, unit: 'Kg', rate: 320, gstPct: 5, total: 6720 },
      { name: 'Fresh Milk (Cow Milk)', hsn: '0401', qty: 50, unit: 'Ltr', rate: 60, gstPct: 5, total: 3150 },
      { name: 'Butter (Salted 500g)', hsn: '0405', qty: 10, unit: 'Pcs', rate: 275, gstPct: 12, total: 3080 }
    ],
    notes: 'Daily milk & morning dairy batch'
  },
  {
    id: 'BILL-2026-00140',
    invoiceRef: 'INV-RG-7781',
    billDate: '24 Sep 2026',
    dueDate: '24 Oct 2026',
    supplierId: 'SUP-003',
    supplierName: 'Royal Grain Mills',
    department: 'Kitchen & F&B',
    paymentStatus: 'Credit / Unpaid',
    subtotal: 15650,
    taxGst: 782.5,
    grandTotal: 16432.5,
    paidAmount: 0,
    returnedAmount: 0,
    paymentMode: '',
    paidDate: '',
    billSlipImage: '',
    payments: [],
    returns: [],
    items: [
      { name: 'Basmati Rice (Daawat Royal)', hsn: '1006', qty: 100, unit: 'Kg', rate: 85, gstPct: 5, total: 8925 },
      { name: 'Chakki Atta (Whole Wheat)', hsn: '1101', qty: 150, unit: 'Kg', rate: 35, gstPct: 5, total: 5512.5 },
      { name: 'Maida (Refined Flour)', hsn: '1101', qty: 50, unit: 'Kg', rate: 38, gstPct: 5, total: 1995 }
    ],
    notes: 'Monthly bulk pantry grain restocking'
  },
  {
    id: 'BILL-2026-00139',
    invoiceRef: 'INV-PP-1190',
    billDate: '22 Sep 2026',
    dueDate: '29 Sep 2026',
    supplierId: 'SUP-005',
    supplierName: 'Premium Poultry Farm',
    department: 'Kitchen & F&B',
    paymentStatus: 'Credit / Unpaid',
    subtotal: 8715,
    taxGst: 367.5,
    grandTotal: 9082.5,
    paidAmount: 0,
    returnedAmount: 0,
    paymentMode: '',
    paidDate: '',
    billSlipImage: '',
    payments: [],
    returns: [],
    items: [
      { name: 'Fresh Chicken (Curry Cut)', hsn: '0207', qty: 35, unit: 'Kg', rate: 210, gstPct: 5, total: 7717.5 },
      { name: 'Farm Fresh Eggs', hsn: '0407', qty: 210, unit: 'Pcs', rate: 6.5, gstPct: 0, total: 1365 }
    ],
    notes: 'Deep Freezer F1 restocking - payment overdue'
  },
  {
    id: 'BILL-2026-00138',
    invoiceRef: 'INV-MDH-332',
    billDate: '19 Sep 2026',
    dueDate: '04 Oct 2026',
    supplierId: 'SUP-004',
    supplierName: 'MDH Spices Agency',
    department: 'Kitchen & F&B',
    paymentStatus: 'Paid',
    subtotal: 9490,
    taxGst: 474.5,
    grandTotal: 9964.5,
    paidAmount: 9964.5,
    returnedAmount: 0,
    paymentMode: 'Bank Transfer (NEFT)',
    paidDate: '19 Sep 2026',
    billSlipImage: '',
    payments: [
      { id: 'PAY-100', date: '19 Sep 2026', amount: 9964.5, mode: 'Bank Transfer (NEFT)', referenceNote: 'Full payment ref #NEFT9921' }
    ],
    returns: [],
    items: [
      { name: 'Jeera (Whole Cumin)', hsn: '0909', qty: 10, unit: 'Kg', rate: 420, gstPct: 5, total: 4410 },
      { name: 'Kadai Paneer Masala', hsn: '0910', qty: 8, unit: 'Kg', rate: 380, gstPct: 5, total: 3192 },
      { name: 'Garam Masala (Special)', hsn: '0910', qty: 5, unit: 'Kg', rate: 450, gstPct: 5, total: 2362.5 }
    ],
    notes: 'Settled via HDFC Net Banking ref #NEFT9921'
  },
  {
    id: 'BILL-2026-00137',
    invoiceRef: 'INV-GC-556',
    billDate: '15 Sep 2026',
    dueDate: '22 Sep 2026',
    supplierId: 'SUP-006',
    supplierName: 'Golden Crust Bakery',
    department: 'Kitchen & F&B',
    paymentStatus: 'Paid',
    subtotal: 2700,
    taxGst: 135,
    grandTotal: 2835,
    paidAmount: 2835,
    returnedAmount: 0,
    paymentMode: 'Cash Register (F12)',
    paidDate: '15 Sep 2026',
    billSlipImage: '',
    payments: [
      { id: 'PAY-099', date: '15 Sep 2026', amount: 2835, mode: 'Cash Register (F12)', referenceNote: 'Settled cash at gate' }
    ],
    returns: [],
    items: [
      { name: 'Jumbo Sandwich Bread', hsn: '1905', qty: 40, unit: 'Pcs', rate: 45, gstPct: 5, total: 1890 },
      { name: 'Burger Buns (Pack of 4)', hsn: '1905', qty: 30, unit: 'Pack', rate: 30, gstPct: 5, total: 945 }
    ],
    notes: 'Bakery batch breakfast supplies'
  }
];

const SUPPLIER_CATEGORIES = [
  'Vegetables & Fruits',
  'Dairy & Milk',
  'Grains & Flours',
  'Spices & Seasonings',
  'Meat & Poultry',
  'Bakery & Confectionery',
  'Beverages & Liquor',
  'Housekeeping Chemicals',
  'Linen & Guest Amenities',
  'Engineering & Maintenance'
];

const PAYMENT_TERMS = [
  'Net 7 Days',
  'Net 15 Days',
  'Net 30 Days',
  'Weekly Settlement',
  'Cash on Delivery (COD)'
];

export const PurchaseSuppliersModule = () => {
  const navigate = useNavigate();
  const { notify } = useHotelContext?.() || {};

  // Persistent State: Suppliers Directory
  const [suppliers, setSuppliers] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_suppliers');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_SUPPLIERS;
  });

  // Persistent State: Purchase Bills Ledger
  const [bills, setBills] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_purchase_bills');
      if (saved) {
        // Automatically sanitize legacy Hindi text from browser localStorage
        const sanitized = saved
          .replace(/\s*\([\u0900-\u097F\s\/]+\)/g, '')
          .replace(/[\u0900-\u097F]+/g, '')
          .trim();
        return JSON.parse(sanitized);
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BILLS;
  });

  // Auto-clean any lingering Hindi text in browser localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_purchase_bills');
      if (saved && /[\u0900-\u097F]/.test(saved)) {
        const sanitized = saved
          .replace(/\s*\([\u0900-\u097F\s\/]+\)/g, '')
          .replace(/[\u0900-\u097F]+/g, '')
          .trim();
        localStorage.setItem('moliaan_erp_purchase_bills', sanitized);
        setBills(JSON.parse(sanitized));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Active View Tab: 'vendors' | 'bills' (Defaults to Suppliers Directory)
  const [activeTab, setActiveTab] = useState('vendors');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [billStatusFilter, setBillStatusFilter] = useState('All'); // 'All' | 'Unpaid' | 'Partial' | 'Paid' | 'Overdue'
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  // Keyboard Navigation: Selected Table Row Index & Focused Action Button Index (Left/Right)
  const [focusedRowIdx, setFocusedRowIdx] = useState(0);
  const [focusedActionIdx, setFocusedActionIdx] = useState(0);

  // Modals & Sheets
  const [showNewBillModal, setShowNewBillModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [showInvoiceDetailModal, setShowInvoiceDetailModal] = useState(false);

  // Feature 1: Goods Return / Debit Note State
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedBillForReturn, setSelectedBillForReturn] = useState(null);
  const [returnForm, setReturnForm] = useState({
    itemIndex: 0,
    returnQty: 1,
    reason: RETURN_REASONS[0],
    notes: ''
  });

  // Feature 2: Bill Slip Photo Upload Ref & Fullscreen Lightbox
  const [showSlipPreviewModal, setShowSlipPreviewModal] = useState(false);
  const [selectedSlipUrl, setSelectedSlipUrl] = useState('');
  const billSlipFileInputRef = useRef(null);
  const invoiceSlipAttachRef = useRef(null);
  const tableSlipAttachRef = useRef(null);
  const [attachingBillId, setAttachingBillId] = useState(null);

  // 100% Mouse-Free Search Input Ref
  const desktopSearchInputRef = useRef(null);

  // Feature 3: Vendor Khata Passbook & WhatsApp Statement State
  const [showKhataModal, setShowKhataModal] = useState(false);
  const [selectedKhataSupplier, setSelectedKhataSupplier] = useState(null);
  const [khataTimeframe, setKhataTimeframe] = useState('all'); // 'all' | 'month' | '30days'

  // Inspected Item States
  const [selectedBill, setSelectedBill] = useState(bills[0] || null);
  const [selectedSupplierForPayment, setSelectedSupplierForPayment] = useState(null);

  // Pay Vendor / Settle Bill Form State (with Part-Payment Support)
  const [payFormData, setPayFormData] = useState({
    supplierName: '',
    billId: '',
    amount: '',
    paymentMode: 'Cash Register (F12)',
    referenceNote: ''
  });

  // New Purchase Bill Form State (with Department Tagging & Slip Photo Upload)
  const [newBillForm, setNewBillForm] = useState({
    supplierName: INITIAL_SUPPLIERS[0]?.name || '',
    invoiceRef: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
    billDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
    department: 'Kitchen & F&B',
    paymentStatus: 'Credit / Unpaid',
    billSlipImage: '',
    notes: '',
    items: [
      { name: 'Fresh Paneer Block', hsn: '0406', qty: 10, unit: 'Kg', rate: 320, gstPct: 5 }
    ]
  });

  // Comprehensive Initial Supplier Form State for Hotel ERP
  const initialSupplierForm = {
    name: '',
    category: SUPPLIER_CATEGORIES[0] || 'Vegetables & Fruits',
    contactPerson: '',
    phone: '',
    altPhone: '',
    email: '',
    vendorType: 'Regular GST',
    gstin: '',
    panNumber: '',
    openingBalance: '0',
    openingBalanceType: 'Payable',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    upiId: '',
    paymentTerms: 'Net 30 Days',
    creditLimit: '50000',
    location: '',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    pincode: ''
  };

  // New Supplier Form State
  const [newSupplierForm, setNewSupplierForm] = useState(initialSupplierForm);

  // 100% Mouse-Free 2D Spatial Navigation Grid for Add Supplier Modal
  const ADD_SUPPLIER_ROWS = 11;
  const ADD_SUPPLIER_COLS = 2;
  const ADD_SUPPLIER_KEYS = [
    ['name', 'category'],
    ['contactPerson', 'phone'],
    ['altPhone', 'email'],
    ['vendorType', 'gstin'],
    ['panNumber', 'openingBalance'],
    ['bankName', 'accountNumber'],
    ['ifscCode', 'upiId'],
    ['paymentTerms', 'creditLimit'],
    ['location', 'city'],
    ['state', 'pincode'],
    ['cancelBtn', 'saveBtn']
  ];

  const [supplierPos, setSupplierPos] = useState({ row: 0, col: 0 });
  const supplierPosRef = useRef({ row: 0, col: 0 });
  const supplierRefs = useRef({});

  const focusSupplierField = useCallback((row, col) => {
    const clampedRow = Math.max(0, Math.min(ADD_SUPPLIER_ROWS - 1, row));
    const clampedCol = Math.max(0, Math.min(ADD_SUPPLIER_COLS - 1, col));
    supplierPosRef.current = { row: clampedRow, col: clampedCol };
    setSupplierPos({ row: clampedRow, col: clampedCol });
    const key = ADD_SUPPLIER_KEYS[clampedRow]?.[clampedCol];
    if (key && supplierRefs.current[key]) {
      supplierRefs.current[key].focus();
      if (typeof supplierRefs.current[key].select === 'function' && supplierRefs.current[key].tagName === 'INPUT') {
        supplierRefs.current[key].select();
      }
    }
  }, []);

  const handleFieldFocus = useCallback((r, c) => {
    supplierPosRef.current = { row: r, col: c };
    setSupplierPos({ row: r, col: c });
  }, []);

  // Persist State Changes to LocalStorage
  const persistSuppliers = useCallback((updated) => {
    setSuppliers(updated);
    try {
      localStorage.setItem('moliaan_erp_suppliers', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const persistBills = useCallback((updated) => {
    setBills(updated);
    try {
      localStorage.setItem('moliaan_erp_purchase_bills', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  }, []);

  // KPI Metrics Calculation
  const metrics = useMemo(() => {
    const totalOutstanding = bills
      .filter((b) => b.paymentStatus === 'Credit / Unpaid')
      .reduce((acc, b) => acc + (b.grandTotal - (b.paidAmount || 0)), 0);

    const activeVendorsCount = suppliers.length;
    const totalPurchasesMonth = bills.reduce((acc, b) => acc + b.grandTotal, 0);
    const pendingBillsCount = bills.filter((b) => b.paymentStatus === 'Credit / Unpaid').length;

    return {
      totalOutstanding: `₹ ${Math.round(totalOutstanding).toLocaleString('en-IN')}`,
      activeVendors: `${activeVendorsCount} Active`,
      totalPurchases: `₹ ${Math.round(totalPurchasesMonth).toLocaleString('en-IN')}`,
      pendingBills: `${pendingBillsCount} Invoices`
    };
  }, [bills, suppliers]);

  // Filtered Bills List
  const filteredBills = useMemo(() => {
    return bills.filter((b) => {
      // Department Filter
      if (departmentFilter !== 'All' && (b.department || 'Kitchen & F&B') !== departmentFilter) return false;

      // Status Filter
      if (billStatusFilter === 'Unpaid' && b.paymentStatus !== 'Credit / Unpaid') return false;
      if (billStatusFilter === 'Partial' && b.paymentStatus !== 'Partially Paid') return false;
      if (billStatusFilter === 'Paid' && b.paymentStatus !== 'Paid') return false;
      if (billStatusFilter === 'Overdue') {
        const isPending = b.paymentStatus === 'Credit / Unpaid' || b.paymentStatus === 'Partially Paid';
        const isPastDue = new Date(b.dueDate) < new Date();
        if (!isPending || !isPastDue) return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchId = b.id.toLowerCase().includes(q);
        const matchInv = b.invoiceRef.toLowerCase().includes(q);
        const matchSup = b.supplierName.toLowerCase().includes(q);
        const matchDept = (b.department || '').toLowerCase().includes(q);
        const matchItem = b.items?.some((it) => it.name.toLowerCase().includes(q));
        if (!matchId && !matchInv && !matchSup && !matchDept && !matchItem) return false;
      }
      return true;
    });
  }, [bills, billStatusFilter, departmentFilter, searchQuery]);

  // Filtered Suppliers List
  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      if (vendorCategoryFilter !== 'All' && s.category !== vendorCategoryFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = s.name.toLowerCase().includes(q);
        const matchContact = s.contactPerson.toLowerCase().includes(q);
        const matchPhone = s.phone.toLowerCase().includes(q);
        const matchGst = s.gstin.toLowerCase().includes(q);
        const matchCity = s.city.toLowerCase().includes(q);
        if (!matchName && !matchContact && !matchPhone && !matchGst && !matchCity) return false;
      }
      return true;
    });
  }, [suppliers, vendorCategoryFilter, searchQuery]);

  // Reset row highlight when tab or filter changes
  useEffect(() => {
    setFocusedRowIdx(0);
  }, [activeTab, billStatusFilter, vendorCategoryFilter, departmentFilter, searchQuery]);

  // Auto-scroll focused row into view for 100% mouse-free experience
  useEffect(() => {
    const rowId = activeTab === 'bills' ? `bill-row-${focusedRowIdx}` : `vendor-row-${focusedRowIdx}`;
    const el = document.getElementById(rowId);
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [focusedRowIdx, activeTab]);

  // Find detailed supplier info for inspected bill
  const currentInvoiceSupplier = useMemo(() => {
    if (!selectedBill) return null;
    return (
      suppliers.find(
        (s) => s.id === selectedBill.supplierId || s.name === selectedBill.supplierName
      ) || {
        name: selectedBill.supplierName,
        gstin: '23AABCF1234M1Z5',
        contactPerson: 'Vendor Accounts Desk',
        phone: '+91 98201 12345',
        email: 'accounts@vendor.in',
        location: 'Local Wholesale Market',
        city: 'Bhopal',
        state: 'Madhya Pradesh',
        paymentTerms: 'Net 15 Days'
      }
    );
  }, [selectedBill, suppliers]);

  // Handlers for Pay Bill / Vendor (with Part-Payment support)
  const handleOpenPayModal = useCallback((targetBill = null, targetSupplier = null) => {
    if (targetBill) {
      setSelectedBill(targetBill);
      const returnedAmt = targetBill.returnedAmount || 0;
      const remaining = Math.max(0, targetBill.grandTotal - returnedAmt - (targetBill.paidAmount || 0));
      setPayFormData({
        supplierName: targetBill.supplierName,
        billId: targetBill.id,
        amount: String(remaining),
        paymentMode: 'Cash Register (F12)',
        referenceNote: `Settlement for Invoice #${targetBill.invoiceRef}`
      });
    } else if (targetSupplier) {
      setSelectedSupplierForPayment(targetSupplier);
      setPayFormData({
        supplierName: targetSupplier.name,
        billId: '',
        amount: String(targetSupplier.outstandingBalance || ''),
        paymentMode: 'Bank Transfer (NEFT)',
        referenceNote: `Ledger payment to ${targetSupplier.name}`
      });
    } else {
      const firstUnpaidBill = bills.find((b) => b.paymentStatus === 'Credit / Unpaid' || b.paymentStatus === 'Partially Paid');
      setPayFormData({
        supplierName: firstUnpaidBill ? firstUnpaidBill.supplierName : suppliers[0]?.name || '',
        billId: firstUnpaidBill ? firstUnpaidBill.id : '',
        amount: firstUnpaidBill ? String(Math.max(0, firstUnpaidBill.grandTotal - (firstUnpaidBill.returnedAmount || 0) - (firstUnpaidBill.paidAmount || 0))) : '',
        paymentMode: 'Cash Register (F12)',
        referenceNote: 'Vendor payment settlement'
      });
    }
    setShowPayModal(true);
  }, [bills, suppliers]);

  const handleConfirmPayment = useCallback((e) => {
    if (e) e.preventDefault();
    const payingAmount = parseFloat(payFormData.amount);
    if (!payingAmount || payingAmount <= 0) {
      notify?.('Please enter a valid payment amount.', 'warning');
      return;
    }
    const discount = parseFloat(payFormData.discountWaiver) || 0;
    const totalSettlement = payingAmount + discount;

    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const paymentRecord = {
      id: `PAY-${Date.now()}`,
      date: todayStr,
      amount: payingAmount,
      discountWaiver: discount,
      mode: payFormData.paymentMode,
      referenceNote: payFormData.referenceNote || 'Payment settlement'
    };

    // 1. If paying specific bill
    if (payFormData.billId) {
      const updatedBills = bills.map((b) => {
        if (b.id === payFormData.billId) {
          const newPaidAmount = (b.paidAmount || 0) + payingAmount;
          const returnedAmt = b.returnedAmount || 0;
          const totalDiscounts = (b.discountWaiver || 0) + discount;
          const remainingDue = Math.max(0, b.grandTotal - returnedAmt - newPaidAmount - totalDiscounts);
          const isFullyPaid = remainingDue === 0;
          const isPartiallyPaid = remainingDue > 0 && newPaidAmount > 0;
          const status = isFullyPaid ? 'Paid' : isPartiallyPaid ? 'Partially Paid' : 'Credit / Unpaid';
          const updatedBill = {
            ...b,
            paidAmount: newPaidAmount,
            discountWaiver: totalDiscounts,
            paymentStatus: status,
            paymentMode: payFormData.paymentMode,
            paidDate: todayStr,
            payments: [...(b.payments || []), paymentRecord]
          };
          if (selectedBill && selectedBill.id === b.id) {
            setSelectedBill(updatedBill);
          }
          return updatedBill;
        }
        return b;
      });
      persistBills(updatedBills);
    } else {
      // FIFO Auto-allocate across unpaid bills of this supplier
      let remainingToAllocate = totalSettlement;
      const updatedBills = bills.map((b) => {
        if (b.supplierName === payFormData.supplierName && remainingToAllocate > 0) {
          const returnedAmt = b.returnedAmount || 0;
          const currentPaid = b.paidAmount || 0;
          const currentDiscount = b.discountWaiver || 0;
          const billDue = Math.max(0, b.grandTotal - returnedAmt - currentPaid - currentDiscount);
          if (billDue > 0) {
            const alloc = Math.min(billDue, remainingToAllocate);
            remainingToAllocate -= alloc;
            const newPaid = currentPaid + alloc;
            const remainingDue = Math.max(0, b.grandTotal - returnedAmt - newPaid - currentDiscount);
            const isFullyPaid = remainingDue === 0;
            return {
              ...b,
              paidAmount: newPaid,
              paymentStatus: isFullyPaid ? 'Paid' : 'Partially Paid',
              paymentMode: payFormData.paymentMode,
              paidDate: todayStr,
              payments: [...(b.payments || []), { ...paymentRecord, amount: alloc }]
            };
          }
        }
        return b;
      });
      persistBills(updatedBills);
    }

    // 2. Reduce Supplier Outstanding Balance
    const updatedSuppliers = suppliers.map((s) => {
      if (s.name === payFormData.supplierName) {
        const newBalance = Math.max(0, s.outstandingBalance - totalSettlement);
        return {
          ...s,
          outstandingBalance: newBalance
        };
      }
      return s;
    });
    persistSuppliers(updatedSuppliers);

    const discountMsg = discount > 0 ? ` (incl. ₹${discount.toLocaleString('en-IN')} settlement waiver)` : '';
    notify?.(`Payment Recorded: ₹${payingAmount.toLocaleString('en-IN')}${discountMsg} settled for ${payFormData.supplierName} via ${payFormData.paymentMode}.`, 'success');
    setShowPayModal(false);
  }, [bills, payFormData, persistBills, persistSuppliers, selectedBill, suppliers, notify]);

  // Feature 1 Handlers: Goods Return / Debit Note
  const handleOpenReturnModal = useCallback((targetBill = null) => {
    const bill = targetBill || selectedBill;
    if (!bill) return;
    setSelectedBillForReturn(bill);
    setReturnForm({
      itemIndex: 0,
      returnQty: 1,
      reason: RETURN_REASONS[0],
      notes: ''
    });
    setShowReturnModal(true);
  }, [selectedBill]);

  const handleConfirmDebitNote = useCallback((e) => {
    if (e) e.preventDefault();
    if (!selectedBillForReturn) return;
    const items = selectedBillForReturn.items || [];
    const selectedItem = items[returnForm.itemIndex] || items[0];
    if (!selectedItem) {
      notify?.('Please select an item to return.', 'warning');
      return;
    }
    const returnQty = parseFloat(returnForm.returnQty) || 0;
    if (returnQty <= 0) {
      notify?.('Please enter a valid return quantity.', 'warning');
      return;
    }
    if (returnQty > (selectedItem.qty || 1)) {
      notify?.(`Return qty cannot exceed billed qty (${selectedItem.qty}).`, 'warning');
      return;
    }

    const unitRate = parseFloat(selectedItem.rate) || 0;
    const gstPct = parseFloat(selectedItem.gstPct) || 0;
    const taxableReturn = returnQty * unitRate;
    const gstReturn = (taxableReturn * gstPct) / 100;
    const totalDebitAmount = taxableReturn + gstReturn;

    const todayStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const newDebitNote = {
      id: `DN-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      billId: selectedBillForReturn.id,
      invoiceRef: selectedBillForReturn.invoiceRef,
      supplierName: selectedBillForReturn.supplierName,
      date: todayStr,
      itemName: selectedItem.name,
      qty: returnQty,
      unit: selectedItem.unit || 'Kg',
      rate: unitRate,
      gstPct,
      taxableReturn,
      gstReturn,
      amount: totalDebitAmount,
      reason: returnForm.reason,
      notes: returnForm.notes || 'Goods returned to vendor'
    };

    // Update bills with new debit note
    const updatedBills = bills.map((b) => {
      if (b.id === selectedBillForReturn.id) {
        const existingReturns = b.returns || [];
        const updatedReturns = [...existingReturns, newDebitNote];
        const newReturnedAmount = (b.returnedAmount || 0) + totalDebitAmount;
        const remainingDue = Math.max(0, b.grandTotal - newReturnedAmount - (b.paidAmount || 0));
        const isSettled = remainingDue === 0 && (b.paidAmount || 0) > 0;
        const updatedBill = {
          ...b,
          returns: updatedReturns,
          returnedAmount: newReturnedAmount,
          paymentStatus: isSettled ? 'Paid' : b.paymentStatus
        };
        if (selectedBill && selectedBill.id === b.id) {
          setSelectedBill(updatedBill);
        }
        return updatedBill;
      }
      return b;
    });
    persistBills(updatedBills);

    // Reduce supplier outstanding balance
    const updatedSuppliers = suppliers.map((s) => {
      if (s.name === selectedBillForReturn.supplierName) {
        return {
          ...s,
          outstandingBalance: Math.max(0, s.outstandingBalance - totalDebitAmount)
        };
      }
      return s;
    });
    persistSuppliers(updatedSuppliers);

    notify?.(`Debit Note ${newDebitNote.id} created: ₹${Math.round(totalDebitAmount).toLocaleString('en-IN')} deducted from ${selectedBillForReturn.supplierName}.`, 'success');
    setShowReturnModal(false);
  }, [bills, notify, persistBills, persistSuppliers, returnForm, selectedBill, selectedBillForReturn, suppliers]);

  // Feature 2 Handlers: Bill Slip Photo Upload
  const handleBillSlipFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify?.('File size exceeds 5MB limit.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setNewBillForm((prev) => ({ ...prev, billSlipImage: ev.target.result }));
      notify?.('Bill slip photo attached successfully!', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleAttachSlipToCurrentBill = (e) => {
    const file = e.target.files?.[0];
    if (!file || !selectedBill) return;
    if (file.size > 5 * 1024 * 1024) {
      notify?.('File size exceeds 5MB limit.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      const updatedBill = { ...selectedBill, billSlipImage: dataUrl };
      setSelectedBill(updatedBill);
      const updatedBills = bills.map((b) => (b.id === selectedBill.id ? updatedBill : b));
      persistBills(updatedBills);
      notify?.('Physical slip attached to this invoice!', 'success');
    };
    reader.readAsDataURL(file);
  };

  // Direct Table Slip Upload (100% Mouse-Free via 'S' hotkey or click)
  const handleTableSlipUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !attachingBillId) return;
    if (file.size > 5 * 1024 * 1024) {
      notify?.('File size exceeds 5MB limit.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      const updatedBills = bills.map((b) => (b.id === attachingBillId ? { ...b, billSlipImage: dataUrl } : b));
      persistBills(updatedBills);
      notify?.(`Bill slip attached to invoice #${attachingBillId}!`, 'success');
      setAttachingBillId(null);
    };
    reader.readAsDataURL(file);
  };

  // Feature 3 Handlers: Vendor Khata Passbook & WhatsApp Statement
  const handleOpenKhata = useCallback((supplier) => {
    setSelectedKhataSupplier(supplier);
    setKhataTimeframe('all');
    setShowKhataModal(true);
  }, []);

  const handleShareKhataWhatsApp = useCallback((supplier, supplierBills, netBalance) => {
    const phoneDigits = (supplier.phone || '').replace(/[^0-9]/g, '');
    const cleanPhone = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
    const todayStr = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const totalBillsAmount = supplierBills.reduce((acc, b) => acc + (b.grandTotal || 0), 0);
    const totalPaidAmount = supplierBills.reduce((acc, b) => acc + (b.paidAmount || 0), 0);
    const totalReturnsAmount = supplierBills.reduce((acc, b) => acc + (b.returnedAmount || 0), 0);

    const text = `*ABC GRAND HOTEL - VENDOR KHATA STATEMENT*\n` +
      `----------------------------------------\n` +
      `Vendor: *${supplier.name}*\n` +
      `Date: ${todayStr}\n` +
      `GSTIN: ${supplier.gstin || 'N/A'}\n` +
      `----------------------------------------\n` +
      `Total Purchases: Rs. ${Math.round(totalBillsAmount).toLocaleString('en-IN')}\n` +
      `Total Payments Made: Rs. ${Math.round(totalPaidAmount).toLocaleString('en-IN')}\n` +
      `Debit Notes (Returns): Rs. ${Math.round(totalReturnsAmount).toLocaleString('en-IN')}\n` +
      `*CURRENT OUTSTANDING DUES: Rs. ${Math.round(netBalance).toLocaleString('en-IN')}*\n` +
      `----------------------------------------\n` +
      `Payment Terms: ${supplier.paymentTerms || 'Standard'}\n` +
      `Generated by HotelERP Accounts Dept.`;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  }, []);

  // Handlers for New Purchase Bill (Inward)
  const handleAddNewItemRow = useCallback(() => {
    setNewBillForm((prev) => ({
      ...prev,
      items: [...prev.items, { name: '', hsn: '9963', qty: 1, unit: 'Kg', rate: 50, gstPct: 5 }]
    }));
  }, []);

  const handleRemoveItemRow = (idx) => {
    setNewBillForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx)
    }));
  };

  const handleItemRowChange = (idx, field, value) => {
    setNewBillForm((prev) => {
      const updated = [...prev.items];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, items: updated };
    });
  };

  const newBillCalculations = useMemo(() => {
    let subtotal = 0;
    let totalGst = 0;
    newBillForm.items.forEach((it) => {
      const lineSub = (parseFloat(it.qty) || 0) * (parseFloat(it.rate) || 0);
      const lineGst = (lineSub * (parseFloat(it.gstPct) || 0)) / 100;
      subtotal += lineSub;
      totalGst += lineGst;
    });
    const grandTotal = subtotal + totalGst;
    return { subtotal, totalGst, grandTotal };
  }, [newBillForm.items]);

  const handleSavePurchaseBill = useCallback((e) => {
    if (e) e.preventDefault();
    if (!newBillForm.supplierName) {
      notify?.('Please select a supplier.', 'warning');
      return;
    }
    if (newBillForm.items.length === 0 || !newBillForm.items[0].name.trim()) {
      notify?.('Please add at least one line item.', 'warning');
      return;
    }

    const newBillId = `BILL-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const isPaid = newBillForm.paymentStatus === 'Paid';

    const calculatedItems = newBillForm.items.map((it) => {
      const sub = (parseFloat(it.qty) || 0) * (parseFloat(it.rate) || 0);
      const gst = (sub * (parseFloat(it.gstPct) || 0)) / 100;
      return {
        name: it.name,
        hsn: it.hsn || '9963',
        qty: parseFloat(it.qty) || 1,
        unit: it.unit || 'Kg',
        rate: parseFloat(it.rate) || 0,
        gstPct: parseFloat(it.gstPct) || 5,
        total: sub + gst
      };
    });

    const newBill = {
      id: newBillId,
      invoiceRef: newBillForm.invoiceRef || `INV-${Date.now()}`,
      billDate: newBillForm.billDate,
      dueDate: newBillForm.dueDate,
      supplierId: suppliers.find((s) => s.name === newBillForm.supplierName)?.id || 'SUP-NEW',
      supplierName: newBillForm.supplierName,
      department: newBillForm.department || 'Kitchen & F&B',
      paymentStatus: newBillForm.paymentStatus,
      subtotal: newBillCalculations.subtotal,
      taxGst: newBillCalculations.totalGst,
      grandTotal: newBillCalculations.grandTotal,
      paidAmount: isPaid ? newBillCalculations.grandTotal : 0,
      returnedAmount: 0,
      paymentMode: isPaid ? 'Bank Transfer (NEFT)' : '',
      paidDate: isPaid ? newBillForm.billDate : '',
      billSlipImage: newBillForm.billSlipImage || '',
      payments: isPaid ? [
        {
          id: `PAY-${Date.now()}`,
          date: newBillForm.billDate,
          amount: newBillCalculations.grandTotal,
          mode: 'Bank Transfer (NEFT)',
          referenceNote: 'Paid immediately upon bill creation'
        }
      ] : [],
      returns: [],
      items: calculatedItems,
      notes: newBillForm.notes || 'Inward goods received & verified'
    };

    const updatedBills = [newBill, ...bills];
    persistBills(updatedBills);

    // If unpaid, increase supplier outstanding balance
    if (!isPaid) {
      const updatedSuppliers = suppliers.map((s) => {
        if (s.name === newBillForm.supplierName) {
          return {
            ...s,
            outstandingBalance: s.outstandingBalance + newBillCalculations.grandTotal
          };
        }
        return s;
      });
      persistSuppliers(updatedSuppliers);
    }

    // Synchronize received inward items directly into Stock & Inventory
    try {
      const invSaved = localStorage.getItem('moliaan_inventory_items') || localStorage.getItem('moliaan_inventory_stock');
      if (invSaved) {
        let invItems = JSON.parse(invSaved);
        let updatedCount = 0;
        calculatedItems.forEach((bItem) => {
          if (!bItem.name) return;
          const bName = bItem.name.toLowerCase().trim();
          const matchIdx = invItems.findIndex(
            (ii) => ii.name.toLowerCase().trim() === bName || (ii.sku && ii.sku.toLowerCase() === bName)
          );
          if (matchIdx >= 0) {
            const cur = invItems[matchIdx];
            const addedQty = parseFloat(bItem.qty) || 0;
            const newStock = Math.round((cur.currentStock + addedQty) * 10) / 10;
            const newStatus = newStock > cur.minStock ? 'In Stock' : newStock > 0 ? 'Low Stock' : 'Out of Stock';
            invItems[matchIdx] = {
              ...cur,
              currentStock: newStock,
              cost: parseFloat(bItem.rate) || cur.cost,
              status: newStatus,
              lastPurchase: newBillForm.billDate || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
              supplier: newBillForm.supplierName || cur.supplier
            };
            updatedCount++;
          }
        });
        if (updatedCount > 0) {
          localStorage.setItem('moliaan_inventory_items', JSON.stringify(invItems));
          localStorage.setItem('moliaan_inventory_stock', JSON.stringify(invItems));
          try {
            window.dispatchEvent(new Event('storage'));
          } catch (e) {}
        }
      }
    } catch (err) {
      console.error('Error auto-syncing purchase bill items to inventory:', err);
    }

    notify?.(`Purchase Bill Saved: ${newBill.id} (₹${Math.round(newBill.grandTotal).toLocaleString('en-IN')}) added to ledger!`, 'success');
    setShowNewBillModal(false);
  }, [newBillForm, newBillCalculations, suppliers, bills, persistBills, persistSuppliers, notify]);

  // Handlers for Add Supplier
  const handleSaveSupplier = (e) => {
    if (e) e.preventDefault();
    if (!newSupplierForm.name.trim()) {
      notify?.('Please enter supplier company name.', 'warning');
      focusSupplierField(0, 0);
      return;
    }
    const newId = `SUP-00${suppliers.length + 1}`;
    const openingBal = parseFloat(newSupplierForm.openingBalance) || 0;
    const finalBalance = newSupplierForm.openingBalanceType === 'Advance' ? -openingBal : openingBal;

    const newSupplier = {
      id: newId,
      name: newSupplierForm.name.trim(),
      category: newSupplierForm.category,
      contactPerson: newSupplierForm.contactPerson || 'Store Manager',
      phone: newSupplierForm.phone || '+91 98000 00000',
      altPhone: newSupplierForm.altPhone || '',
      email: newSupplierForm.email || 'vendor@example.com',
      vendorType: newSupplierForm.vendorType || 'Regular GST',
      gstin: newSupplierForm.gstin || '',
      panNumber: newSupplierForm.panNumber || '',
      bankName: newSupplierForm.bankName || '',
      accountNumber: newSupplierForm.accountNumber || '',
      ifscCode: newSupplierForm.ifscCode || '',
      upiId: newSupplierForm.upiId || '',
      outstandingBalance: finalBalance,
      openingBalance: finalBalance,
      city: newSupplierForm.city || 'Bhopal',
      state: newSupplierForm.state || 'Madhya Pradesh',
      location: newSupplierForm.location || 'Local Wholesale Market',
      pincode: newSupplierForm.pincode || '',
      creditLimit: parseFloat(newSupplierForm.creditLimit) || 50000,
      paymentTerms: newSupplierForm.paymentTerms || 'Net 30 Days',
      status: 'Active'
    };

    const updated = [newSupplier, ...suppliers];
    persistSuppliers(updated);
    notify?.(`✓ Supplier "${newSupplier.name}" registered successfully with bank and tax details!`, 'success');
    setShowAddSupplierModal(false);
    setNewSupplierForm(initialSupplierForm);
  };

  // Auto-focus first field when Add Supplier modal opens
  useEffect(() => {
    if (showAddSupplierModal) {
      setSupplierPos({ row: 0, col: 0 });
      const timer = setTimeout(() => {
        focusSupplierField(0, 0);
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [showAddSupplierModal, focusSupplierField]);

  // 100% Mouse-Free Keyboard Controller for Add Supplier Modal
  const handleSupplierModalKeyDown = (e) => {
    if (!showAddSupplierModal) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      setShowAddSupplierModal(false);
      return;
    }

    if (e.key === 'F8' || (e.ctrlKey && e.key === 'Enter')) {
      e.preventDefault();
      handleSaveSupplier(e);
      return;
    }

    const { row, col } = supplierPosRef.current;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextRow = Math.min(ADD_SUPPLIER_ROWS - 1, row + 1);
      focusSupplierField(nextRow, col);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevRow = Math.max(0, row - 1);
      focusSupplierField(prevRow, col);
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (col < ADD_SUPPLIER_COLS - 1) {
        focusSupplierField(row, col + 1);
      } else if (row < ADD_SUPPLIER_ROWS - 1) {
        focusSupplierField(row + 1, 0);
      }
      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (col > 0) {
        focusSupplierField(row, col - 1);
      } else if (row > 0) {
        focusSupplierField(row - 1, ADD_SUPPLIER_COLS - 1);
      }
      return;
    }

    if (e.key === 'Enter') {
      if (row === ADD_SUPPLIER_ROWS - 1) {
        if (col === 0) {
          e.preventDefault();
          setShowAddSupplierModal(false);
          return;
        }
        return;
      }
      e.preventDefault();
      if (col < ADD_SUPPLIER_COLS - 1) {
        focusSupplierField(row, col + 1);
      } else {
        focusSupplierField(row + 1, 0);
      }
      return;
    }
  };

  // View Invoice Detail Modal
  const handleOpenInvoiceDetail = useCallback((bill) => {
    setSelectedBill(bill);
    setShowInvoiceDetailModal(true);
  }, []);

  // STEP 4: REAL IN-APP EXPORT TO CSV
  const handleExportCSV = useCallback(() => {
    if (!filteredBills || filteredBills.length === 0) {
      notify?.('No purchase bills to export in current filter.', 'warning');
      return;
    }

    const headers = [
      'Bill No',
      'Invoice Ref',
      'Date',
      'Supplier',
      'Items Count',
      'Subtotal (INR)',
      'GST Amount (INR)',
      'Grand Total (INR)',
      'Status',
      'Payment Mode'
    ];

    const rows = filteredBills.map((b) => [
      `"${b.id}"`,
      `"${b.invoiceRef}"`,
      `"${b.billDate}"`,
      `"${(b.supplierName || '').replace(/"/g, '""')}"`,
      b.items?.length || 0,
      b.subtotal.toFixed(2),
      b.taxGst.toFixed(2),
      b.grandTotal.toFixed(2),
      `"${b.paymentStatus}"`,
      `"${b.paymentMode || 'Credit'}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    link.setAttribute('href', url);
    link.setAttribute('download', `Purchase_Ledger_Export_${timestamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    notify?.(`Purchase ledger exported successfully (${filteredBills.length} records)`, 'success');
  }, [filteredBills, notify]);

  // STEP 2: GLOBAL 100% MOUSE-FREE KEYBOARD CONTROLLER
  useEffect(() => {
    const handleKeyDown = (e) => {
      // 1. If Add Supplier modal is open, dispatch directly to its 2D arrow controller
      if (showAddSupplierModal) {
        handleSupplierModalKeyDown(e);
        return;
      }

      // 2. Escape: Close whichever modal or sheet is open, or blur/clear search
      if (e.key === 'Escape') {
        if (showSlipPreviewModal) {
          setShowSlipPreviewModal(false);
          return;
        }
        if (showReturnModal) {
          setShowReturnModal(false);
          return;
        }
        if (showKhataModal) {
          setShowKhataModal(false);
          return;
        }
        if (showNewBillModal) {
          setShowNewBillModal(false);
          return;
        }
        if (showPayModal) {
          setShowPayModal(false);
          return;
        }
        if (showInvoiceDetailModal) {
          setShowInvoiceDetailModal(false);
          return;
        }
        if (document.activeElement === desktopSearchInputRef.current) {
          desktopSearchInputRef.current?.blur();
          return;
        }
        if (searchQuery) {
          setSearchQuery('');
          return;
        }
      }

      // 3. Inside showInvoiceDetailModal
      if (showInvoiceDetailModal && selectedBill) {
        if (e.key === 'F5' || (e.ctrlKey && (e.key === 'p' || e.key === 'P'))) {
          e.preventDefault();
          window.print();
          return;
        }
        if (e.key === 'Enter' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          if (selectedBill.paymentStatus !== 'Paid') {
            setShowInvoiceDetailModal(false);
            handleOpenPayModal(selectedBill);
          }
          return;
        }
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          setShowInvoiceDetailModal(false);
          handleOpenReturnModal(selectedBill);
          return;
        }
        return;
      }

      // 4. Inside showSlipPreviewModal
      if (showSlipPreviewModal) {
        if (e.key === 'Enter') {
          e.preventDefault();
          setShowSlipPreviewModal(false);
          return;
        }
        return;
      }

      // 5. Inside showKhataModal
      if (showKhataModal && selectedKhataSupplier) {
        if (e.key === 'F5' || (e.ctrlKey && (e.key === 'p' || e.key === 'P'))) {
          e.preventDefault();
          window.print();
          return;
        }
        if (e.key === 'w' || e.key === 'W' || (e.altKey && (e.key === 'w' || e.key === 'W'))) {
          e.preventDefault();
          const supBills = bills.filter((b) => b.supplierName === selectedKhataSupplier.name);
          handleShareKhataWhatsApp(selectedKhataSupplier, supBills, selectedKhataSupplier.outstandingBalance);
          return;
        }
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          setShowKhataModal(false);
          handleOpenPayModal(null, selectedKhataSupplier);
          return;
        }
        return;
      }

      // 6. Inside showPayModal
      if (showPayModal) {
        if (e.key === 'F8' || (e.ctrlKey && e.key === 'Enter')) {
          e.preventDefault();
          handleConfirmPayment(e);
          return;
        }
        if (e.altKey && e.key === '1') {
          e.preventDefault();
          const bal = Math.max(0, (selectedBill?.grandTotal || 0) - (selectedBill?.returnedAmount || 0) - (selectedBill?.paidAmount || 0));
          if (bal > 0) setPayFormData((prev) => ({ ...prev, amount: String(Math.round(bal)) }));
          return;
        }
        if (e.altKey && e.key === '2') {
          e.preventDefault();
          const bal = Math.max(0, (selectedBill?.grandTotal || 0) - (selectedBill?.returnedAmount || 0) - (selectedBill?.paidAmount || 0));
          if (bal > 0) setPayFormData((prev) => ({ ...prev, amount: String(Math.round(bal * 0.5)) }));
          return;
        }
        if (e.altKey && e.key === '3') {
          e.preventDefault();
          const bal = Math.max(0, (selectedBill?.grandTotal || 0) - (selectedBill?.returnedAmount || 0) - (selectedBill?.paidAmount || 0));
          if (bal > 0) setPayFormData((prev) => ({ ...prev, amount: String(Math.round(bal * 0.25)) }));
          return;
        }
        return;
      }

      // 7. Inside showReturnModal
      if (showReturnModal) {
        if (e.key === 'F8' || (e.ctrlKey && e.key === 'Enter')) {
          e.preventDefault();
          handleConfirmDebitNote(e);
          return;
        }
        return;
      }

      // 8. Inside showNewBillModal
      if (showNewBillModal) {
        if (e.key === 'F8' || (e.ctrlKey && e.key === 'Enter')) {
          e.preventDefault();
          handleSavePurchaseBill(e);
          return;
        }
        if (e.altKey && (e.key === 'i' || e.key === 'I')) {
          e.preventDefault();
          handleAddNewItemRow();
          return;
        }
        return;
      }

      // Check if user is typing in an input / textarea / select
      const activeEl = document.activeElement;
      const isInput =
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' ||
          activeEl.isContentEditable);

      if (isInput) {
        // If inside search input, pressing Enter or Down Arrow moves focus to the table
        if (activeEl === desktopSearchInputRef.current) {
          if (e.key === 'Enter' || e.key === 'ArrowDown') {
            e.preventDefault();
            desktopSearchInputRef.current?.blur();
            setFocusedRowIdx(0);
            return;
          }
        }
        return;
      }

      // Quick Search Shortcut: "/" or "Ctrl+F" or "Alt+S"
      if (e.key === '/' || (e.ctrlKey && (e.key === 'f' || e.key === 'F')) || (e.altKey && (e.key === 's' || e.key === 'S'))) {
        e.preventDefault();
        desktopSearchInputRef.current?.focus();
        desktopSearchInputRef.current?.select();
        return;
      }

      // Global Function Keys
      if (e.key === 'F1') {
        e.preventDefault();
        setShowAddSupplierModal(true);
        return;
      }
      if (e.key === 'F2') {
        e.preventDefault();
        setShowNewBillModal(true);
        return;
      }
      if (e.key === 'F3') {
        e.preventDefault();
        handleOpenPayModal();
        return;
      }
      if (e.key === 'F4') {
        e.preventDefault();
        handleExportCSV();
        return;
      }

      // Tab Switching: Alt+1 (Suppliers Directory) / Alt+2 (Inward Bills)
      if (e.altKey && e.key === '1') {
        e.preventDefault();
        setActiveTab('vendors');
        return;
      }
      if (e.altKey && e.key === '2') {
        e.preventDefault();
        setActiveTab('bills');
        return;
      }

      // Filter Chips: Alt+A, Alt+U, Alt+P, Alt+O
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setBillStatusFilter('All');
        return;
      }
      if (e.altKey && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
        setBillStatusFilter('Unpaid');
        return;
      }
      if (e.altKey && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        setBillStatusFilter('Paid');
        return;
      }
      if (e.altKey && (e.key === 'o' || e.key === 'O')) {
        e.preventDefault();
        setBillStatusFilter('Overdue');
        return;
      }

      // Arrow Down: Navigate Table Rows
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const maxIdx = activeTab === 'bills' ? filteredBills.length - 1 : filteredSuppliers.length - 1;
        setFocusedRowIdx((prev) => {
          const next = Math.min(Math.max(0, maxIdx), prev + 1);
          const rowEl = document.getElementById(activeTab === 'vendors' ? `vendor-row-${next}` : `bill-row-${next}`);
          rowEl?.scrollIntoView({ block: 'nearest' });
          return next;
        });
        setFocusedActionIdx(0);
        return;
      }

      // Arrow Up: Navigate Table Rows
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedRowIdx((prev) => {
          const next = Math.max(0, prev - 1);
          const rowEl = document.getElementById(activeTab === 'vendors' ? `vendor-row-${next}` : `bill-row-${next}`);
          rowEl?.scrollIntoView({ block: 'nearest' });
          return next;
        });
        setFocusedActionIdx(0);
        return;
      }

      // Arrow Right: Navigate Action Buttons in Current Row (Cyclic)
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const maxActions = activeTab === 'vendors' ? 3 : 4;
        setFocusedActionIdx((prev) => (prev >= maxActions ? 0 : prev + 1));
        return;
      }

      // Arrow Left: Navigate Action Buttons in Current Row (Cyclic)
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const maxActions = activeTab === 'vendors' ? 3 : 4;
        setFocusedActionIdx((prev) => (prev <= 0 ? maxActions : prev - 1));
        return;
      }

      // Table Row Actions (100% Mouse-Free)
      if (activeTab === 'bills') {
        const curBill = filteredBills[focusedRowIdx];
        if (!curBill) return;

        // Enter or Space: Trigger selected action button
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (focusedActionIdx === 0) {
            handleOpenPayModal(curBill);
          } else if (focusedActionIdx === 1) {
            handleOpenReturnModal(curBill);
          } else if (focusedActionIdx === 2) {
            if (curBill.billSlipImage) {
              setSelectedSlipUrl(curBill.billSlipImage);
              setShowSlipPreviewModal(true);
            } else {
              setAttachingBillId(curBill.id);
              tableSlipAttachRef.current?.click();
            }
          } else if (focusedActionIdx === 3) {
            handleOpenInvoiceDetail(curBill);
          } else if (focusedActionIdx === 4) {
            setSelectedBill(curBill);
            setShowInvoiceDetailModal(true);
            setTimeout(() => window.print(), 250);
          }
          return;
        }

        // P: Open Payment Modal for selected bill
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          setFocusedActionIdx(0);
          handleOpenPayModal(curBill);
          return;
        }

        // R: Open Return / Debit Note Modal
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          setFocusedActionIdx(1);
          handleOpenReturnModal(curBill);
          return;
        }

        // S: View or Attach Slip Photo
        if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          setFocusedActionIdx(2);
          if (curBill.billSlipImage) {
            setSelectedSlipUrl(curBill.billSlipImage);
            setShowSlipPreviewModal(true);
          } else {
            setAttachingBillId(curBill.id);
            tableSlipAttachRef.current?.click();
          }
          return;
        }

        // K: Open Vendor Khata for the bill's supplier
        if (e.key === 'k' || e.key === 'K') {
          e.preventDefault();
          const billSup = suppliers.find((s) => s.name === curBill.supplierName);
          if (billSup) handleOpenKhata(billSup);
          return;
        }
      } else if (activeTab === 'vendors') {
        const curSupplier = filteredSuppliers[focusedRowIdx];
        if (!curSupplier) return;

        // Enter or Space: Trigger focused action button (0=Khata, 1=Settle, 2=Bill, 3=Call)
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (focusedActionIdx === 0) {
            handleOpenKhata(curSupplier);
          } else if (focusedActionIdx === 1) {
            if (curSupplier.outstandingBalance > 0) {
              handleOpenPayModal(null, curSupplier);
            } else {
              notify?.(`${curSupplier.name} has no outstanding balance to settle.`, 'info');
            }
          } else if (focusedActionIdx === 2) {
            setNewBillForm((prev) => ({ ...prev, supplierName: curSupplier.name }));
            setShowNewBillModal(true);
          } else if (focusedActionIdx === 3) {
            window.location.href = `tel:${curSupplier.phone}`;
          }
          return;
        }

        // K: Open Vendor Khata Passbook
        if (e.key === 'k' || e.key === 'K') {
          e.preventDefault();
          setFocusedActionIdx(0);
          handleOpenKhata(curSupplier);
          return;
        }

        // P: Settle / Pay Vendor
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          setFocusedActionIdx(1);
          handleOpenPayModal(null, curSupplier);
          return;
        }

        // B: Create New Purchase Bill for this Vendor
        if (e.key === 'b' || e.key === 'B') {
          e.preventDefault();
          setFocusedActionIdx(2);
          setNewBillForm((prev) => ({ ...prev, supplierName: curSupplier.name }));
          setShowNewBillModal(true);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    showAddSupplierModal,
    showNewBillModal,
    showPayModal,
    showReturnModal,
    showKhataModal,
    showSlipPreviewModal,
    showInvoiceDetailModal,
    handleSupplierModalKeyDown,
    searchQuery,
    activeTab,
    filteredBills,
    filteredSuppliers,
    focusedRowIdx,
    focusedActionIdx,
    selectedBill,
    selectedKhataSupplier,
    suppliers,
    bills,
    handleOpenPayModal,
    handleOpenInvoiceDetail,
    handleOpenReturnModal,
    handleOpenKhata,
    handleShareKhataWhatsApp,
    handleConfirmPayment,
    handleConfirmDebitNote,
    handleSavePurchaseBill,
    handleAddNewItemRow,
    handleExportCSV
  ]);

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* Isolated Print Styles (@media print) */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-purchase-invoice, #printable-purchase-invoice *,
          #printable-khata-statement, #printable-khata-statement * {
            visibility: visible !important;
          }
          #printable-purchase-invoice, #printable-khata-statement {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 24px !important;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
          @page {
            size: A4;
            margin: 10mm;
          }
        }
      `}</style>

      {/* =========================================================================
       * 1. DESKTOP VIEW (>= 1024px)
       * Enterprise-Grade Purchase, Inward & Vendor Ledger Workstation
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-full flex-1 overflow-hidden bg-[#f8fafc] select-none antialiased gap-2.5">
        {/* Desktop Header - STEP 1: Hero Action Bar & Hotkeys */}
        <header className="h-[52px] bg-white border border-slate-200/90 rounded-2xl px-4 py-2 flex items-center justify-between shrink-0 z-20 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs flex-shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight tracking-tight flex items-center gap-2">
                <span>Suppliers</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold">
                  GRN ACCOUNTS
                </span>
              </h1>
              <p className="text-xs text-slate-500 leading-none">
                Supplier directory, inward stock bills, and payment settlements
              </p>
            </div>
          </div>

          {/* Desktop Action Buttons with Visible Hotkey Badges */}
          <div className="flex items-center gap-2 select-none">
            {/* + Add Supplier (F1) */}
            <button
              type="button"
              onClick={() => setShowAddSupplierModal(true)}
              className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              title="Add New Supplier (Press F1)"
            >
              <Truck className="w-3.5 h-3.5 text-slate-600" />
              <span>+ Add Supplier</span>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200">
                F1
              </span>
            </button>

            {/* + New Bill (F2) */}
            <button
              type="button"
              onClick={() => setShowNewBillModal(true)}
              className="h-8 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
              title="Create Inward Purchase Bill (Press F2)"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>+ New Bill</span>
              <span className="text-[10px] font-mono font-bold bg-emerald-700/80 text-emerald-100 px-1.5 py-0.2 rounded border border-emerald-500/40">
                F2
              </span>
            </button>

            {/* Pay Vendor (F3) - Deep Indigo / Slate */}
            <button
              type="button"
              onClick={() => handleOpenPayModal()}
              className="h-8 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
              title="Settle Vendor Payment (Press F3)"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Pay Vendor</span>
              <span className="text-[10px] font-mono font-bold bg-indigo-700/80 text-indigo-100 px-1.5 py-0.2 rounded border border-indigo-500/40">
                F3
              </span>
            </button>

            {/* Export CSV (F4) */}
            <button
              type="button"
              onClick={handleExportCSV}
              className="h-8 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              title="Export Bills to CSV (Press F4)"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export CSV</span>
              <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded border border-slate-200">
                F4
              </span>
            </button>
          </div>
        </header>

        {/* Main Workstation Body */}
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pt-1 pb-2 gap-2.5">
          {/* KPI Metrics Summary Cards */}
          <div className="grid grid-cols-4 gap-2.5 flex-shrink-0">
            <div className="bg-rose-50/70 p-2.5 rounded-xl border border-rose-200 text-rose-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">Total Outstanding Dues</span>
                <div className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                  <IndianRupee className="w-3 h-3" />
                </div>
              </div>
              <div className="mt-1">
                <p className="text-xl font-bold text-rose-950 font-mono tracking-tight">{metrics.totalOutstanding}</p>
                <p className="text-[10px] text-rose-600 font-medium">Pending payable to suppliers</p>
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active Vendors</span>
                <div className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Truck className="w-3 h-3" />
                </div>
              </div>
              <div className="mt-1">
                <p className="text-xl font-bold text-slate-900 font-mono tracking-tight">{metrics.activeVendors}</p>
                <p className="text-[10px] text-slate-400">Registered supplier directory</p>
              </div>
            </div>

            <div className="bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-200 text-emerald-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Total Purchases (Month)</span>
                <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <ShoppingCart className="w-3 h-3" />
                </div>
              </div>
              <div className="mt-1">
                <p className="text-xl font-bold text-emerald-950 font-mono tracking-tight">{metrics.totalPurchases}</p>
                <p className="text-[10px] text-emerald-700 font-medium">Inward stock invoices this month</p>
              </div>
            </div>

            <div className="bg-amber-50/70 p-2.5 rounded-xl border border-amber-200 text-amber-800 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Pending Bills</span>
                <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Clock className="w-3 h-3" />
                </div>
              </div>
              <div className="mt-1">
                <p className="text-xl font-bold text-amber-900 font-mono tracking-tight">{metrics.pendingBills}</p>
                <p className="text-[10px] text-amber-600 font-medium">Unsettled purchase invoices</p>
              </div>
            </div>
          </div>

          {/* Main Card Container */}
          <div className="w-full flex-1 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col overflow-hidden min-w-0 min-h-0">
            {/* Filter Ribbon & Tabs Header - Clean, Spacious & Uncluttered */}
            <div className="px-4 py-2 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3 flex-shrink-0">
              {/* View Switcher Tabs (Alt+1 / Alt+2) */}
              <div className="flex items-center bg-slate-200/80 p-0.5 rounded-xl text-xs font-bold shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('vendors')}
                  className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'vendors'
                      ? 'bg-white text-blue-700 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                  title="View Registered Suppliers Directory (Alt+1)"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Suppliers Directory ({suppliers.length})</span>
                  <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200">
                    Alt+1
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('bills')}
                  className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'bills'
                      ? 'bg-white text-blue-700 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                  title="View Inward Stock Bills (Alt+2)"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Inward Bills ({bills.length})</span>
                  <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200">
                    Alt+2
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-500 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-slate-700">
                  {activeTab === 'vendors' ? `${filteredSuppliers.length} Active Suppliers` : `${filteredBills.length} Inward Bills`}
                </span>
              </div>
            </div>

            {/* Tab 1: Bills & Inward Table */}
            {activeTab === 'bills' && (
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50/95 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-20 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3 min-w-[130px] whitespace-nowrap">Bill #</th>
                      <th className="py-2.5 px-3 min-w-[95px] whitespace-nowrap">Date</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Supplier</th>
                      <th className="py-2.5 px-2 w-16 text-center whitespace-nowrap">Items</th>
                      <th className="py-2.5 px-3 w-32 text-right whitespace-nowrap">Total Amount</th>
                      <th className="py-2.5 px-3 w-32 text-center whitespace-nowrap">Status</th>
                      <th className="py-2.5 px-3 w-64 text-right pr-4 sticky right-0 bg-slate-50/95 backdrop-blur-xs z-30 shadow-[-6px_0_10px_-4px_rgba(0,0,0,0.06)] whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredBills.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="py-14 text-center text-slate-400">
                          <FileText className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                          <p className="font-bold text-slate-600 text-sm">No purchase bills matched your search</p>
                          <p className="text-xs text-slate-400 mt-0.5">Try changing your filters or add a new inward purchase bill.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredBills.map((bill, index) => {
                        const isFocused = focusedRowIdx === index;
                        const remainingBalance = Math.max(0, bill.grandTotal - (bill.returnedAmount || 0) - (bill.paidAmount || 0));
                        return (
                          <tr
                            key={bill.id}
                            id={`bill-row-${index}`}
                            onClick={() => {
                              setFocusedRowIdx(index);
                            }}
                            className={`group transition-colors cursor-pointer ${
                              isFocused ? 'bg-blue-50/80 ring-2 ring-blue-500 ring-inset shadow-xs' : 'hover:bg-slate-50/80'
                            }`}
                          >
                            <td className="py-2.5 px-3 font-mono font-bold text-blue-700 whitespace-nowrap">
                              <div className="flex items-center gap-1.5 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenInvoiceDetail(bill);
                                  }}
                                  className="hover:underline text-blue-700 text-left cursor-pointer font-bold font-mono"
                                  title="View invoice details (Press Enter)"
                                >
                                  {bill.id}
                                </button>
                                {isFocused && (
                                  <kbd className="hidden lg:inline-block text-[9px] bg-blue-100 text-blue-800 px-1 py-0.2 rounded border border-blue-200 font-mono font-bold">
                                    Enter
                                  </kbd>
                                )}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                              {bill.billDate}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap truncate max-w-[200px]" title={bill.supplierName}>
                              {bill.supplierName}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono font-semibold text-slate-600 whitespace-nowrap">
                              {bill.items?.length || 0}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              <div className="font-mono font-bold text-slate-900 text-xs">
                                ₹{bill.grandTotal.toLocaleString('en-IN')}
                              </div>
                              <div className="font-mono text-[10px] text-slate-500 font-medium">
                                GST: ₹{bill.taxGst.toLocaleString('en-IN')}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-center whitespace-nowrap">
                              {bill.paymentStatus === 'Paid' ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                  <span>Paid</span>
                                </span>
                              ) : bill.paymentStatus === 'Partially Paid' ? (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 bg-orange-50 text-orange-800 border border-orange-300" title={`Paid: ₹${bill.paidAmount || 0}, Due: ₹${remainingBalance}`}>
                                  <span className="w-1.5 h-1.5 rounded-full bg-orange-600" />
                                  <span>Part-Paid (Due ₹{Math.round(remainingBalance)})</span>
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 bg-rose-50 text-rose-800 border border-rose-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                                  <span>Unpaid</span>
                                </span>
                              )}
                              {bill.returns?.length > 0 && (
                                <span className="block mt-0.5 text-[9px] font-mono text-rose-600 font-bold">
                                  Return -₹{Math.round(bill.returnedAmount || 0)}
                                </span>
                              )}
                            </td>
                            <td
                              className={`py-2.5 px-3 text-right pr-4 sticky right-0 z-10 shadow-[-6px_0_10px_-4px_rgba(0,0,0,0.06)] ${
                                isFocused ? 'bg-blue-50/95' : 'bg-white group-hover:bg-slate-50/95'
                              }`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                                {bill.paymentStatus !== 'Paid' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFocusedActionIdx(0);
                                      handleOpenPayModal(bill);
                                    }}
                                    className={`h-7 px-2.5 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                      isFocused && focusedActionIdx === 0
                                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-500 ring-offset-1 shadow-md scale-105'
                                        : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200'
                                    }`}
                                    title="Pay / Part-Payment (Press Enter or P)"
                                  >
                                    <CreditCard className="w-3.5 h-3.5" />
                                    <span>Pay</span>
                                    {isFocused && focusedActionIdx === 0 ? (
                                      <kbd className="text-[9px] font-mono bg-indigo-700 text-white px-1 rounded">Enter</kbd>
                                    ) : isFocused ? (
                                      <span className="text-[9px] font-mono opacity-70">P</span>
                                    ) : null}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFocusedActionIdx(1);
                                    handleOpenReturnModal(bill);
                                  }}
                                  className={`h-7 px-2 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                    isFocused && focusedActionIdx === 1
                                      ? 'bg-rose-600 text-white ring-2 ring-rose-500 ring-offset-1 shadow-md scale-105'
                                      : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                                  }`}
                                  title="Goods Return / Debit Note (Press Enter or R)"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Return</span>
                                  {isFocused && focusedActionIdx === 1 ? (
                                    <kbd className="text-[9px] font-mono bg-rose-700 text-white px-1 rounded">Enter</kbd>
                                  ) : isFocused ? (
                                    <span className="text-[9px] font-mono opacity-70">R</span>
                                  ) : null}
                                </button>
                                {bill.billSlipImage ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFocusedActionIdx(2);
                                      setSelectedSlipUrl(bill.billSlipImage);
                                      setShowSlipPreviewModal(true);
                                    }}
                                    className={`h-7 px-2 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                      isFocused && focusedActionIdx === 2
                                        ? 'bg-emerald-600 text-white ring-2 ring-emerald-500 ring-offset-1 shadow-md scale-105'
                                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                                    }`}
                                    title="View Attached Bill Slip Photo (Press Enter or S)"
                                  >
                                    <Camera className="w-3.5 h-3.5" />
                                    <span>Slip</span>
                                    {isFocused && focusedActionIdx === 2 ? (
                                      <kbd className="text-[9px] font-mono bg-emerald-700 text-white px-1 rounded">Enter</kbd>
                                    ) : isFocused ? (
                                      <span className="text-[9px] font-mono opacity-70">S</span>
                                    ) : null}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFocusedActionIdx(2);
                                      setAttachingBillId(bill.id);
                                      tableSlipAttachRef.current?.click();
                                    }}
                                    className={`h-7 px-2 font-medium rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                      isFocused && focusedActionIdx === 2
                                        ? 'bg-slate-700 text-white ring-2 ring-slate-600 ring-offset-1 shadow-md scale-105'
                                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-dashed border-slate-300'
                                    }`}
                                    title="Attach Slip Photo (Press Enter or S)"
                                  >
                                    <Camera className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Attach</span>
                                    {isFocused && focusedActionIdx === 2 ? (
                                      <kbd className="text-[9px] font-mono bg-slate-800 text-white px-1 rounded">Enter</kbd>
                                    ) : isFocused ? (
                                      <span className="text-[9px] font-mono opacity-70">S</span>
                                    ) : null}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFocusedActionIdx(3);
                                    handleOpenInvoiceDetail(bill);
                                  }}
                                  className={`h-7 px-2 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                    isFocused && focusedActionIdx === 3
                                      ? 'bg-blue-600 text-white ring-2 ring-blue-500 ring-offset-1 shadow-md scale-105'
                                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                  }`}
                                  title="View GST Tax Invoice (Press Enter)"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View</span>
                                  {isFocused && focusedActionIdx === 3 && (
                                    <kbd className="text-[9px] font-mono bg-blue-700 text-white px-1 rounded">Enter</kbd>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFocusedActionIdx(4);
                                    setSelectedBill(bill);
                                    setShowInvoiceDetailModal(true);
                                    setTimeout(() => window.print(), 250);
                                  }}
                                  className={`h-7 px-2 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                    isFocused && focusedActionIdx === 4
                                      ? 'bg-slate-800 text-white ring-2 ring-slate-600 ring-offset-1 shadow-md scale-105'
                                      : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                                  }`}
                                  title="Print Invoice"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                  {isFocused && focusedActionIdx === 4 && (
                                    <kbd className="text-[9px] font-mono bg-slate-700 text-white px-1 rounded">Enter</kbd>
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
            )}

            {/* Tab 2: Vendor Directory Table */}
            {activeTab === 'vendors' && (
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50/95 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-20 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3 whitespace-nowrap">Supplier Name</th>
                      <th className="py-2.5 px-3 w-32 whitespace-nowrap">Category</th>
                      <th className="py-2.5 px-3 w-36 whitespace-nowrap">Contact Person</th>
                      <th className="py-2.5 px-3 w-32 whitespace-nowrap">Phone</th>
                      <th className="py-2.5 px-3 w-32 text-right whitespace-nowrap">Outstanding</th>
                      <th className="py-2.5 px-3 w-24 text-center whitespace-nowrap">Terms</th>
                      <th className="py-2.5 px-3 w-64 text-right pr-4 sticky right-0 bg-slate-50/95 backdrop-blur-xs z-30 shadow-[-6px_0_10px_-4px_rgba(0,0,0,0.06)] whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSuppliers.map((supplier, index) => {
                      const isFocused = focusedRowIdx === index;
                      return (
                        <tr
                          key={supplier.id}
                          id={`vendor-row-${index}`}
                          onClick={() => setFocusedRowIdx(index)}
                          className={`group transition-colors cursor-pointer ${
                            isFocused ? 'bg-blue-50/80 ring-2 ring-blue-500 ring-inset shadow-xs' : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                            <div className="flex items-center gap-2 whitespace-nowrap">
                              <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <Truck className="w-3.5 h-3.5" />
                              </div>
                              <span className="truncate">{supplier.name}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 font-medium whitespace-nowrap">
                            {supplier.category}
                          </td>
                          <td className="py-2.5 px-3 text-slate-800 whitespace-nowrap">
                            {supplier.contactPerson}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                            {supplier.phone}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                            <span
                              className={
                                supplier.outstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-700'
                              }
                            >
                              ₹{supplier.outstandingBalance.toLocaleString('en-IN')}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center whitespace-nowrap">
                            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                              {supplier.paymentTerms}
                            </span>
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right pr-4 sticky right-0 z-10 shadow-[-6px_0_10px_-4px_rgba(0,0,0,0.06)] whitespace-nowrap ${
                              isFocused ? 'bg-blue-50/95' : 'bg-white group-hover:bg-slate-50/95'
                            }`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setFocusedActionIdx(0);
                                  handleOpenKhata(supplier);
                                }}
                                className={`h-7 px-2.5 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                  isFocused && focusedActionIdx === 0
                                    ? 'bg-blue-600 text-white ring-2 ring-blue-500 ring-offset-1 shadow-md scale-105'
                                    : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 shadow-2xs'
                                }`}
                                title="View Vendor Khata / Ledger Statement (Press Enter or K)"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>Khata</span>
                                {isFocused && focusedActionIdx === 0 ? (
                                  <kbd className="text-[9px] font-mono bg-blue-700 text-white px-1 rounded">Enter</kbd>
                                ) : isFocused ? (
                                  <span className="text-[9px] font-mono opacity-60">K</span>
                                ) : null}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setFocusedActionIdx(1);
                                  handleOpenPayModal(null, supplier);
                                }}
                                disabled={supplier.outstandingBalance <= 0}
                                className={`h-7 px-2.5 font-bold rounded-lg text-xs flex items-center gap-1 transition-all ${
                                  supplier.outstandingBalance <= 0
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                                    : isFocused && focusedActionIdx === 1
                                    ? 'bg-indigo-600 text-white ring-2 ring-indigo-500 ring-offset-1 shadow-md scale-105 cursor-pointer'
                                    : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer shadow-2xs'
                                }`}
                                title="Settle Outstanding Balance (Press Enter or P)"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Settle</span>
                                {isFocused && focusedActionIdx === 1 && supplier.outstandingBalance > 0 ? (
                                  <kbd className="text-[9px] font-mono bg-indigo-700 text-white px-1 rounded">Enter</kbd>
                                ) : isFocused && supplier.outstandingBalance > 0 ? (
                                  <span className="text-[9px] font-mono opacity-60">P</span>
                                ) : null}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setFocusedActionIdx(2);
                                  setNewBillForm((prev) => ({ ...prev, supplierName: supplier.name }));
                                  setShowNewBillModal(true);
                                }}
                                className={`h-7 px-2 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                  isFocused && focusedActionIdx === 2
                                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-500 ring-offset-1 shadow-md scale-105'
                                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-2xs'
                                }`}
                                title="New Purchase Bill for this Vendor (Press Enter or B)"
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Bill</span>
                                {isFocused && focusedActionIdx === 2 ? (
                                  <kbd className="text-[9px] font-mono bg-emerald-700 text-white px-1 rounded">Enter</kbd>
                                ) : isFocused ? (
                                  <span className="text-[9px] font-mono opacity-60">B</span>
                                ) : null}
                              </button>
                              <a
                                href={`tel:${supplier.phone}`}
                                onClick={() => setFocusedActionIdx(3)}
                                className={`h-7 px-2 font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-all ${
                                  isFocused && focusedActionIdx === 3
                                    ? 'bg-slate-800 text-white ring-2 ring-slate-600 ring-offset-1 shadow-md scale-105'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                }`}
                                title="Call Vendor (Press Enter)"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                                {isFocused && focusedActionIdx === 3 && (
                                  <kbd className="text-[9px] font-mono bg-slate-700 text-white px-1 rounded">Enter</kbd>
                                )}
                              </a>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Hidden Input for Direct Table-Row Bill Slip Photo Upload */}
            <input
              type="file"
              accept="image/*"
              ref={tableSlipAttachRef}
              onChange={handleTableSlipUpload}
              className="hidden"
            />

            {/* Desktop Bottom Telemetry Strip & Keyboard Guide - 100% MOUSE-FREE */}
            <div className="p-2 border-t border-slate-200 bg-slate-900 text-white flex items-center justify-between text-xs flex-shrink-0">
              <span className="text-slate-300 font-mono text-[11px]">
                Showing <b className="text-white font-bold">{activeTab === 'bills' ? filteredBills.length : filteredSuppliers.length}</b> records • Row <b className="text-emerald-400 font-bold">{focusedRowIdx + 1}</b> selected
              </span>
              <div className="flex items-center gap-2.5 text-[11px] font-mono flex-wrap">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold text-slate-200">↑/↓</kbd>
                  <span className="text-slate-300">Row</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold text-slate-200">←/→</kbd>
                  <span className="text-slate-300">Action</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-blue-600/30 border border-blue-500 font-bold text-blue-300">Enter</kbd>
                  <span className="text-blue-200 font-bold">Execute</span>
                </span>
                {activeTab === 'vendors' && (
                  <>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded bg-blue-600/30 border border-blue-500 font-bold text-blue-300">K</kbd>
                      <span className="text-blue-200">Khata</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded bg-indigo-600/30 border border-indigo-500 font-bold text-indigo-300">P</kbd>
                      <span className="text-indigo-200">Settle</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded bg-emerald-600/30 border border-emerald-500 font-bold text-emerald-300">B</kbd>
                      <span className="text-emerald-200">Bill</span>
                    </span>
                  </>
                )}
                {activeTab === 'bills' && (
                  <>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded bg-indigo-600/30 border border-indigo-500 font-bold text-indigo-300">P</kbd>
                      <span className="text-indigo-200">Pay</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded bg-rose-600/30 border border-rose-500 font-bold text-rose-300">R</kbd>
                      <span className="text-rose-200">Return</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <kbd className="px-1.5 py-0.5 rounded bg-emerald-600/30 border border-emerald-500 font-bold text-emerald-300">S</kbd>
                      <span className="text-emerald-200">Slip</span>
                    </span>
                  </>
                )}
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold text-slate-300">/</kbd>
                  <span className="text-slate-400">Search</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold text-slate-300">F1</kbd>
                  <span className="text-slate-400">Supplier</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold text-slate-300">F2</kbd>
                  <span className="text-slate-400">New Bill</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold text-slate-300">Alt+1/2</kbd>
                  <span className="text-slate-400">Tabs</span>
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-bold text-slate-300">Esc</kbd>
                  <span className="text-slate-400">Close</span>
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* =========================================================================
       * 2. NATIVE MOBILE APP PURCHASE & VENDOR VIEW (< 1024px)
       * ========================================================================= */}
      <div className="lg:hidden flex flex-col min-h-screen w-full max-w-full overflow-x-hidden bg-[#f8fafc] text-slate-900 select-none pb-20">
        <MobileHeroSection
          title="Purchase & Ledger"
          subtitle={`${metrics.pendingBills} Pending • Dues: ${metrics.totalOutstanding}`}
          badgeText={`${metrics.pendingBills} Pending`}
          badgeColor="bg-emerald-100 text-emerald-800"
          icon={ShoppingCart}
          onBack={() => navigate('/dashboard')}
          actions={
            <div className="grid grid-cols-2 gap-1.5 w-full">
              <button
                type="button"
                onClick={() => setShowNewBillModal(true)}
                className="h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-98 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ New Bill (F2)</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenPayModal()}
                className="h-8 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-98 transition-all"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Pay Vendor (F3)</span>
              </button>
            </div>
          }
        />

        {/* Content Body */}
        <div className="p-3 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-rose-50/70 p-2 rounded-xl border border-rose-200">
              <span className="text-[10px] font-bold text-rose-700 uppercase tracking-wider block">Total Dues</span>
              <p className="text-base font-bold text-rose-950 font-mono mt-0.5">{metrics.totalOutstanding}</p>
            </div>
            <div className="bg-slate-50 p-2 rounded-xl border border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Active Vendors</span>
              <p className="text-base font-bold text-slate-900 font-mono mt-0.5">{metrics.activeVendors}</p>
            </div>
            <div className="bg-emerald-50/70 p-2 rounded-xl border border-emerald-200">
              <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Purchases (Month)</span>
              <p className="text-base font-bold text-emerald-950 font-mono mt-0.5">{metrics.totalPurchases}</p>
            </div>
            <div className="bg-amber-50/70 p-2 rounded-xl border border-amber-200">
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider block">Pending Bills</span>
              <p className="text-base font-bold text-amber-900 font-mono mt-0.5">{metrics.pendingBills}</p>
            </div>
          </div>

          {/* Instant Search Bar */}
          <div className="relative flex items-center w-full h-8.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bill #, supplier name, invoice ref..."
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

          {/* Contained View Switcher (2 Tabs) */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold text-center">
            <button
              type="button"
              onClick={() => setActiveTab('bills')}
              className={`py-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'bills' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-600'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Bills &amp; Inward ({bills.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('vendors')}
              className={`py-1.5 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'vendors' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-600'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Vendors ({suppliers.length})</span>
            </button>
          </div>

          {/* Status Filter for Bills on Mobile */}
          {activeTab === 'bills' && (
            <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl text-[11px] font-bold text-center">
              {['All', 'Unpaid', 'Paid', 'Overdue'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setBillStatusFilter(st)}
                  className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                    billStatusFilter === st
                      ? 'bg-white text-slate-900 shadow-2xs font-bold border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tab 1: Mobile Bills Feed */}
        {activeTab === 'bills' && (
          <div className="flex flex-col space-y-3 w-full max-w-full overflow-x-hidden px-3">
            {filteredBills.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400">
                <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-bold text-slate-700">No purchase bills found</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Try changing filters or add a new inward bill.</p>
              </div>
            ) : (
              filteredBills.map((bill) => (
                <div
                  key={bill.id}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div>
                      <span className="font-mono text-xs font-bold text-blue-700">{bill.id}</span>
                      <p className="font-mono text-[10px] text-slate-400">Ref: {bill.invoiceRef}</p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                        bill.paymentStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-300'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          bill.paymentStatus === 'Paid' ? 'bg-emerald-600' : 'bg-amber-600'
                        }`}
                      />
                      <span>{bill.paymentStatus}</span>
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="font-bold text-slate-900 text-xs truncate">{bill.supplierName}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Date: {bill.billDate}</span>
                      <span className="font-mono font-bold text-slate-800">
                        {bill.items?.length || 0} line items
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-mono">Grand Total</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">
                        ₹{bill.grandTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {bill.paymentStatus !== 'Paid' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenPayModal(bill);
                          }}
                          className="h-7 px-3 bg-indigo-600 text-white font-bold rounded-lg text-xs flex items-center gap-1"
                        >
                          <CreditCard className="w-3 h-3" />
                          <span>Pay</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenInvoiceDetail(bill);
                        }}
                        className="h-7 px-2.5 bg-slate-100 text-slate-700 font-bold rounded-lg text-xs"
                      >
                        View
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Mobile Vendors Feed */}
        {activeTab === 'vendors' && (
          <div className="flex flex-col space-y-3 w-full max-w-full overflow-x-hidden px-3">
            {filteredSuppliers.map((supplier) => (
              <div
                key={supplier.id}
                className="bg-white rounded-2xl border border-slate-200 p-3.5 space-y-3 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 text-xs truncate">{supplier.name}</h4>
                    <p className="text-[11px] text-slate-500 font-medium">{supplier.category}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">GSTIN: {supplier.gstin}</p>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full shrink-0">
                    {supplier.paymentTerms}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2 rounded-xl border border-slate-100 text-center">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Outstanding Due</span>
                    <p
                      className={`font-mono font-bold text-sm mt-0.5 ${
                        supplier.outstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      ₹{supplier.outstandingBalance.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="border-l border-slate-200/80">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Credit Limit</span>
                    <p className="font-mono font-bold text-sm text-slate-800 mt-0.5">
                      ₹{supplier.creditLimit.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleOpenKhata(supplier)}
                    className="h-8 px-2 bg-blue-50 text-blue-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer border border-blue-200"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Khata</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenPayModal(null, supplier)}
                    disabled={supplier.outstandingBalance <= 0}
                    className={`h-8 px-2 font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors ${
                      supplier.outstandingBalance <= 0
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer shadow-xs'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Pay</span>
                  </button>
                  <a
                    href={`tel:${supplier.phone}`}
                    className="h-8 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-slate-600" />
                    <span>Call</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* =========================================================================
       * STEP 3: PROFESSIONAL GST PURCHASE INVOICE VIEWER & SINGLE-PAGE PRINT ENGINE
       * ========================================================================= */}
      {showInvoiceDetailModal && selectedBill && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150"
          onClick={() => setShowInvoiceDetailModal(false)}
        >
          <div
            className="max-w-3xl w-full bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-h-[92vh] my-auto animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Window Top Header (no-print) */}
            <div className="no-print px-5 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold">
                  <FileText className="w-4 h-4 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight leading-tight flex items-center gap-2">
                    <span>GST Purchase Tax Invoice</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700">
                      {selectedBill.id}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Vendor: {selectedBill.supplierName} • Ref: {selectedBill.invoiceRef}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
                  title="Print Single-Page Tax Invoice (Ctrl+P / F5)"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Invoice (F5)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowInvoiceDetailModal(false)}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Printable Invoice Content Body */}
            <div className="p-6 space-y-4 text-xs overflow-y-auto flex-1 bg-white">
              <div id="printable-purchase-invoice" className="bg-white space-y-4">
                {/* 1. Authentic GST Header Banner */}
                <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold tracking-widest text-emerald-700 uppercase font-mono block">
                      TAX INVOICE • PURCHASE &amp; INWARD GRN
                    </span>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                      {currentInvoiceSupplier?.name || selectedBill.supplierName}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {currentInvoiceSupplier?.location}, {currentInvoiceSupplier?.city}, {currentInvoiceSupplier?.state}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Phone: <span className="font-mono">{currentInvoiceSupplier?.phone}</span> • Email: <span className="font-mono">{currentInvoiceSupplier?.email}</span>
                    </p>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px] font-bold text-slate-800">
                      <span>SUPPLIER GSTIN:</span>
                      <span className="text-blue-700">{currentInvoiceSupplier?.gstin}</span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end">
                    <div className="text-slate-900 font-bold text-sm">ABC Grand Hotel</div>
                    <p className="text-[11px] text-slate-500 max-w-[220px]">
                      Plot 45, Commercial Enclave, MP Nagar Zone 1, Bhopal, MP 462011
                    </p>
                    <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px] font-bold text-slate-800">
                      <span>BUYER GSTIN:</span>
                      <span className="text-emerald-700">23AABCH9999M1Z8</span>
                    </div>

                    <div className="mt-2 space-y-0.5 font-mono text-[11px] text-right">
                      <div>Invoice Ref: <b className="text-slate-900">{selectedBill.invoiceRef}</b></div>
                      <div>GRN Bill No: <b className="text-blue-700">{selectedBill.id}</b></div>
                      <div>Bill Date: <b className="text-slate-800">{selectedBill.billDate}</b></div>
                      <div>Due Date: <b className="text-rose-700">{selectedBill.dueDate}</b></div>
                    </div>
                  </div>
                </div>

                {/* 2. Status Badge Strip */}
                <div className="rounded-xl border p-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    {selectedBill.paymentStatus === 'Paid' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    )}
                    <span className="font-bold">
                      {selectedBill.paymentStatus === 'Paid' ? 'TAX INVOICE SETTLED (PAID)' : 'CREDIT PURCHASE (PAYMENT PENDING)'}
                    </span>
                    {selectedBill.paymentMode && (
                      <span className="text-slate-500 font-medium">• Via {selectedBill.paymentMode}</span>
                    )}
                    {selectedBill.paidDate && (
                      <span className="text-slate-500 font-medium">• Settled on {selectedBill.paidDate}</span>
                    )}
                  </div>
                  <div className="font-mono text-xs">
                    <span className="text-slate-500 mr-1.5">Outstanding on Bill:</span>
                    <b className={selectedBill.paymentStatus === 'Paid' ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                      ₹{Math.max(0, selectedBill.grandTotal - (selectedBill.paidAmount || 0)).toLocaleString('en-IN')}
                    </b>
                  </div>
                </div>

                {/* 3. Itemized Purchase Table */}
                <div className="border border-slate-300 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-100 text-[10px] font-bold text-slate-700 uppercase border-b border-slate-300">
                      <tr>
                        <th className="py-2 px-2.5 w-8 text-center border-r border-slate-200">#</th>
                        <th className="py-2 px-3 border-r border-slate-200">Item Description</th>
                        <th className="py-2 px-2.5 w-16 text-center border-r border-slate-200 font-mono">HSN</th>
                        <th className="py-2 px-2.5 w-14 text-center border-r border-slate-200">Unit</th>
                        <th className="py-2 px-2.5 w-14 text-right border-r border-slate-200 font-mono">Qty</th>
                        <th className="py-2 px-3 w-20 text-right border-r border-slate-200 font-mono">Rate (₹)</th>
                        <th className="py-2 px-3 w-24 text-right border-r border-slate-200 font-mono">Taxable Amt</th>
                        <th className="py-2 px-2 w-16 text-center border-r border-slate-200 font-mono">GST %</th>
                        <th className="py-2 px-2.5 w-20 text-right border-r border-slate-200 font-mono">Tax Amt</th>
                        <th className="py-2 px-3 w-24 text-right font-mono font-bold">Total (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-sans">
                      {selectedBill.items?.map((it, idx) => {
                        const taxable = (parseFloat(it.qty) || 0) * (parseFloat(it.rate) || 0);
                        const taxAmt = (taxable * (parseFloat(it.gstPct) || 0)) / 100;
                        const total = taxable + taxAmt;
                        return (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="py-2 px-2.5 text-center text-slate-500 border-r border-slate-200 font-mono">
                              {idx + 1}
                            </td>
                            <td className="py-2 px-3 font-semibold text-slate-900 border-r border-slate-200">
                              {it.name}
                            </td>
                            <td className="py-2 px-2.5 text-center font-mono text-slate-600 border-r border-slate-200 text-[11px]">
                              {it.hsn || '9963'}
                            </td>
                            <td className="py-2 px-2.5 text-center text-slate-600 border-r border-slate-200">
                              {it.unit || 'Kg'}
                            </td>
                            <td className="py-2 px-2.5 text-right font-mono font-semibold text-slate-800 border-r border-slate-200">
                              {it.qty}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-slate-700 border-r border-slate-200">
                              ₹{parseFloat(it.rate).toFixed(2)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono text-slate-800 border-r border-slate-200">
                              ₹{taxable.toFixed(2)}
                            </td>
                            <td className="py-2 px-2 text-center font-mono text-slate-600 border-r border-slate-200">
                              {it.gstPct}%
                            </td>
                            <td className="py-2 px-2.5 text-right font-mono text-slate-600 border-r border-slate-200">
                              ₹{taxAmt.toFixed(2)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                              ₹{total.toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* 4. Tax Summary & Totals Split */}
                <div className="grid grid-cols-2 gap-4 pt-1">
                  {/* Left Column: Words & Signatures */}
                  <div className="space-y-3 flex flex-col justify-between">
                    <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Invoice Amount in Words:
                      </span>
                      <p className="font-bold text-slate-900 text-xs italic leading-snug">
                        {numberToIndianWords(selectedBill.grandTotal)}
                      </p>
                    </div>

                    {selectedBill.notes && (
                      <div className="text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">Notes / Remarks: </span>
                        <span>{selectedBill.notes}</span>
                      </div>
                    )}

                    <div className="pt-8 border-t border-dashed border-slate-300 text-center sm:text-left">
                      <p className="text-xs font-bold text-slate-800">For ABC Grand Hotel</p>
                      <p className="text-[10px] text-slate-500 font-medium">Store Incharge / Accounts Manager</p>
                      <p className="text-[9px] text-slate-400 font-mono mt-0.5">Authorized Signatory &amp; Goods Inward Stamp</p>
                    </div>
                  </div>

                  {/* Right Column: Financial Breakdown */}
                  <div className="p-3.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs space-y-1.5 text-slate-700">
                    <div className="flex justify-between">
                      <span>Subtotal (Taxable Value):</span>
                      <span className="font-bold text-slate-900">₹{selectedBill.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>CGST (Central Tax 2.5%):</span>
                      <span>₹{(selectedBill.taxGst / 2).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>SGST (State Tax 2.5%):</span>
                      <span>₹{(selectedBill.taxGst / 2).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-200">
                      <span>Total GST Tax:</span>
                      <span>₹{selectedBill.taxGst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-1.5 border-t-2 border-slate-900 font-bold text-sm text-slate-900">
                      <span>Grand Total Amount:</span>
                      <span className="text-emerald-700">₹{selectedBill.grandTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-200 text-[11px]">
                      <span>Amount Paid:</span>
                      <span>₹{(selectedBill.paidAmount || 0).toFixed(2)}</span>
                    </div>
                    {selectedBill.returnedAmount > 0 && (
                      <div className="flex justify-between text-rose-600 text-[11px]">
                        <span>Debit Notes (Returned Goods):</span>
                        <span>-₹{selectedBill.returnedAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-rose-700 text-xs">
                      <span>Balance Outstanding:</span>
                      <span>₹{Math.max(0, selectedBill.grandTotal - (selectedBill.returnedAmount || 0) - (selectedBill.paidAmount || 0)).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* 5. Goods Returned / Debit Notes Section (if any) */}
                {selectedBill.returns && selectedBill.returns.length > 0 && (
                  <div className="border border-rose-200 bg-rose-50/40 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-rose-900 font-bold">
                      <span className="flex items-center gap-1.5 text-xs">
                        <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                        <span>Goods Return / Debit Notes ({selectedBill.returns.length})</span>
                      </span>
                      <span className="font-mono text-xs text-rose-700">
                        Total Deducted: -₹{selectedBill.returnedAmount?.toFixed(2)}
                      </span>
                    </div>
                    <div className="border border-rose-200 rounded-lg overflow-hidden bg-white">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-rose-100/70 text-rose-900 font-bold uppercase text-[9px]">
                          <tr>
                            <th className="py-1 px-2">DN #</th>
                            <th className="py-1 px-2">Date</th>
                            <th className="py-1 px-2">Item Returned</th>
                            <th className="py-1 px-2 text-right">Qty</th>
                            <th className="py-1 px-2">Reason</th>
                            <th className="py-1 px-2 text-right">Debit Amt</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-rose-100 font-mono">
                          {selectedBill.returns.map((rn, rIdx) => (
                            <tr key={rIdx}>
                              <td className="py-1 px-2 font-bold text-rose-800">{rn.id}</td>
                              <td className="py-1 px-2 text-slate-600">{rn.date}</td>
                              <td className="py-1 px-2 font-sans font-semibold text-slate-900">{rn.itemName}</td>
                              <td className="py-1 px-2 text-right text-slate-800">{rn.qty} {rn.unit}</td>
                              <td className="py-1 px-2 font-sans text-rose-700 text-[10px]">
                                {(rn.reason || '').replace(/\s*\([\u0900-\u097F\s\/]+\)/g, '').replace(/[\u0900-\u097F]+/g, '').trim()}
                              </td>
                              <td className="py-1 px-2 text-right font-bold text-rose-700">₹{rn.amount?.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 6. Payment & Installments Log (Part-Payments) */}
                {selectedBill.payments && selectedBill.payments.length > 0 && (
                  <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between text-emerald-900 font-bold text-xs">
                      <span className="flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Payment History &amp; Installments ({selectedBill.payments.length})</span>
                      </span>
                      <span className="font-mono text-emerald-700">
                        Paid: ₹{selectedBill.paidAmount?.toFixed(2)}
                      </span>
                    </div>
                    <div className="border border-emerald-200 rounded-lg overflow-hidden bg-white">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-emerald-100/70 text-emerald-900 font-bold uppercase text-[9px]">
                          <tr>
                            <th className="py-1 px-2">Receipt / Pay ID</th>
                            <th className="py-1 px-2">Date</th>
                            <th className="py-1 px-2">Mode</th>
                            <th className="py-1 px-2">Reference / Note</th>
                            <th className="py-1 px-2 text-right">Amount (₹)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-emerald-100 font-mono">
                          {selectedBill.payments.map((p, pIdx) => (
                            <tr key={pIdx}>
                              <td className="py-1 px-2 font-bold text-emerald-800">{p.id}</td>
                              <td className="py-1 px-2 text-slate-600">{p.date}</td>
                              <td className="py-1 px-2 font-sans font-semibold text-slate-800">{p.mode}</td>
                              <td className="py-1 px-2 font-sans text-slate-600 text-[10px]">{p.referenceNote || '—'}</td>
                              <td className="py-1 px-2 text-right font-bold text-emerald-700">₹{parseFloat(p.amount).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 7. Physical Bill Slip Photo Section */}
                <div className="border border-slate-200 bg-slate-50 p-3 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-slate-600">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">Physical Bill Slip / Receipt Photo</span>
                      <span className="text-[10px] text-slate-500">
                        {selectedBill.billSlipImage ? 'Physical slip photo attached to this invoice.' : 'No paper slip attached yet.'}
                      </span>
                    </div>
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    ref={invoiceSlipAttachRef}
                    onChange={handleAttachSlipToCurrentBill}
                    className="hidden"
                  />

                  <div className="flex items-center gap-2">
                    {selectedBill.billSlipImage ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSlipUrl(selectedBill.billSlipImage);
                          setShowSlipPreviewModal(true);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer shadow-2xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Slip Photo</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => invoiceSlipAttachRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-300 flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{selectedBill.billSlipImage ? 'Replace Slip' : 'Attach Slip Photo'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions Footer Strip (no-print) */}
            <div className="no-print p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-500 font-mono hidden sm:inline-block">
                Press <b>F5</b> to Print • <b>Enter / P</b> to Pay • <b>R</b> to Return • <b>Esc</b> to Close
              </span>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowInvoiceDetailModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 sm:flex-initial cursor-pointer transition-all text-xs"
                >
                  Close (Esc)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowInvoiceDetailModal(false);
                    handleOpenReturnModal(selectedBill);
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-bold flex-1 sm:flex-initial cursor-pointer transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                  title="Return Items / Debit Note (Press R)"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Return Items (R)</span>
                </button>

                {selectedBill.paymentStatus !== 'Paid' && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowInvoiceDetailModal(false);
                      handleOpenPayModal(selectedBill);
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex-1 sm:flex-initial cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                    title="Pay / Part-Payment (Press Enter or P)"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Pay Bill (Enter / P)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex-1 sm:flex-initial cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                  title="Print Invoice (Press F5)"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Invoice (F5)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 1: NEW PURCHASE INWARD BILL (F2)
       * ========================================================================= */}
      {showNewBillModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setShowNewBillModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    New Purchase Bill (Inward Stock)
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Generate GRN invoice &amp; credit ledger entry
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNewBillModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePurchaseBill} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Select Supplier <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={newBillForm.supplierName}
                    onChange={(val) => setNewBillForm({ ...newBillForm, supplierName: val })}
                    options={suppliers.map((s) => s.name)}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Invoice Ref # <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={newBillForm.invoiceRef}
                    onChange={(e) => setNewBillForm({ ...newBillForm, invoiceRef: e.target.value })}
                    placeholder="e.g. INV-2026-9041"
                    className="w-full text-xs font-mono font-bold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Bill Date</label>
                  <input
                    type="date"
                    required
                    value={newBillForm.billDate}
                    onChange={(e) => setNewBillForm({ ...newBillForm, billDate: e.target.value })}
                    className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={newBillForm.dueDate}
                    onChange={(e) => setNewBillForm({ ...newBillForm, dueDate: e.target.value })}
                    className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Department / Cost Center <span className="text-rose-500">*</span>
                  </label>
                  <MoliaanSelect
                    value={newBillForm.department}
                    onChange={(val) => setNewBillForm({ ...newBillForm, department: val })}
                    options={HOTEL_DEPARTMENTS}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Bill Slip Photo (Paper Receipt)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    ref={billSlipFileInputRef}
                    onChange={handleBillSlipFileChange}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => billSlipFileInputRef.current?.click()}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-300 flex items-center justify-center gap-1.5 cursor-pointer flex-1"
                    >
                      <Camera className="w-3.5 h-3.5 text-slate-600" />
                      <span>{newBillForm.billSlipImage ? 'Change Photo' : 'Upload Slip Photo'}</span>
                    </button>
                    {newBillForm.billSlipImage && (
                      <div className="relative shrink-0">
                        <img
                          src={newBillForm.billSlipImage}
                          alt="Slip Preview"
                          className="w-8 h-8 object-cover rounded-lg border border-slate-300 cursor-pointer"
                          onClick={() => {
                            setSelectedSlipUrl(newBillForm.billSlipImage);
                            setShowSlipPreviewModal(true);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setNewBillForm({ ...newBillForm, billSlipImage: '' })}
                          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Line Items List */}
              <div className="space-y-2 pt-1 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-xs">
                    Inward Line Items ({newBillForm.items.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddNewItemRow}
                    className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 cursor-pointer flex items-center gap-1"
                    title="Add Line Item (Alt+I)"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item (Alt+I)</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {newBillForm.items.map((it, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700 text-[11px]">Item #{idx + 1}</span>
                        {newBillForm.items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItemRow(idx)}
                            className="text-rose-500 hover:text-rose-700 p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="col-span-2">
                          <input
                            type="text"
                            required
                            value={it.name}
                            onChange={(e) => handleItemRowChange(idx, 'name', e.target.value)}
                            placeholder="Item Name (e.g. Basmati Rice)"
                            className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <div>
                          <input
                            type="text"
                            value={it.hsn || '9963'}
                            onChange={(e) => handleItemRowChange(idx, 'hsn', e.target.value)}
                            placeholder="HSN Code"
                            className="w-full text-xs font-mono px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="grid grid-cols-2 gap-1.5">
                          <input
                            type="number"
                            min="0.1"
                            step="0.1"
                            required
                            value={it.qty}
                            onChange={(e) => handleItemRowChange(idx, 'qty', e.target.value)}
                            placeholder="Qty"
                            className="w-full text-xs font-mono px-2 py-1.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500 text-right"
                          />
                          <MoliaanSelect
                            value={it.unit || 'Kg'}
                            onChange={(val) => handleItemRowChange(idx, 'unit', val)}
                            options={['Kg', 'Ltr', 'Pcs', 'Pack', 'Box', 'Tin', 'Bags']}
                            size="sm"
                          />
                        </div>

                        <div className="relative">
                          <span className="absolute left-2.5 top-1.5 text-xs text-slate-400 pointer-events-none">₹</span>
                          <input
                            type="number"
                            min="0"
                            step="0.5"
                            required
                            value={it.rate}
                            onChange={(e) => handleItemRowChange(idx, 'rate', e.target.value)}
                            placeholder="Rate"
                            className="w-full text-xs font-mono pl-6 pr-2 py-1.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <MoliaanSelect
                          value={String(it.gstPct || '5')}
                          onChange={(val) => handleItemRowChange(idx, 'gstPct', val)}
                          options={[
                            { value: '0', label: 'GST 0%' },
                            { value: '5', label: 'GST 5%' },
                            { value: '12', label: 'GST 12%' },
                            { value: '18', label: 'GST 18%' },
                            { value: '28', label: 'GST 28%' }
                          ]}
                          size="sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Status Option */}
              <div className="space-y-1 pt-1 border-t border-slate-100">
                <label className="font-bold text-slate-800 block">Payment Settlement</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewBillForm({ ...newBillForm, paymentStatus: 'Credit / Unpaid' })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      newBillForm.paymentStatus === 'Credit / Unpaid'
                        ? 'bg-amber-50 border-amber-300 text-amber-800 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    Credit / Unpaid (Record to Dues)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewBillForm({ ...newBillForm, paymentStatus: 'Paid' })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      newBillForm.paymentStatus === 'Paid'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    Paid Immediately (Cash / Bank)
                  </button>
                </div>
              </div>

              {/* Total Calculation Card */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs font-mono">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span>₹{newBillCalculations.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST Tax:</span>
                  <span>₹{newBillCalculations.totalGst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200 text-sm font-bold text-slate-900">
                  <span>Grand Total:</span>
                  <span className="text-emerald-700">₹{newBillCalculations.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowNewBillModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Save Purchase Bill (Ctrl+Enter / F8)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: PAY VENDOR / SETTLE BILL (F3)
       * ========================================================================= */}
      {showPayModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setShowPayModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center font-bold flex-shrink-0">
                  <CreditCard className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Settle Vendor Payment
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Clear purchase bill from cash register or bank
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Supplier / Vendor Name <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={payFormData.supplierName}
                  onChange={(val) => {
                    setPayFormData({ ...payFormData, supplierName: val });
                  }}
                  options={suppliers.map((s) => s.name)}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Payment Context & Fast Settlement Presets */}
              {(() => {
                const currentSup = suppliers.find((s) => s.name === payFormData.supplierName);
                const maxDue = payFormData.billId
                  ? Math.max(0, (selectedBill?.grandTotal || 0) - (selectedBill?.returnedAmount || 0) - (selectedBill?.paidAmount || 0))
                  : currentSup?.outstandingBalance || 0;
                return (
                  <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between text-indigo-900 font-bold">
                      <span>{payFormData.billId ? `Invoice Ref: ${selectedBill?.invoiceRef || payFormData.billId}` : `Supplier: ${payFormData.supplierName}`}</span>
                      <span className="font-mono text-rose-700 font-bold">
                        {payFormData.billId ? `Balance Due: ₹${Math.round(maxDue).toLocaleString('en-IN')}` : `Total Outstanding: ₹${Math.round(maxDue).toLocaleString('en-IN')}`}
                      </span>
                    </div>

                    {/* Quick Fast Settlement Presets */}
                    <div className="pt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Fast Settle:</span>
                      <button
                        type="button"
                        onClick={() => setPayFormData({ ...payFormData, amount: String(Math.round(maxDue)), discountWaiver: '0' })}
                        className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold text-[10px] hover:bg-indigo-100 cursor-pointer shadow-2xs"
                        title="Set 100% Full Due"
                      >
                        100% Full
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayFormData({ ...payFormData, amount: String(Math.round(maxDue * 0.5)), discountWaiver: '0' })}
                        className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold text-[10px] hover:bg-indigo-100 cursor-pointer shadow-2xs"
                        title="Set 50% Half Due"
                      >
                        50% Half
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const rounded = Math.floor(maxDue / 100) * 100;
                          const waiver = Math.max(0, Math.round(maxDue - rounded));
                          setPayFormData({ ...payFormData, amount: String(rounded), discountWaiver: waiver > 0 ? String(waiver) : '0' });
                        }}
                        className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold text-[10px] hover:bg-indigo-100 cursor-pointer shadow-2xs"
                        title="Round to nearest ₹100 and allocate change to settlement waiver"
                      >
                        Round to ₹100
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayFormData({ ...payFormData, amount: '1000' })}
                        className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-[10px] hover:bg-slate-100 cursor-pointer"
                      >
                        ₹1,000
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayFormData({ ...payFormData, amount: '5000' })}
                        className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold text-[10px] hover:bg-slate-100 cursor-pointer"
                      >
                        ₹5,000
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Amount and Discount Waiver Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Payment Amount (₹) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-bold text-slate-400 pointer-events-none">₹</span>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      required
                      autoFocus
                      value={payFormData.amount}
                      onChange={(e) => setPayFormData({ ...payFormData, amount: e.target.value })}
                      placeholder="Amount to pay"
                      className="w-full text-xs font-bold font-mono pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Settlement Waiver / Discount (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-xs font-bold text-slate-400 pointer-events-none">₹</span>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={payFormData.discountWaiver || ''}
                      onChange={(e) => setPayFormData({ ...payFormData, discountWaiver: e.target.value })}
                      placeholder="e.g. 10 (Round-off waiver)"
                      className="w-full text-xs font-bold font-mono pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Mode Selector */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Payment Mode <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  value={payFormData.paymentMode}
                  onChange={(val) => setPayFormData({ ...payFormData, paymentMode: val })}
                  options={[
                    'Cash Register (F12)',
                    'UPI / QR Code Scan',
                    'Bank Transfer (NEFT / IMPS)',
                    'Cheque Payment',
                    'Corporate Credit Card'
                  ]}
                  size="md"
                  className="w-full"
                />
              </div>

              {/* Dynamic Instant UPI QR Code Generator for Fast-Tracking */}
              {payFormData.paymentMode === 'UPI / QR Code Scan' && (
                <div className="p-3 bg-emerald-50/80 border border-emerald-300 rounded-xl flex items-center gap-3.5 animate-in fade-in duration-150">
                  <div className="w-20 h-20 bg-white p-1 rounded-lg border border-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
                    <svg className="w-full h-full text-slate-800" viewBox="0 0 100 100" fill="currentColor">
                      <rect x="5" y="5" width="28" height="28" rx="2" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="12" y="12" width="14" height="14" />
                      <rect x="67" y="5" width="28" height="28" rx="2" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="74" y="12" width="14" height="14" />
                      <rect x="5" y="67" width="28" height="28" rx="2" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="12" y="74" width="14" height="14" />
                      <rect x="42" y="10" width="8" height="8" />
                      <rect x="52" y="22" width="8" height="8" />
                      <rect x="42" y="34" width="12" height="6" />
                      <rect x="10" y="44" width="6" height="12" />
                      <rect x="25" y="48" width="12" height="6" />
                      <rect x="44" y="48" width="12" height="12" />
                      <rect x="62" y="44" width="8" height="8" />
                      <rect x="76" y="42" width="14" height="8" />
                      <rect x="44" y="68" width="8" height="16" />
                      <rect x="58" y="74" width="14" height="6" />
                      <rect x="78" y="68" width="12" height="12" />
                      <rect x="68" y="86" width="14" height="6" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                      <QrCode className="w-4 h-4 text-emerald-600" />
                      <span>Instant UPI QR Settlement</span>
                    </div>
                    <p className="text-[11px] text-slate-700 font-mono mt-0.5 truncate">
                      UPI ID: {suppliers.find((s) => s.name === payFormData.supplierName)?.upiId || `${payFormData.supplierName.toLowerCase().replace(/[^a-z0-9]/g, '')}@okaxis`}
                    </p>
                    <p className="text-sm font-bold text-emerald-950 font-mono mt-0.5">
                      ₹{parseFloat(payFormData.amount || '0').toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Scan with Google Pay, PhonePe, Paytm or BHIM to pay instantly.
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Reference / UTR / Remarks
                </label>
                <input
                  type="text"
                  value={payFormData.referenceNote}
                  onChange={(e) => setPayFormData({ ...payFormData, referenceNote: e.target.value })}
                  placeholder="e.g. UTR-9921448 or Cash voucher #CV-109"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800"
                />
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  disabled={!parseFloat(payFormData.amount) || parseFloat(payFormData.amount) <= 0}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Confirm Settlement (Ctrl+Enter / F8)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 4: GOODS RETURN / DEBIT NOTE
       * ========================================================================= */}
      {showReturnModal && selectedBillForReturn && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setShowReturnModal(false)}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-rose-950 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center font-bold flex-shrink-0">
                  <RotateCcw className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight flex items-center gap-2">
                    <span>Goods Return / Debit Note</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-900 text-rose-300 border border-rose-700">
                      DN-{selectedBillForReturn.id}
                    </span>
                  </h3>
                  <p className="text-xs text-rose-200 mt-0.5">
                    Return spoiled/damaged items and deduct from vendor dues
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReturnModal(false)}
                className="text-rose-300 hover:text-white p-1 rounded-lg hover:bg-rose-900/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDebitNote} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl space-y-1">
                <div className="flex justify-between font-mono text-[11px] text-rose-900">
                  <span>Vendor: <b>{selectedBillForReturn.supplierName}</b></span>
                  <span>Bill Ref: <b>{selectedBillForReturn.invoiceRef}</b></span>
                </div>
                <div className="text-[11px] text-rose-700">
                  Amount deducted will directly reduce the outstanding balance of this vendor.
                </div>
              </div>

              {/* Select Item to Return */}
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Select Item to Return <span className="text-rose-500">*</span>
                </label>
                <select
                  value={returnForm.itemIndex}
                  onChange={(e) => setReturnForm({ ...returnForm, itemIndex: parseInt(e.target.value) || 0 })}
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800 font-medium"
                >
                  {selectedBillForReturn.items?.map((it, idx) => (
                    <option key={idx} value={idx}>
                      {it.name} — Billed: {it.qty} {it.unit} @ ₹{it.rate} (GST {it.gstPct}%)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Return Quantity <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max={selectedBillForReturn.items?.[returnForm.itemIndex]?.qty || 999}
                    required
                    autoFocus
                    value={returnForm.returnQty}
                    onChange={(e) => setReturnForm({ ...returnForm, returnQty: e.target.value })}
                    className="w-full text-xs font-mono font-bold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-900"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Max: {selectedBillForReturn.items?.[returnForm.itemIndex]?.qty || 0} {selectedBillForReturn.items?.[returnForm.itemIndex]?.unit}
                  </span>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Reason for Return <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={returnForm.reason}
                    onChange={(e) => setReturnForm({ ...returnForm, reason: e.target.value })}
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800 font-medium"
                  >
                    {RETURN_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Remark / Note (Optional)
                </label>
                <input
                  type="text"
                  value={returnForm.notes}
                  onChange={(e) => setReturnForm({ ...returnForm, notes: e.target.value })}
                  placeholder="e.g. 5kg sour milk returned to delivery boy"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800"
                />
              </div>

              {/* Debit Note Refund Preview Card */}
              {(() => {
                const curItem = selectedBillForReturn.items?.[returnForm.itemIndex] || selectedBillForReturn.items?.[0];
                const q = parseFloat(returnForm.returnQty) || 0;
                const r = parseFloat(curItem?.rate) || 0;
                const g = parseFloat(curItem?.gstPct) || 0;
                const sub = q * r;
                const gstAmt = (sub * g) / 100;
                const totalDebit = sub + gstAmt;
                return (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs font-mono">
                    <div className="flex justify-between text-slate-600">
                      <span>Return Taxable Value:</span>
                      <span>₹{sub.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST Reversal ({g}%):</span>
                      <span>₹{gstAmt.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-200 text-sm font-bold text-rose-700">
                      <span>Total Debit Note Amount:</span>
                      <span>₹{totalDebit.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })()}

              <div className="flex items-center gap-3 pt-2 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowReturnModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                  <span>Issue Debit Note (Ctrl+Enter / F8)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 5: VENDOR KHATA / PASSBOOK STATEMENT
       * ========================================================================= */}
      {showKhataModal && selectedKhataSupplier && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-150"
          onClick={() => setShowKhataModal(false)}
        >
          <div
            className="max-w-4xl w-full bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden max-h-[92vh] my-auto animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar (no-print) */}
            <div className="no-print px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight leading-tight flex items-center gap-2">
                    <span>Vendor Khata &amp; Ledger Passbook</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-700">
                      {selectedKhataSupplier.name}
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Category: {selectedKhataSupplier.category} • GSTIN: {selectedKhataSupplier.gstin}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const supBills = bills.filter((b) => b.supplierName === selectedKhataSupplier.name);
                    handleShareKhataWhatsApp(selectedKhataSupplier, supBills, selectedKhataSupplier.outstandingBalance);
                  }}
                  className="h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
                  title="Share Khata Statement on WhatsApp (Press W)"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp (W)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowKhataModal(false);
                    handleOpenPayModal(null, selectedKhataSupplier);
                  }}
                  className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
                  title="Settle Outstanding Balance (Press P)"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Settle (P)</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="h-8 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
                  title="Print Statement (A4 / Press F5)"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print (F5)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowKhataModal(false)}
                  className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  title="Close (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Printable Statement Body */}
            <div className="p-6 space-y-4 text-xs overflow-y-auto flex-1 bg-white">
              <div id="printable-khata-statement" className="bg-white space-y-4">
                {/* Statement Header */}
                <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold tracking-widest text-blue-700 uppercase font-mono block">
                      STATEMENT OF ACCOUNT • VENDOR KHATA
                    </span>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight mt-0.5">
                      {selectedKhataSupplier.name}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {selectedKhataSupplier.location}, {selectedKhataSupplier.city}, {selectedKhataSupplier.state}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Phone: <span className="font-mono">{selectedKhataSupplier.phone}</span> • GSTIN: <span className="font-mono text-blue-700 font-bold">{selectedKhataSupplier.gstin}</span>
                    </p>
                  </div>

                  <div className="text-right flex flex-col items-end">
                    <div className="text-slate-900 font-bold text-sm">ABC Grand Hotel</div>
                    <p className="text-[11px] text-slate-500 max-w-[220px]">
                      Plot 45, Commercial Enclave, MP Nagar Zone 1, Bhopal, MP 462011
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Statement Date: <b>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</b>
                    </p>
                  </div>
                </div>

                {/* Khata Metrics Summary Row */}
                {(() => {
                  const supplierBills = bills.filter((b) => b.supplierName === selectedKhataSupplier.name);
                  const totalPurchases = supplierBills.reduce((acc, b) => acc + (b.grandTotal || 0), 0);
                  const totalPaid = supplierBills.reduce((acc, b) => acc + (b.paidAmount || 0), 0);
                  const totalReturns = supplierBills.reduce((acc, b) => acc + (b.returnedAmount || 0), 0);
                  const netDue = selectedKhataSupplier.outstandingBalance;

                  return (
                    <div className="grid grid-cols-4 gap-2.5">
                      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                        <span className="text-[10px] text-slate-500 font-bold uppercase block">Total Purchases</span>
                        <p className="text-base font-bold text-slate-900 font-mono mt-0.5">₹{Math.round(totalPurchases).toLocaleString('en-IN')}</p>
                      </div>
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                        <span className="text-[10px] text-emerald-700 font-bold uppercase block">Total Paid (Settled)</span>
                        <p className="text-base font-bold text-emerald-950 font-mono mt-0.5">₹{Math.round(totalPaid).toLocaleString('en-IN')}</p>
                      </div>
                      <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl">
                        <span className="text-[10px] text-rose-700 font-bold uppercase block">Debit Notes (Returns)</span>
                        <p className="text-base font-bold text-rose-950 font-mono mt-0.5">₹{Math.round(totalReturns).toLocaleString('en-IN')}</p>
                      </div>
                      <div className="p-3 bg-amber-50/70 border border-amber-300 rounded-xl">
                        <span className="text-[10px] text-amber-800 font-bold uppercase block">Current Due (Balance)</span>
                        <p className="text-base font-bold text-amber-950 font-mono mt-0.5">₹{Math.round(netDue).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  );
                })()}

                {/* Ledger Transactions Table */}
                <div className="border border-slate-300 rounded-xl overflow-hidden shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-100 text-[10px] font-bold text-slate-700 uppercase border-b border-slate-300">
                      <tr>
                        <th className="py-2.5 px-3 w-28 whitespace-nowrap">Date</th>
                        <th className="py-2.5 px-3 w-32 whitespace-nowrap">Type</th>
                        <th className="py-2.5 px-3 w-32 whitespace-nowrap">Reference #</th>
                        <th className="py-2.5 px-3 whitespace-nowrap">Description / Line Items</th>
                        <th className="py-2.5 px-3 w-28 text-right whitespace-nowrap">Debit (Purchase)</th>
                        <th className="py-2.5 px-3 w-28 text-right whitespace-nowrap">Credit (Settled)</th>
                        <th className="py-2.5 px-3 w-32 text-right font-bold whitespace-nowrap">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-sans">
                      {(() => {
                        const supBills = bills.filter((b) => b.supplierName === selectedKhataSupplier.name);
                        let runningBal = 0;
                        const entries = [];

                        supBills.forEach((b) => {
                          runningBal += b.grandTotal;
                          entries.push({
                            date: b.billDate,
                            type: 'Purchase',
                            ref: b.id,
                            desc: `${b.items?.map((it) => it.name).join(', ') || 'Inward goods'} (Dept: ${b.department || 'F&B'})`,
                            debit: b.grandTotal,
                            credit: 0,
                            balance: runningBal
                          });

                          // Returns
                          b.returns?.forEach((r) => {
                            runningBal -= r.amount;
                            entries.push({
                              date: r.date,
                              type: 'Return',
                              ref: r.id,
                              desc: `Debit Note: ${r.qty} ${r.unit} ${r.itemName} (${r.reason})`,
                              debit: 0,
                              credit: r.amount,
                              balance: runningBal
                            });
                          });

                          // Payments
                          b.payments?.forEach((p) => {
                            runningBal -= p.amount;
                            entries.push({
                              date: p.date,
                              type: 'Payment',
                              ref: p.id,
                              desc: p.referenceNote ? `${p.referenceNote} • via ${p.mode}` : `Payment settled via ${p.mode}`,
                              debit: 0,
                              credit: p.amount,
                              balance: runningBal
                            });
                          });
                        });

                        if (entries.length === 0) {
                          return (
                            <tr>
                              <td colSpan="7" className="py-8 text-center text-slate-400">
                                No transaction entries found for this supplier.
                              </td>
                            </tr>
                          );
                        }

                        return entries.map((entry, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/70 border-b border-slate-100 transition-colors h-10">
                            <td className="py-2.5 px-3 align-middle text-slate-700 font-mono font-semibold whitespace-nowrap">
                              {entry.date}
                            </td>
                            <td className="py-2.5 px-3 align-middle whitespace-nowrap">
                              {entry.type === 'Purchase' && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                                  <FileText className="w-3 h-3 text-blue-600 shrink-0" />
                                  <span>Purchase</span>
                                </span>
                              )}
                              {entry.type === 'Return' && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
                                  <RotateCcw className="w-3 h-3 text-rose-600 shrink-0" />
                                  <span>Return (DN)</span>
                                </span>
                              )}
                              {entry.type === 'Payment' && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                                  <CreditCard className="w-3 h-3 text-emerald-600 shrink-0" />
                                  <span>Payment</span>
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 align-middle font-mono font-bold text-slate-800 whitespace-nowrap">
                              {entry.ref}
                            </td>
                            <td className="py-2.5 px-3 align-middle text-slate-600 max-w-sm truncate whitespace-nowrap font-medium" title={entry.desc}>
                              {entry.desc}
                            </td>
                            <td className="py-2.5 px-3 align-middle text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                              {entry.debit > 0 ? `₹${entry.debit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
                            </td>
                            <td className="py-2.5 px-3 align-middle text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                              {entry.credit > 0 ? `₹${entry.credit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—'}
                            </td>
                            <td className="py-2.5 px-3 align-middle text-right font-mono font-black text-slate-900 whitespace-nowrap">
                              ₹{entry.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>

                <div className="pt-4 border-t border-dashed border-slate-300 flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-[11px] text-slate-500 font-mono">
                      * Verified Computer Generated Statement • ABC Grand Hotel
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Payment Terms: {selectedKhataSupplier.paymentTerms} • Credit Limit: ₹{selectedKhataSupplier.creditLimit}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-800">Accounts Department</p>
                    <p className="text-[10px] text-slate-500">Authorized Signatory</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions Strip */}
            <div className="no-print p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <span className="text-xs text-slate-500 font-mono">
                Click WhatsApp to share current ledger or Settle to record payment
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowKhataModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 cursor-pointer text-xs"
                >
                  Close (Esc)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowKhataModal(false);
                    handleOpenPayModal(null, selectedKhataSupplier);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer text-xs flex items-center gap-1.5 shadow-xs"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Make Payment to Vendor</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 6: BILL SLIP PHOTO LIGHTBOX PREVIEW
       * ========================================================================= */}
      {showSlipPreviewModal && selectedSlipUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150"
          onClick={() => setShowSlipPreviewModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full flex flex-col overflow-hidden max-h-[92vh] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-bold text-white">Vendor Bill Slip / Physical Receipt Photo</span>
              </div>
              <button
                type="button"
                onClick={() => setShowSlipPreviewModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-100 flex items-center justify-center overflow-auto flex-1 min-h-[300px] max-h-[70vh]">
              <img
                src={selectedSlipUrl}
                alt="Original Bill Slip"
                className="max-w-full max-h-[65vh] object-contain rounded-xl shadow-md border border-slate-200 bg-white"
              />
            </div>
            <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-mono">Original physical paper slip uploaded by storekeeper</span>
              <button
                type="button"
                onClick={() => setShowSlipPreviewModal(false)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold cursor-pointer hover:bg-slate-800"
              >
                Close Preview (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: REGISTER NEW SUPPLIER (F1) - 100% MOUSE-FREE 2D SPATIAL CONTROLLER
       * ========================================================================= */}
      {showAddSupplierModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setShowAddSupplierModal(false)}
          onKeyDown={handleSupplierModalKeyDown}
        >
          <div
            className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Modal Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Truck className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight flex items-center gap-2">
                    <span>Add New Supplier / Vendor</span>
                    <span className="text-[10px] font-mono bg-blue-600/60 text-blue-200 px-2 py-0.5 rounded-full border border-blue-400/30">F1</span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    100% Mouse-Free ERP Master: Bank Payouts, Tax, Credit &amp; Supply Terms
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSupplierModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Keyboard Hotkey Navigation Banner */}
            <div className="bg-slate-100 border-b border-slate-200 px-5 py-1.5 flex items-center justify-between text-[11px] text-slate-600 font-mono">
              <div className="flex items-center gap-3">
                <span><b>↑/↓</b> Rows</span>
                <span><b>←/→</b> Fields</span>
                <span><b>Enter</b> Next Field</span>
              </div>
              <div className="flex items-center gap-3">
                <span><b>F8</b> Quick Save</span>
                <span><b>Esc</b> Close</span>
              </div>
            </div>

            <form onSubmit={handleSaveSupplier} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              {/* SECTION 1: SUPPLIER IDENTITY & CONTACT */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs pb-1 border-b border-slate-100">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <span>1. Supplier Identity &amp; Contact Information</span>
                </div>

                {/* Row 0: Company Name & Category */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      Company / Supplier Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      ref={(el) => (supplierRefs.current['name'] = el)}
                      type="text"
                      required
                      value={newSupplierForm.name}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, name: e.target.value })}
                      onFocus={() => handleFieldFocus(0, 0)}
                      placeholder="e.g. Kisan Mandi Hub, Amul Dairy Depot"
                      className={`w-full text-xs font-semibold px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 0 && supplierPos.col === 0
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Business Category</label>
                    <MoliaanSelect
                      ref={(el) => (supplierRefs.current['category'] = el)}
                      value={newSupplierForm.category}
                      onChange={(val) => setNewSupplierForm({ ...newSupplierForm, category: val })}
                      onFocus={() => handleFieldFocus(0, 1)}
                      options={SUPPLIER_CATEGORIES}
                      size="md"
                      className="w-full"
                      buttonClassName={supplierPos.row === 0 && supplierPos.col === 1 ? 'ring-2 ring-blue-500 border-blue-500' : ''}
                    />
                  </div>
                </div>

                {/* Row 1: Contact Person & Primary Phone */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Contact Person</label>
                    <input
                      ref={(el) => (supplierRefs.current['contactPerson'] = el)}
                      type="text"
                      value={newSupplierForm.contactPerson}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, contactPerson: e.target.value })}
                      onFocus={() => handleFieldFocus(1, 0)}
                      placeholder="e.g. Ramesh Patel (Owner / Sales Head)"
                      className={`w-full text-xs px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 1 && supplierPos.col === 0
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">
                      Primary Phone / Mobile <span className="text-rose-500">*</span>
                    </label>
                    <input
                      ref={(el) => (supplierRefs.current['phone'] = el)}
                      type="text"
                      required
                      value={newSupplierForm.phone}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, phone: e.target.value })}
                      onFocus={() => handleFieldFocus(1, 1)}
                      placeholder="+91 98201 12345"
                      className={`w-full text-xs font-mono px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 1 && supplierPos.col === 1
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>

                {/* Row 2: Alternate Phone & Email Address */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Secondary / Alternate Phone</label>
                    <input
                      ref={(el) => (supplierRefs.current['altPhone'] = el)}
                      type="text"
                      value={newSupplierForm.altPhone}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, altPhone: e.target.value })}
                      onFocus={() => handleFieldFocus(2, 0)}
                      placeholder="e.g. +91 755 2441099"
                      className={`w-full text-xs font-mono px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 2 && supplierPos.col === 0
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Email Address</label>
                    <input
                      ref={(el) => (supplierRefs.current['email'] = el)}
                      type="email"
                      value={newSupplierForm.email}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, email: e.target.value })}
                      onFocus={() => handleFieldFocus(2, 1)}
                      placeholder="vendor@example.com"
                      className={`w-full text-xs px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 2 && supplierPos.col === 1
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: TAXATION & COMPLIANCE */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs pb-1 border-b border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>2. Taxation, GSTIN &amp; Compliance</span>
                </div>

                {/* Row 3: Tax Type & GSTIN */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Tax / Vendor Type</label>
                    <MoliaanSelect
                      ref={(el) => (supplierRefs.current['vendorType'] = el)}
                      value={newSupplierForm.vendorType}
                      onChange={(val) => setNewSupplierForm({ ...newSupplierForm, vendorType: val })}
                      onFocus={() => handleFieldFocus(3, 0)}
                      options={VENDOR_TAX_TYPES}
                      size="md"
                      className="w-full"
                      buttonClassName={supplierPos.row === 3 && supplierPos.col === 0 ? 'ring-2 ring-blue-500 border-blue-500' : ''}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">GSTIN Number</label>
                    <input
                      ref={(el) => (supplierRefs.current['gstin'] = el)}
                      type="text"
                      value={newSupplierForm.gstin}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, gstin: e.target.value.toUpperCase() })}
                      onFocus={() => handleFieldFocus(3, 1)}
                      placeholder="e.g. 23AABCF1234M1Z5"
                      className={`w-full text-xs font-mono uppercase px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 3 && supplierPos.col === 1
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>

                {/* Row 4: PAN Number & Opening Balance */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">PAN Number</label>
                    <input
                      ref={(el) => (supplierRefs.current['panNumber'] = el)}
                      type="text"
                      maxLength={10}
                      value={newSupplierForm.panNumber}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, panNumber: e.target.value.toUpperCase() })}
                      onFocus={() => handleFieldFocus(4, 0)}
                      placeholder="e.g. ABCDE1234F"
                      className={`w-full text-xs font-mono uppercase px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 4 && supplierPos.col === 0
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-bold text-slate-800">Opening Balance (₹)</label>
                      <button
                        type="button"
                        onClick={() =>
                          setNewSupplierForm({
                            ...newSupplierForm,
                            openingBalanceType: newSupplierForm.openingBalanceType === 'Payable' ? 'Advance' : 'Payable'
                          })
                        }
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded cursor-pointer ${
                          newSupplierForm.openingBalanceType === 'Payable'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {newSupplierForm.openingBalanceType === 'Payable' ? 'Dues (Payable)' : 'Advance (Paid)'}
                      </button>
                    </div>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-xs text-slate-400 font-mono">₹</span>
                      <input
                        ref={(el) => (supplierRefs.current['openingBalance'] = el)}
                        type="number"
                        min="0"
                        value={newSupplierForm.openingBalance}
                        onChange={(e) => setNewSupplierForm({ ...newSupplierForm, openingBalance: e.target.value })}
                        onFocus={() => handleFieldFocus(4, 1)}
                        placeholder="0"
                        className={`w-full text-xs font-mono pl-6 pr-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                          supplierPos.row === 4 && supplierPos.col === 1
                            ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                            : 'border-slate-300'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: BANKING & PAYOUT DETAILS */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs pb-1 border-b border-slate-100">
                  <Landmark className="w-4 h-4 text-indigo-600" />
                  <span>3. Banking &amp; Direct Payout Details</span>
                </div>

                {/* Row 5: Bank Name & Account Number */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Bank Name</label>
                    <input
                      ref={(el) => (supplierRefs.current['bankName'] = el)}
                      type="text"
                      value={newSupplierForm.bankName}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, bankName: e.target.value })}
                      onFocus={() => handleFieldFocus(5, 0)}
                      placeholder="e.g. State Bank of India, HDFC"
                      className={`w-full text-xs px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 5 && supplierPos.col === 0
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Bank Account Number</label>
                    <input
                      ref={(el) => (supplierRefs.current['accountNumber'] = el)}
                      type="text"
                      value={newSupplierForm.accountNumber}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, accountNumber: e.target.value })}
                      onFocus={() => handleFieldFocus(5, 1)}
                      placeholder="e.g. 50100234123891"
                      className={`w-full text-xs font-mono px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 5 && supplierPos.col === 1
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>

                {/* Row 6: IFSC Code & UPI ID */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Bank IFSC Code</label>
                    <input
                      ref={(el) => (supplierRefs.current['ifscCode'] = el)}
                      type="text"
                      value={newSupplierForm.ifscCode}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, ifscCode: e.target.value.toUpperCase() })}
                      onFocus={() => handleFieldFocus(6, 0)}
                      placeholder="e.g. SBIN0001234"
                      className={`w-full text-xs font-mono uppercase px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 6 && supplierPos.col === 0
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">UPI ID / VPA</label>
                    <input
                      ref={(el) => (supplierRefs.current['upiId'] = el)}
                      type="text"
                      value={newSupplierForm.upiId}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, upiId: e.target.value.toLowerCase() })}
                      onFocus={() => handleFieldFocus(6, 1)}
                      placeholder="e.g. amuldairy@okhdfcbank"
                      className={`w-full text-xs font-mono px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 6 && supplierPos.col === 1
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: PAYMENT TERMS & CREDIT LIMIT */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs pb-1 border-b border-slate-100">
                  <CreditCard className="w-4 h-4 text-purple-600" />
                  <span>4. Credit Policy &amp; Commercial Terms</span>
                </div>

                {/* Row 7: Payment Terms & Credit Limit */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Payment Terms</label>
                    <MoliaanSelect
                      ref={(el) => (supplierRefs.current['paymentTerms'] = el)}
                      value={newSupplierForm.paymentTerms}
                      onChange={(val) => setNewSupplierForm({ ...newSupplierForm, paymentTerms: val })}
                      onFocus={() => handleFieldFocus(7, 0)}
                      options={PAYMENT_TERMS}
                      size="md"
                      className="w-full"
                      buttonClassName={supplierPos.row === 7 && supplierPos.col === 0 ? 'ring-2 ring-blue-500 border-blue-500' : ''}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Credit Limit (₹)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-2 text-xs text-slate-400 font-mono">₹</span>
                      <input
                        ref={(el) => (supplierRefs.current['creditLimit'] = el)}
                        type="number"
                        min="0"
                        step="1000"
                        value={newSupplierForm.creditLimit}
                        onChange={(e) => setNewSupplierForm({ ...newSupplierForm, creditLimit: e.target.value })}
                        onFocus={() => handleFieldFocus(7, 1)}
                        placeholder="50000"
                        className={`w-full text-xs font-mono pl-6 pr-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                          supplierPos.row === 7 && supplierPos.col === 1
                            ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                            : 'border-slate-300'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 5: ADDRESS & MANDI LOCATION */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs pb-1 border-b border-slate-100">
                  <MapPin className="w-4 h-4 text-rose-600" />
                  <span>5. Mandi Yard, Shop &amp; Warehouse Address</span>
                </div>

                {/* Row 8: Location & City */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Warehouse / Shop Address</label>
                    <input
                      ref={(el) => (supplierRefs.current['location'] = el)}
                      type="text"
                      value={newSupplierForm.location}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, location: e.target.value })}
                      onFocus={() => handleFieldFocus(8, 0)}
                      placeholder="e.g. APMC Wholesale Yard, Shop #14"
                      className={`w-full text-xs px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 8 && supplierPos.col === 0
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">City</label>
                    <input
                      ref={(el) => (supplierRefs.current['city'] = el)}
                      type="text"
                      value={newSupplierForm.city}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, city: e.target.value })}
                      onFocus={() => handleFieldFocus(8, 1)}
                      placeholder="e.g. Bhopal"
                      className={`w-full text-xs px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 8 && supplierPos.col === 1
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>

                {/* Row 9: State & Pincode */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-800 block mb-1">State</label>
                    <MoliaanSelect
                      ref={(el) => (supplierRefs.current['state'] = el)}
                      value={newSupplierForm.state}
                      onChange={(val) => setNewSupplierForm({ ...newSupplierForm, state: val })}
                      onFocus={() => handleFieldFocus(9, 0)}
                      options={INDIAN_STATES}
                      size="md"
                      className="w-full"
                      buttonClassName={supplierPos.row === 9 && supplierPos.col === 0 ? 'ring-2 ring-blue-500 border-blue-500' : ''}
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 block mb-1">Pincode</label>
                    <input
                      ref={(el) => (supplierRefs.current['pincode'] = el)}
                      type="text"
                      maxLength={6}
                      value={newSupplierForm.pincode}
                      onChange={(e) => setNewSupplierForm({ ...newSupplierForm, pincode: e.target.value })}
                      onFocus={() => handleFieldFocus(9, 1)}
                      placeholder="e.g. 462001"
                      className={`w-full text-xs font-mono px-3 py-2 bg-white border rounded-xl outline-none transition-all text-slate-900 ${
                        supplierPos.row === 9 && supplierPos.col === 1
                          ? 'ring-2 ring-blue-500 border-blue-500 shadow-xs'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Row 10: Action Footer Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-100 flex-shrink-0">
                <button
                  ref={(el) => (supplierRefs.current['cancelBtn'] = el)}
                  type="button"
                  onClick={() => setShowAddSupplierModal(false)}
                  onFocus={() => handleFieldFocus(10, 0)}
                  className={`px-4 py-2.5 rounded-xl border font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs ${
                    supplierPos.row === 10 && supplierPos.col === 0
                      ? 'ring-2 ring-slate-600 bg-slate-100 text-slate-900 border-slate-400'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  Cancel (Esc)
                </button>
                <button
                  ref={(el) => (supplierRefs.current['saveBtn'] = el)}
                  type="submit"
                  onFocus={() => handleFieldFocus(10, 1)}
                  className={`px-4 py-2.5 rounded-xl font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5 ${
                    supplierPos.row === 10 && supplierPos.col === 1
                      ? 'ring-2 ring-blue-800 bg-blue-700 text-white'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Register Supplier (Enter / F8)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseSuppliersModule;
