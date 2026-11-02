import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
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
  ExternalLink
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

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
 * INITIAL AUTHENTIC PURCHASE BILLS (GRN Inward Invoices)
 * ========================================================================= */
const INITIAL_BILLS = [
  {
    id: 'BILL-2026-00142',
    invoiceRef: 'INV-FM-9021',
    billDate: '28 Sep 2026',
    dueDate: '12 Oct 2026',
    supplierId: 'SUP-001',
    supplierName: 'Fresh Mart Supply Co.',
    paymentStatus: 'Credit / Unpaid',
    subtotal: 3560,
    taxGst: 178,
    grandTotal: 3738,
    paidAmount: 0,
    paymentMode: '',
    paidDate: '',
    items: [
      { name: 'Tomato (Grade A)', qty: 40, unit: 'Kg', rate: 24, gstPct: 5, total: 1008 },
      { name: 'Onion (Nashik Red)', qty: 50, unit: 'Kg', rate: 28, gstPct: 5, total: 1470 },
      { name: 'Potatoes (Storage)', qty: 60, unit: 'Kg', rate: 20, gstPct: 5, total: 1260 }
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
    paymentStatus: 'Credit / Unpaid',
    subtotal: 12150,
    taxGst: 800,
    grandTotal: 12950,
    paidAmount: 0,
    paymentMode: '',
    paidDate: '',
    items: [
      { name: 'Paneer (Malai Block)', qty: 20, unit: 'Kg', rate: 320, gstPct: 5, total: 6720 },
      { name: 'Fresh Milk (Cow Milk)', qty: 50, unit: 'Ltr', rate: 60, gstPct: 5, total: 3150 },
      { name: 'Butter (Salted 500g)', qty: 10, unit: 'Pcs', rate: 275, gstPct: 12, total: 3080 }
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
    paymentStatus: 'Credit / Unpaid',
    subtotal: 15650,
    taxGst: 782.5,
    grandTotal: 16432.5,
    paidAmount: 0,
    paymentMode: '',
    paidDate: '',
    items: [
      { name: 'Basmati Rice (Daawat Royal)', qty: 100, unit: 'Kg', rate: 85, gstPct: 5, total: 8925 },
      { name: 'Chakki Atta (Whole Wheat)', qty: 150, unit: 'Kg', rate: 35, gstPct: 5, total: 5512.5 },
      { name: 'Maida (Refined Flour)', qty: 50, unit: 'Kg', rate: 38, gstPct: 5, total: 1995 }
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
    paymentStatus: 'Credit / Unpaid',
    subtotal: 8715,
    taxGst: 367.5,
    grandTotal: 9082.5,
    paidAmount: 0,
    paymentMode: '',
    paidDate: '',
    items: [
      { name: 'Fresh Chicken (Curry Cut)', qty: 35, unit: 'Kg', rate: 210, gstPct: 5, total: 7717.5 },
      { name: 'Farm Fresh Eggs', qty: 210, unit: 'Pcs', rate: 6.5, gstPct: 0, total: 1365 }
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
    paymentStatus: 'Paid',
    subtotal: 9490,
    taxGst: 474.5,
    grandTotal: 9964.5,
    paidAmount: 9964.5,
    paymentMode: 'Bank Transfer (NEFT)',
    paidDate: '19 Sep 2026',
    items: [
      { name: 'Jeera (Whole Cumin)', qty: 10, unit: 'Kg', rate: 420, gstPct: 5, total: 4410 },
      { name: 'Kadai Paneer Masala', qty: 8, unit: 'Kg', rate: 380, gstPct: 5, total: 3192 },
      { name: 'Garam Masala (Special)', qty: 5, unit: 'Kg', rate: 450, gstPct: 5, total: 2362.5 }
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
    paymentStatus: 'Paid',
    subtotal: 2700,
    taxGst: 135,
    grandTotal: 2835,
    paidAmount: 2835,
    paymentMode: 'Cash Register (F12)',
    paidDate: '15 Sep 2026',
    items: [
      { name: 'Sandwich Bread (Jumbo)', qty: 40, unit: 'Pcs', rate: 45, gstPct: 5, total: 1890 },
      { name: 'Burger Buns (Sesame)', qty: 60, unit: 'Pcs', rate: 15, gstPct: 5, total: 945 }
    ],
    notes: 'Cash voucher #CV-109 paid by front counter'
  }
];

const SUPPLIER_CATEGORIES = [
  'Wholesale Grocery',
  'Dairy & Milk',
  'Vegetables & Fruits',
  'Meat & Poultry',
  'Beverages & Bar',
  'Bakery & Confectionery',
  'Dry Spices & Seasonings',
  'Packaging & Disposables'
];

const PAYMENT_TERMS = [
  'Cash on Delivery (COD)',
  'Net 7 Days',
  'Net 15 Days',
  'Net 30 Days',
  'Net 45 Days',
  'Weekly Settlement',
  'Advance Payment'
];

export const PurchaseSuppliersModule = () => {
  const navigate = useNavigate();
  const { notify } = useHotelContext();

  // Persistent State for Suppliers and Purchase Bills
  const [suppliers, setSuppliers] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_suppliers');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_SUPPLIERS;
  });

  const [bills, setBills] = useState(() => {
    try {
      const saved = localStorage.getItem('moliaan_erp_purchase_bills');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BILLS;
  });

  // Active View Tab: 'bills' | 'vendors'
  const [activeTab, setActiveTab] = useState('bills');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [billStatusFilter, setBillStatusFilter] = useState('All'); // 'All' | 'Unpaid' | 'Paid' | 'Overdue'
  const [vendorCategoryFilter, setVendorCategoryFilter] = useState('All');

  // Modals & 92vh Slide-Up Sheets
  const [showNewBillModal, setShowNewBillModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [showInvoiceDetailModal, setShowInvoiceDetailModal] = useState(false);

  // Inspected Item States
  const [selectedBill, setSelectedBill] = useState(bills[0] || null);
  const [selectedSupplierForPayment, setSelectedSupplierForPayment] = useState(null);

  // Pay Vendor / Settle Bill Form State
  const [payFormData, setPayFormData] = useState({
    supplierName: '',
    billId: '',
    amount: '',
    paymentMode: 'Cash Register (F12)',
    referenceNote: ''
  });

  // New Purchase Bill Form State
  const [newBillForm, setNewBillForm] = useState({
    supplierName: INITIAL_SUPPLIERS[0]?.name || '',
    invoiceRef: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
    billDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
    paymentStatus: 'Credit / Unpaid',
    notes: '',
    items: [
      { name: 'Paneer Butter Block', qty: 10, unit: 'Kg', rate: 320, gstPct: 5 }
    ]
  });

  // New Supplier Form State
  const [newSupplierForm, setNewSupplierForm] = useState({
    name: '',
    category: SUPPLIER_CATEGORIES[0],
    contactPerson: '',
    phone: '',
    email: '',
    gstin: '',
    city: 'Bhopal',
    state: 'Madhya Pradesh',
    location: '',
    creditLimit: '50000',
    paymentTerms: 'Net 30 Days'
  });

  // Persist State Changes
  const persistSuppliers = (updated) => {
    setSuppliers(updated);
    try {
      localStorage.setItem('moliaan_erp_suppliers', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const persistBills = (updated) => {
    setBills(updated);
    try {
      localStorage.setItem('moliaan_erp_purchase_bills', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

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
      // Status Filter
      if (billStatusFilter === 'Unpaid' && b.paymentStatus !== 'Credit / Unpaid') return false;
      if (billStatusFilter === 'Paid' && b.paymentStatus !== 'Paid') return false;
      if (billStatusFilter === 'Overdue') {
        const isUnpaid = b.paymentStatus === 'Credit / Unpaid';
        const isPastDue = new Date(b.dueDate) < new Date();
        if (!isUnpaid || !isPastDue) return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchId = b.id.toLowerCase().includes(q);
        const matchInv = b.invoiceRef.toLowerCase().includes(q);
        const matchSup = b.supplierName.toLowerCase().includes(q);
        const matchItem = b.items?.some((it) => it.name.toLowerCase().includes(q));
        if (!matchId && !matchInv && !matchSup && !matchItem) return false;
      }
      return true;
    });
  }, [bills, billStatusFilter, searchQuery]);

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

  // Handlers for Pay Bill / Vendor
  const handleOpenPayModal = (targetBill = null, targetSupplier = null) => {
    if (targetBill) {
      setSelectedBill(targetBill);
      const remaining = targetBill.grandTotal - (targetBill.paidAmount || 0);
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
      const firstUnpaidBill = bills.find((b) => b.paymentStatus === 'Credit / Unpaid');
      setPayFormData({
        supplierName: firstUnpaidBill ? firstUnpaidBill.supplierName : suppliers[0]?.name || '',
        billId: firstUnpaidBill ? firstUnpaidBill.id : '',
        amount: firstUnpaidBill ? String(firstUnpaidBill.grandTotal) : '',
        paymentMode: 'Cash Register (F12)',
        referenceNote: 'Vendor payment settlement'
      });
    }
    setShowPayModal(true);
  };

  const handleConfirmPayment = (e) => {
    if (e) e.preventDefault();
    const payingAmount = parseFloat(payFormData.amount);
    if (!payingAmount || payingAmount <= 0) {
      notify?.('Please enter a valid payment amount.', 'warning');
      return;
    }

    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    // 1. If paying specific bill
    if (payFormData.billId) {
      const updatedBills = bills.map((b) => {
        if (b.id === payFormData.billId) {
          const newPaidAmount = (b.paidAmount || 0) + payingAmount;
          const isFullyPaid = newPaidAmount >= b.grandTotal;
          return {
            ...b,
            paidAmount: newPaidAmount,
            paymentStatus: isFullyPaid ? 'Paid' : 'Partially Paid',
            paymentMode: payFormData.paymentMode,
            paidDate: todayStr
          };
        }
        return b;
      });
      persistBills(updatedBills);
    }

    // 2. Reduce Supplier Outstanding Balance
    const updatedSuppliers = suppliers.map((s) => {
      if (s.name === payFormData.supplierName) {
        const newBalance = Math.max(0, s.outstandingBalance - payingAmount);
        return {
          ...s,
          outstandingBalance: newBalance
        };
      }
      return s;
    });
    persistSuppliers(updatedSuppliers);

    notify?.(`Payment Recorded: ₹${payingAmount.toLocaleString('en-IN')} paid to ${payFormData.supplierName} via ${payFormData.paymentMode}.`, 'success');
    setShowPayModal(false);
  };

  // Handlers for New Purchase Bill (Inward)
  const handleAddNewItemRow = () => {
    setNewBillForm((prev) => ({
      ...prev,
      items: [...prev.items, { name: '', qty: 1, unit: 'Kg', rate: 50, gstPct: 5 }]
    }));
  };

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

  const handleSavePurchaseBill = (e) => {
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
      paymentStatus: newBillForm.paymentStatus,
      subtotal: newBillCalculations.subtotal,
      taxGst: newBillCalculations.totalGst,
      grandTotal: newBillCalculations.grandTotal,
      paidAmount: isPaid ? newBillCalculations.grandTotal : 0,
      paymentMode: isPaid ? 'Bank Transfer (NEFT)' : '',
      paidDate: isPaid ? newBillForm.billDate : '',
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

    notify?.(`Purchase Bill Saved: ${newBill.id} (₹${Math.round(newBill.grandTotal).toLocaleString('en-IN')}) added to ledger!`, 'success');
    setShowNewBillModal(false);
  };

  // Handlers for Add Supplier
  const handleSaveSupplier = (e) => {
    if (e) e.preventDefault();
    if (!newSupplierForm.name.trim()) {
      notify?.('Please enter supplier company name.', 'warning');
      return;
    }
    const newId = `SUP-00${suppliers.length + 1}`;
    const newSupplier = {
      id: newId,
      name: newSupplierForm.name.trim(),
      category: newSupplierForm.category,
      contactPerson: newSupplierForm.contactPerson || 'Store Manager',
      phone: newSupplierForm.phone || '+91 98000 00000',
      email: newSupplierForm.email || 'vendor@example.com',
      gstin: newSupplierForm.gstin || '23AABCC0000Z1Z1',
      city: newSupplierForm.city || 'Bhopal',
      state: newSupplierForm.state || 'Madhya Pradesh',
      location: newSupplierForm.location || 'Local Wholesale Market',
      outstandingBalance: 0,
      creditLimit: parseFloat(newSupplierForm.creditLimit) || 50000,
      paymentTerms: newSupplierForm.paymentTerms || 'Net 30 Days',
      status: 'Active'
    };

    const updated = [newSupplier, ...suppliers];
    persistSuppliers(updated);
    notify?.(`New Supplier Registered: ${newSupplier.name} added to vendor directory.`, 'success');
    setShowAddSupplierModal(false);
    setNewSupplierForm({
      name: '',
      category: SUPPLIER_CATEGORIES[0],
      contactPerson: '',
      phone: '',
      email: '',
      gstin: '',
      city: 'Bhopal',
      state: 'Madhya Pradesh',
      location: '',
      creditLimit: '50000',
      paymentTerms: 'Net 30 Days'
    });
  };

  // View Invoice Detail Modal
  const handleOpenInvoiceDetail = (bill) => {
    setSelectedBill(bill);
    setShowInvoiceDetailModal(true);
  };

  // Print Docket Slip Simulation
  const handlePrintSlip = (bill) => {
    notify?.(`Thermal Slip Printed: Purchase Invoice #${bill.id} sent to counter printer! 🖨️`, 'info');
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* =========================================================================
       * 1. DESKTOP VIEW (>= 1024px)
       * Complete wide zero-scroll workstation with full multi-column table
       * ========================================================================= */}
      <div className="hidden lg:flex flex-col justify-between h-[calc(100vh-4rem)] overflow-hidden bg-[#f8fafc] -m-5 select-none antialiased">
        {/* Desktop Header */}
        <header className="h-[52px] bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between flex-shrink-0 z-20 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs flex-shrink-0">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-tight tracking-tight flex items-center gap-2">
                <span>Purchase &amp; Vendor Ledger</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold">
                  GRN ACCOUNTS
                </span>
              </h1>
              <p className="text-xs text-slate-500 leading-none">
                Inward purchase bills, vendor dues reconciliation, and payment settlements
              </p>
            </div>
          </div>

          {/* Desktop Action Buttons */}
          <div className="flex items-center gap-2.5 select-none">
            <button
              type="button"
              onClick={() => setShowAddSupplierModal(true)}
              className="h-9 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Truck className="w-4 h-4 text-slate-600" />
              <span>+ Add Supplier</span>
            </button>

            <button
              type="button"
              onClick={() => setShowNewBillModal(true)}
              className="h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>+ New Purchase Bill</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenPayModal()}
              className="h-9 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <CreditCard className="w-4 h-4" />
              <span>Pay Vendor</span>
            </button>

            <button
              type="button"
              onClick={() => notify?.('Vendor ledger report exported to Excel / PDF! 📄', 'success')}
              className="h-9 px-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 hover:bg-slate-50 shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export</span>
            </button>
          </div>
        </header>

        {/* Main Workstation Body */}
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col px-4 pt-3 pb-2 gap-2.5">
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
            {/* Filter Ribbon & Tabs Header */}
            <div className="p-2.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2.5 flex-shrink-0">
              <div className="flex items-center gap-3">
                {/* View Switcher Tabs */}
                <div className="flex items-center bg-slate-200/70 p-1 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setActiveTab('bills')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeTab === 'bills' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Bills &amp; Inward ({bills.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('vendors')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeTab === 'vendors' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Vendor Directory ({suppliers.length})</span>
                  </button>
                </div>

                {/* Instant Search Bar */}
                <div className="relative w-64 md:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={activeTab === 'bills' ? 'Search bill #, invoice, vendor...' : 'Search supplier, phone, GST...'}
                    className="w-full bg-white text-xs pl-8 pr-7 py-1.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-2xs"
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

                {/* Status Filter for Bills */}
                {activeTab === 'bills' && (
                  <div className="flex items-center gap-1 bg-white border border-slate-200 p-0.5 rounded-xl text-[11px] font-bold">
                    {['All', 'Unpaid', 'Paid', 'Overdue'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setBillStatusFilter(st)}
                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                          billStatusFilter === st
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-700">
                  {activeTab === 'bills' ? `${filteredBills.length} Bills` : `${filteredSuppliers.length} Vendors`}
                </span>
              </div>
            </div>

            {/* Tab 1: Bills & Inward Table */}
            {activeTab === 'bills' && (
              <div className="flex-1 overflow-y-auto overflow-x-hidden">
                <table className="table-fixed w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50/95 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3 w-32">Bill #</th>
                      <th className="py-2.5 px-3 w-32">Invoice Ref</th>
                      <th className="py-2.5 px-3 w-24">Date</th>
                      <th className="py-2.5 px-3 w-52">Supplier</th>
                      <th className="py-2.5 px-2 w-20 text-center">Items</th>
                      <th className="py-2.5 px-3 w-28 text-right">Subtotal</th>
                      <th className="py-2.5 px-2 w-20 text-right">Tax (GST)</th>
                      <th className="py-2.5 px-3 w-28 text-right">Grand Total</th>
                      <th className="py-2.5 px-3 w-28 text-center">Status</th>
                      <th className="py-2.5 px-3 w-36 text-right pr-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredBills.length === 0 ? (
                      <tr>
                        <td colSpan="10" className="py-14 text-center text-slate-400">
                          <FileText className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                          <p className="font-bold text-slate-600 text-sm">No purchase bills matched your search</p>
                          <p className="text-xs text-slate-400 mt-0.5">Try searching with a different bill ID or invoice number.</p>
                        </td>
                      </tr>
                    ) : (
                      filteredBills.map((bill) => (
                        <tr
                          key={bill.id}
                          onClick={() => handleOpenInvoiceDetail(bill)}
                          className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                        >
                          <td className="py-2.5 px-3 font-mono font-bold text-blue-700">
                            {bill.id}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-600">
                            {bill.invoiceRef}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">
                            {bill.billDate}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-slate-900 truncate">
                            {bill.supplierName}
                          </td>
                          <td className="py-2.5 px-2 text-center font-mono font-semibold text-slate-600">
                            {bill.items?.length || 0}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-slate-700">
                            ₹{bill.subtotal.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono text-slate-500">
                            ₹{bill.taxGst.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                            ₹{bill.grandTotal.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                                bill.paymentStatus === 'Paid'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  bill.paymentStatus === 'Paid' ? 'bg-emerald-600' : 'bg-rose-600'
                                }`}
                              />
                              <span>{bill.paymentStatus}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right pr-4" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                              {bill.paymentStatus !== 'Paid' && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenPayModal(bill)}
                                  className="h-7 px-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                                >
                                  <CreditCard className="w-3 h-3" />
                                  <span>Pay</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenInvoiceDetail(bill)}
                                className="h-7 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                                title="View Breakdown"
                              >
                                <Eye className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePrintSlip(bill)}
                                className="h-7 px-2 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
                                title="Print Thermal Slip"
                              >
                                <Printer className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 2: Vendor Directory Table */}
            {activeTab === 'vendors' && (
              <div className="flex-1 overflow-y-auto overflow-x-hidden">
                <table className="table-fixed w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50/95 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2.5 px-3 w-52">Supplier Name</th>
                      <th className="py-2.5 px-3 w-36">Category</th>
                      <th className="py-2.5 px-3 w-36">Contact Person</th>
                      <th className="py-2.5 px-3 w-32">Phone</th>
                      <th className="py-2.5 px-3 w-36 font-mono">GSTIN</th>
                      <th className="py-2.5 px-3 w-28 text-right">Outstanding</th>
                      <th className="py-2.5 px-3 w-28 text-center">Terms</th>
                      <th className="py-2.5 px-3 w-32 text-right pr-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSuppliers.map((supplier) => (
                      <tr key={supplier.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-slate-900 truncate">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                              <Truck className="w-3.5 h-3.5" />
                            </div>
                            <span className="truncate">{supplier.name}</span>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 font-medium truncate">
                          {supplier.category}
                        </td>
                        <td className="py-2.5 px-3 text-slate-800">
                          {supplier.contactPerson}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">
                          {supplier.phone}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-500 text-[11px]">
                          {supplier.gstin}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold">
                          <span
                            className={
                              supplier.outstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-700'
                            }
                          >
                            ₹{supplier.outstandingBalance.toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                            {supplier.paymentTerms}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right pr-4">
                          <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleOpenPayModal(null, supplier)}
                              disabled={supplier.outstandingBalance <= 0}
                              className={`h-7 px-2.5 font-bold rounded-lg text-[11px] flex items-center gap-1 transition-colors ${
                                supplier.outstandingBalance <= 0
                                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer'
                              }`}
                            >
                              <CreditCard className="w-3 h-3" />
                              <span>Settle</span>
                            </button>
                            <a
                              href={`tel:${supplier.phone}`}
                              className="h-7 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                              title="Call Vendor"
                            >
                              <PhoneCall className="w-3 h-3" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Desktop Bottom Summary Footer */}
            <div className="p-2.5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between text-xs text-slate-500 flex-shrink-0">
              <span>
                Showing <b className="text-slate-800">{activeTab === 'bills' ? filteredBills.length : filteredSuppliers.length}</b> records
              </span>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span>
                  Total Payable: <b className="text-rose-700 font-bold">{metrics.totalOutstanding}</b>
                </span>
                <span>|</span>
                <span>
                  Monthly Inward: <b className="text-slate-800 font-bold">{metrics.totalPurchases}</b>
                </span>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* =========================================================================
       * 2. NATIVE MOBILE APP PURCHASE & VENDOR VIEW (< 1024px)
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
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900 leading-tight">Purchase &amp; Ledger</h2>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-mono text-slate-500 font-semibold">
                  {metrics.pendingBills} Pending
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowNewBillModal(true)}
              className="h-8 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>+ Bill</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenPayModal()}
              className="h-8 px-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer shadow-xs"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Pay</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-3 space-y-3">
          {/* 4 KPI Summary Cards (2x2 Grid) */}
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
                <X className="w-3.5 h-3.5" />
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
          <div className="flex flex-col space-y-3 w-full max-w-full overflow-x-hidden">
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
                  onClick={() => handleOpenInvoiceDetail(bill)}
                  className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs space-y-3 transition-all hover:border-slate-300 cursor-pointer"
                >
                  {/* Row 1: Bill #, Invoice Ref, Date, Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono font-bold text-sm text-blue-700">{bill.id}</span>
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded font-semibold">
                          {bill.invoiceRef}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>Date: {bill.billDate}</span>
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 shrink-0 ${
                        bill.paymentStatus === 'Paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          bill.paymentStatus === 'Paid' ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                      <span>{bill.paymentStatus}</span>
                    </span>
                  </div>

                  {/* Row 2: Supplier Name & Contact */}
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <Truck className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="font-bold text-slate-800 truncate">{bill.supplierName}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      Due: {bill.dueDate}
                    </span>
                  </div>

                  {/* Row 3: 3-Box Telemetry (Items, GST, Grand Total) */}
                  <div className="grid grid-cols-3 gap-1.5 bg-slate-50/60 p-2 rounded-xl border border-slate-100 text-center">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Items</p>
                      <p className="font-mono font-bold text-xs text-slate-800 mt-0.5">
                        {bill.items?.length || 0} Lines
                      </p>
                    </div>
                    <div className="border-x border-slate-200/80">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">GST Tax</p>
                      <p className="font-mono font-bold text-xs text-slate-600 mt-0.5">
                        ₹{bill.taxGst.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Total Due</p>
                      <p className="font-mono font-bold text-sm text-slate-900 mt-0.5">
                        ₹{Math.round(bill.grandTotal).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  {/* Row 4: Card Actions */}
                  <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100" onClick={(e) => e.stopPropagation()}>
                    {bill.paymentStatus !== 'Paid' ? (
                      <button
                        type="button"
                        onClick={() => handleOpenPayModal(bill)}
                        className="h-8 px-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Pay Bill</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="h-8 px-2 bg-emerald-50 text-emerald-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-default border border-emerald-200"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Settled</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenInvoiceDetail(bill)}
                      className="h-8 px-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-2xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Invoice</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePrintSlip(bill)}
                      className="h-8 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-2xs"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Slip</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Mobile Vendor Directory Feed */}
        {activeTab === 'vendors' && (
          <div className="flex flex-col space-y-3 w-full max-w-full overflow-x-hidden">
            {filteredSuppliers.map((supplier) => (
              <div
                key={supplier.id}
                className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-2xs space-y-3 transition-all hover:border-slate-300"
              >
                {/* Header: Name & Category */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm text-slate-900 leading-tight truncate">{supplier.name}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">{supplier.category}</p>
                  </div>
                  <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full shrink-0">
                    {supplier.paymentTerms}
                  </span>
                </div>

                {/* Contact Strip */}
                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{supplier.contactPerson}</span>
                    </span>
                    <a
                      href={`tel:${supplier.phone}`}
                      className="text-blue-600 hover:text-blue-800 font-mono font-bold text-[11px] flex items-center gap-1"
                    >
                      <PhoneCall className="w-3 h-3" />
                      <span>{supplier.phone}</span>
                    </a>
                  </div>
                  <p className="text-[10px] font-mono text-slate-400">GSTIN: {supplier.gstin}</p>
                </div>

                {/* Balances Strip */}
                <div className="grid grid-cols-2 gap-2 bg-slate-50/60 p-2 rounded-xl border border-slate-100 text-center">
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

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleOpenPayModal(null, supplier)}
                    disabled={supplier.outstandingBalance <= 0}
                    className={`h-8 px-2 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors ${
                      supplier.outstandingBalance <= 0
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                        : 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-xs'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Pay Balance</span>
                  </button>

                  <a
                    href={`tel:${supplier.phone}`}
                    className="h-8 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-slate-600" />
                    <span>Call Vendor</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* =========================================================================
       * MODAL 1: 92VH SLIDE-UP BOTTOM SHEET / DIALOG: NEW PURCHASE INWARD BILL
       * ========================================================================= */}
      {showNewBillModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowNewBillModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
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

            {/* Body */}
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
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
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

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          value={it.name}
                          onChange={(e) => handleItemRowChange(idx, 'name', e.target.value)}
                          placeholder="Item Name (e.g. Basmati Rice)"
                          className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-500"
                        />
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
                            options={['Kg', 'Ltr', 'Pcs', 'Pack', 'Box']}
                            size="sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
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
                            { value: '18', label: 'GST 18%' }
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
                        ? 'bg-rose-50 border-rose-300 text-rose-700 shadow-2xs'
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
                  <span>Save Purchase Bill</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: 92VH SLIDE-UP BOTTOM SHEET / DIALOG: PAY VENDOR / SETTLE BILL
       * ========================================================================= */}
      {showPayModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowPayModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            {/* Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center font-bold flex-shrink-0">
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

            {/* Form */}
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
                    placeholder="Enter amount to pay"
                    className="w-full text-xs font-bold font-mono pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-900"
                  />
                </div>
              </div>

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

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Reference / UTR / Remarks
                </label>
                <input
                  type="text"
                  value={payFormData.referenceNote}
                  onChange={(e) => setPayFormData({ ...payFormData, referenceNote: e.target.value })}
                  placeholder="e.g. UTR-9921448 or Cash voucher #CV-109"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-rose-500 outline-none text-slate-800"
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
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Confirm Settlement</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: 92VH SLIDE-UP BOTTOM SHEET / DIALOG: REGISTER NEW SUPPLIER
       * ========================================================================= */}
      {showAddSupplierModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowAddSupplierModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                  <Truck className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Add New Supplier / Vendor
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Register vendor profile, credit limit, and payment terms
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSupplierModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSupplier} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Company / Supplier Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newSupplierForm.name}
                  onChange={(e) => setNewSupplierForm({ ...newSupplierForm, name: e.target.value })}
                  placeholder="e.g. Kisan Mandi Hub, Amul Dairy Depot"
                  className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Business Category</label>
                  <MoliaanSelect
                    value={newSupplierForm.category}
                    onChange={(val) => setNewSupplierForm({ ...newSupplierForm, category: val })}
                    options={SUPPLIER_CATEGORIES}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={newSupplierForm.contactPerson}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, contactPerson: e.target.value })}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Phone Number <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={newSupplierForm.phone}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, phone: e.target.value })}
                    placeholder="+91 98201 12345"
                    className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">GSTIN Number</label>
                  <input
                    type="text"
                    value={newSupplierForm.gstin}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, gstin: e.target.value })}
                    placeholder="e.g. 23AABCF1234M1Z5"
                    className="w-full text-xs font-mono uppercase px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Payment Terms</label>
                  <MoliaanSelect
                    value={newSupplierForm.paymentTerms}
                    onChange={(val) => setNewSupplierForm({ ...newSupplierForm, paymentTerms: val })}
                    options={PAYMENT_TERMS}
                    size="md"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Credit Limit (₹)</label>
                  <input
                    type="number"
                    value={newSupplierForm.creditLimit}
                    onChange={(e) => setNewSupplierForm({ ...newSupplierForm, creditLimit: e.target.value })}
                    placeholder="50000"
                    className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Warehouse / Shop Address</label>
                <input
                  type="text"
                  value={newSupplierForm.location}
                  onChange={(e) => setNewSupplierForm({ ...newSupplierForm, location: e.target.value })}
                  placeholder="e.g. APMC Wholesale Yard, Shop #14"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-900"
                />
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddSupplierModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Register Supplier</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 4: 92VH SLIDE-UP BOTTOM SHEET: VIEW INVOICE & BREAKDOWN
       * ========================================================================= */}
      {showInvoiceDetailModal && selectedBill && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowInvoiceDetailModal(false);
          }}
        >
          <div className="bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full flex flex-col overflow-hidden max-h-[92vh] animate-in slide-in-from-bottom duration-200">
            {/* Drag Handle for mobile */}
            <div className="sm:hidden w-12 h-1.5 bg-slate-300 rounded-full mx-auto my-2.5 shrink-0" />

            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
                  <FileText className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight leading-tight">
                    Purchase Invoice #{selectedBill.id}
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Ref: {selectedBill.invoiceRef} • {selectedBill.billDate}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInvoiceDetailModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Invoice Breakdown Slip */}
            <div className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold">Supplier</span>
                    <p className="text-sm font-bold text-slate-900">{selectedBill.supplierName}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      selectedBill.paymentStatus === 'Paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {selectedBill.paymentStatus}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-200/70">
                  <span>Due Date: {selectedBill.dueDate}</span>
                  <span>Paid Amount: ₹{(selectedBill.paidAmount || 0).toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-1.5">
                <span className="font-bold text-slate-800 text-xs block">Line Items Breakdown</span>
                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                  {selectedBill.items?.map((it, idx) => (
                    <div key={idx} className="p-2.5 flex items-center justify-between text-xs">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-slate-900 truncate">{it.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {it.qty} {it.unit} @ ₹{it.rate}/{it.unit} • GST {it.gstPct}%
                        </p>
                      </div>
                      <span className="font-mono font-bold text-slate-900 shrink-0 ml-2">
                        ₹{it.total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subtotal & GST Summary */}
              <div className="p-3 bg-[#fffef0] border border-dashed border-slate-300 rounded-xl font-mono text-xs space-y-1 text-slate-700">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{selectedBill.subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Amount:</span>
                  <span>₹{selectedBill.taxGst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-dashed border-slate-300 font-bold text-sm text-slate-900">
                  <span>Grand Total:</span>
                  <span className="text-emerald-700">₹{selectedBill.grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowInvoiceDetailModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer transition-all text-xs"
              >
                Close (Esc)
              </button>
              <button
                type="button"
                onClick={() => handlePrintSlip(selectedBill)}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs transition-all active:scale-95 text-xs flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseSuppliersModule;
