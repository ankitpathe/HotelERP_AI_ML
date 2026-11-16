import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Package,
  Eye,
  FileText,
  MinusCircle,
  BarChart3,
  Search,
  Plus,
  Trash2,
  Printer,
  Save,
  Check,
  X,
  Calendar,
  Building,
  CreditCard,
  Layers,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Info,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  SlidersHorizontal,
  Table
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * AUTHENTIC FOOD DISH & PANTRY PHOTOS
 * ========================================================================= */
const ITEM_PHOTOS = {
  tomato: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=300&q=80',
  onion: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=300&q=80',
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80',
  oil: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=300&q=80',
  rice: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80',
  jeera: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=300&q=80',
  chicken: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=300&q=80',
  masala: 'https://images.unsplash.com/photo-1596040033282-3d84b2591e3e?auto=format&fit=crop&w=300&q=80',
  milk: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=300&q=80',
  bread: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80'
};

/* =========================================================================
 * INITIAL 10 INWARD STOCK ITEMS (Exact Reference Dataset)
 * ========================================================================= */
const INITIAL_INWARD_ITEMS = [
  {
    id: 'item-1',
    name: 'Tomato',
    sku: 'VEG001',
    category: 'Vegetables',
    unit: 'Kg',
    currentStock: 12.5,
    purchaseQty: 10,
    rate: 28.0,
    gstPct: 5,
    image: ITEM_PHOTOS.tomato
  },
  {
    id: 'item-2',
    name: 'Onion',
    sku: 'VEG002',
    category: 'Vegetables',
    unit: 'Kg',
    currentStock: 6.0,
    purchaseQty: 20,
    rate: 24.0,
    gstPct: 5,
    image: ITEM_PHOTOS.onion
  },
  {
    id: 'item-3',
    name: 'Paneer',
    sku: 'DAI001',
    category: 'Dairy',
    unit: 'Kg',
    currentStock: 2.0,
    purchaseQty: 5,
    rate: 320.0,
    gstPct: 5,
    image: ITEM_PHOTOS.paneer
  },
  {
    id: 'item-4',
    name: 'Cooking Oil',
    sku: 'OIL001',
    category: 'Oil & Ghee',
    unit: 'Ltr',
    currentStock: 18.0,
    purchaseQty: 15,
    rate: 150.0,
    gstPct: 5,
    image: ITEM_PHOTOS.oil
  },
  {
    id: 'item-5',
    name: 'Basmati Rice',
    sku: 'GRN001',
    category: 'Grains',
    unit: 'Kg',
    currentStock: 45.0,
    purchaseQty: 50,
    rate: 78.0,
    gstPct: 5,
    image: ITEM_PHOTOS.rice
  },
  {
    id: 'item-6',
    name: 'Jeera (Cumin)',
    sku: 'SPI001',
    category: 'Spices',
    unit: 'Kg',
    currentStock: 1.0,
    purchaseQty: 5,
    rate: 220.0,
    gstPct: 5,
    image: ITEM_PHOTOS.jeera
  },
  {
    id: 'item-7',
    name: 'Chicken',
    sku: 'NON001',
    category: 'Non-Veg',
    unit: 'Kg',
    currentStock: 0.0,
    purchaseQty: 10,
    rate: 180.0,
    gstPct: 5,
    image: ITEM_PHOTOS.chicken
  },
  {
    id: 'item-8',
    name: 'Kadai Paneer Masala',
    sku: 'SPI002',
    category: 'Spices',
    unit: 'Kg',
    currentStock: 8.0,
    purchaseQty: 5,
    rate: 260.0,
    gstPct: 5,
    image: ITEM_PHOTOS.masala
  },
  {
    id: 'item-9',
    name: 'Milk',
    sku: 'DAI002',
    category: 'Dairy',
    unit: 'Ltr',
    currentStock: 24.0,
    purchaseQty: 20,
    rate: 60.0,
    gstPct: 5,
    image: ITEM_PHOTOS.milk
  },
  {
    id: 'item-10',
    name: 'Bread',
    sku: 'BAK001',
    category: 'Bakery',
    unit: 'Pcs',
    currentStock: 8.0,
    purchaseQty: 30,
    rate: 22.0,
    gstPct: 5,
    image: ITEM_PHOTOS.bread
  }
];

export const StockInModule = () => {
  const navigate = useNavigate();
  const { notify } = useHotelContext();

  // Invoice & Supplier Header States
  const [supplier, setSupplier] = useState('Fresh Mart Supply Co.');
  const [invoiceNo, setInvoiceNo] = useState('INV-2026-0918-001');
  const [invoiceDate, setInvoiceDate] = useState('18 Sep 2026');
  const [billNumber, setBillNumber] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Cash');
  const [warehouse, setWarehouse] = useState('Main Store - Shelf A1');
  const [remarks, setRemarks] = useState(
    'Monthly stock purchase - vegetables, groceries and dairy items.'
  );

  // Inward Items Table State
  const [items, setItems] = useState(INITIAL_INWARD_ITEMS);
  const [searchFilter, setSearchFilter] = useState('');

  // Invoice Summary & Payment Inspector States
  const [discount, setDiscount] = useState('0.00');
  const [paymentStatus, setPaymentStatus] = useState('Paid');
  const [paymentMode, setPaymentMode] = useState('Bank Transfer');
  const [referenceNo, setReferenceNo] = useState('UTR1234567890');
  const [expectedDelivery, setExpectedDelivery] = useState('18 Sep 2026');
  const [paymentNotes, setPaymentNotes] = useState('Stock received in good condition.');

  // Modals
  const [showGRNModal, setShowGRNModal] = useState(false);
  const [showAddSupplierModal, setShowAddSupplierModal] = useState(false);
  const [showBulkAddModal, setShowBulkAddModal] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');

  // 2D Spatial Keyboard Navigation
  // Zones: 'ZONE_TOP_FIELDS' | 'ZONE_SEARCH' | 'ZONE_TABLE' | 'ZONE_SUMMARY' | 'ZONE_BOTTOM'
  const [currentZone, setCurrentZone] = useState('ZONE_TABLE');
  const [topFieldIdx, setTopFieldIdx] = useState(0); // 0 to 5
  const [tableRowIdx, setTableRowIdx] = useState(0); // 0 to items.length - 1
  const [tableColIdx, setTableColIdx] = useState(0); // 0: Qty, 1: Rate, 2: Trash
  const [summaryFieldIdx, setSummaryFieldIdx] = useState(0); // 0: Discount, 1: Status, 2: Mode, 3: Ref, 4: Delivery, 5: Notes
  const [bottomBtnIdx, setBottomBtnIdx] = useState(3); // 0: Clear All, 1: Print GRN, 2: Save Draft, 3: Save Stock In

  // Refs for focusing
  const searchInputRef = useRef(null);
  const qtyInputRefs = useRef([]);
  const rateInputRefs = useRef([]);
  const summaryInputsRef = useRef([]);
  const topInputRefs = useRef([]);

  // Filtered Table Items
  const filteredItems = useMemo(() => {
    if (!searchFilter.trim()) return items;
    const q = searchFilter.toLowerCase().trim();
    return items.filter(
      it =>
        it.name.toLowerCase().includes(q) ||
        it.sku.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q)
    );
  }, [items, searchFilter]);

  // Financial Calculations
  const calculations = useMemo(() => {
    let subTotal = 0;
    items.forEach(it => {
      subTotal += (Number(it.purchaseQty) || 0) * (Number(it.rate) || 0);
    });

    const disc = parseFloat(discount) || 0;
    const taxableAmount = Math.max(0, subTotal - disc);
    const gstAmount = taxableAmount * 0.05; // 5% GST
    const grandTotal = taxableAmount + gstAmount;

    return {
      totalItems: items.length,
      subTotal,
      discount: disc,
      taxableAmount,
      gstAmount,
      grandTotal
    };
  }, [items, discount]);

  // Handle Row Value Changes
  const handleQtyChange = (itemId, val) => {
    const qty = Math.max(0, parseFloat(val) || 0);
    setItems(prev =>
      prev.map(it => (it.id === itemId ? { ...it, purchaseQty: qty } : it))
    );
  };

  const handleRateChange = (itemId, val) => {
    const rate = Math.max(0, parseFloat(val) || 0);
    setItems(prev =>
      prev.map(it => (it.id === itemId ? { ...it, rate } : it))
    );
  };

  const handleRemoveItem = (itemId) => {
    setItems(prev => prev.filter(it => it.id !== itemId));
    notify?.('Item removed from inward invoice list', 'info');
  };

  const handleClearAll = () => {
    setItems([]);
    setDiscount('0.00');
    notify?.('Inward items table cleared', 'info');
  };

  const handleSaveStockIn = () => {
    if (items.length === 0) {
      notify?.('Please add at least one item to stock in', 'error');
      return;
    }
    notify?.(
      `✓ Inward Stock In recorded successfully! Invoice: ${invoiceNo} (₹ ${calculations.grandTotal.toLocaleString(
        'en-IN',
        { minimumFractionDigits: 2, maximumFractionDigits: 2 }
      )})`,
      'success'
    );
    navigate('/inventory');
  };

  const handleSaveDraft = () => {
    notify?.(`Draft saved for invoice ${invoiceNo}`, 'info');
  };

  /* =========================================================================
   * 100% MOUSE-FREE DETERMINISTIC 2D SPATIAL ARROW KEY ENGINE
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isAnyModalOpen = showGRNModal || showAddSupplierModal || showBulkAddModal;

      if (e.key === 'Escape') {
        if (isAnyModalOpen) {
          e.preventDefault();
          setShowGRNModal(false);
          setShowAddSupplierModal(false);
          setShowBulkAddModal(false);
          return;
        }
        if (searchFilter) {
          e.preventDefault();
          setSearchFilter('');
          return;
        }
        // Reset focus to table
        setCurrentZone('ZONE_TABLE');
        setTableRowIdx(0);
        setTableColIdx(0);
        return;
      }

      if (isAnyModalOpen) return;

      // Global F-Keys
      if (e.key === 'F3') {
        e.preventDefault();
        setCurrentZone('ZONE_SEARCH');
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === 'F5') {
        e.preventDefault();
        setShowGRNModal(true);
        return;
      }

      if (e.key === 'F8') {
        e.preventDefault();
        handleSaveStockIn();
        return;
      }

      // ---------------------------------------------------------------------
      // ZONE: ZONE_SEARCH
      // ---------------------------------------------------------------------
      if (currentZone === 'ZONE_SEARCH') {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setCurrentZone('ZONE_TABLE');
          setTableRowIdx(0);
          setTableColIdx(0);
          qtyInputRefs.current[0]?.focus();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setCurrentZone('ZONE_TOP_FIELDS');
          setTopFieldIdx(0);
          return;
        }
      }

      // ---------------------------------------------------------------------
      // ZONE: ZONE_TOP_FIELDS
      // ---------------------------------------------------------------------
      if (currentZone === 'ZONE_TOP_FIELDS') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setTopFieldIdx(prev => Math.min(5, prev + 1));
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setTopFieldIdx(prev => Math.max(0, prev - 1));
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setCurrentZone('ZONE_SEARCH');
          searchInputRef.current?.focus();
          return;
        }
      }

      // ---------------------------------------------------------------------
      // ZONE: ZONE_TABLE
      // ---------------------------------------------------------------------
      if (currentZone === 'ZONE_TABLE') {
        // ArrowUp: Step up through rows
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (tableRowIdx > 0) {
            const nextRow = tableRowIdx - 1;
            setTableRowIdx(nextRow);
            if (tableColIdx === 0) qtyInputRefs.current[nextRow]?.focus();
            else if (tableColIdx === 1) rateInputRefs.current[nextRow]?.focus();
          } else {
            // Jump up to search bar
            setCurrentZone('ZONE_SEARCH');
            searchInputRef.current?.focus();
          }
          return;
        }

        // ArrowDown: Step down through rows
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (tableRowIdx < filteredItems.length - 1) {
            const nextRow = tableRowIdx + 1;
            setTableRowIdx(nextRow);
            if (tableColIdx === 0) qtyInputRefs.current[nextRow]?.focus();
            else if (tableColIdx === 1) rateInputRefs.current[nextRow]?.focus();
          } else {
            // Jump down to bottom button strip
            setCurrentZone('ZONE_BOTTOM');
            setBottomBtnIdx(3); // Save Stock In
          }
          return;
        }

        // ArrowRight: Move column or cross over to Right Panel
        if (e.key === 'ArrowRight') {
          if (tableColIdx === 0) {
            e.preventDefault();
            setTableColIdx(1);
            rateInputRefs.current[tableRowIdx]?.focus();
          } else if (tableColIdx === 1) {
            e.preventDefault();
            setTableColIdx(2);
          } else if (tableColIdx === 2) {
            e.preventDefault();
            // Seamlessly cross into Right Summary Panel
            setCurrentZone('ZONE_SUMMARY');
            setSummaryFieldIdx(0);
            summaryInputsRef.current[0]?.focus();
          }
          return;
        }

        // ArrowLeft: Move column backwards
        if (e.key === 'ArrowLeft') {
          if (tableColIdx === 2) {
            e.preventDefault();
            setTableColIdx(1);
            rateInputRefs.current[tableRowIdx]?.focus();
          } else if (tableColIdx === 1) {
            e.preventDefault();
            setTableColIdx(0);
            qtyInputRefs.current[tableRowIdx]?.focus();
          }
          return;
        }
      }

      // ---------------------------------------------------------------------
      // ZONE: ZONE_SUMMARY
      // ---------------------------------------------------------------------
      if (currentZone === 'ZONE_SUMMARY') {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          // Seamlessly return focus to table
          setCurrentZone('ZONE_TABLE');
          setTableColIdx(1);
          rateInputRefs.current[tableRowIdx]?.focus();
          return;
        }

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (summaryFieldIdx < 5) {
            const next = summaryFieldIdx + 1;
            setSummaryFieldIdx(next);
            summaryInputsRef.current[next]?.focus();
          } else {
            // Jump down to Save Stock In (F8)
            setCurrentZone('ZONE_BOTTOM');
            setBottomBtnIdx(3);
          }
          return;
        }

        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (summaryFieldIdx > 0) {
            const next = summaryFieldIdx - 1;
            setSummaryFieldIdx(next);
            summaryInputsRef.current[next]?.focus();
          } else {
            // Jump to Top Fields
            setCurrentZone('ZONE_TOP_FIELDS');
            setTopFieldIdx(5);
          }
          return;
        }
      }

      // ---------------------------------------------------------------------
      // ZONE: ZONE_BOTTOM
      // ---------------------------------------------------------------------
      if (currentZone === 'ZONE_BOTTOM') {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setBottomBtnIdx(prev => Math.min(3, prev + 1));
          return;
        }

        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setBottomBtnIdx(prev => Math.max(0, prev - 1));
          return;
        }

        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setCurrentZone('ZONE_TABLE');
          setTableRowIdx(filteredItems.length - 1);
          setTableColIdx(0);
          qtyInputRefs.current[filteredItems.length - 1]?.focus();
          return;
        }

        if (e.key === 'Enter') {
          e.preventDefault();
          if (bottomBtnIdx === 0) handleClearAll();
          else if (bottomBtnIdx === 1) setShowGRNModal(true);
          else if (bottomBtnIdx === 2) handleSaveDraft();
          else if (bottomBtnIdx === 3) handleSaveStockIn();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentZone,
    topFieldIdx,
    tableRowIdx,
    tableColIdx,
    summaryFieldIdx,
    bottomBtnIdx,
    filteredItems,
    showGRNModal,
    showAddSupplierModal,
    showBulkAddModal,
    searchFilter,
    items,
    calculations,
    invoiceNo,
    notify,
    navigate
  ]);

  return (
    <div className="w-full h-full flex-1 flex flex-col bg-[#f1f5f9] antialiased overflow-hidden gap-2.5">
      {/* =========================================================================
       * 1. TOP RIBBON & ACTIONS (Height: 50px)
       * ========================================================================= */}
      <header className="h-[50px] bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between flex-shrink-0 z-20 shadow-2xs">
        {/* Left: Title + Subtitle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/inventory')}
            className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
            title="Back to Inventory"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight tracking-tight">
              Stock In
            </h1>
            <p className="text-xs text-slate-500 leading-none">
              Add new stock purchase or inward entry
            </p>
          </div>
        </div>

        {/* Right Actions: View Stock | Purchase Orders | Stock Out | Reports */}
        <div className="flex items-center gap-2">
          {/* View Stock */}
          <button
            type="button"
            onClick={() => navigate('/inventory')}
            className="border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer bg-white shadow-2xs transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span>View Stock</span>
          </button>

          {/* Purchase Orders */}
          <button
            type="button"
            onClick={() => navigate('/suppliers')}
            className="border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer bg-white shadow-2xs transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>Purchase Orders</span>
          </button>

          {/* Stock Out */}
          <button
            type="button"
            onClick={() => notify?.('Stock Out Entry mode opened', 'info')}
            className="border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer bg-white shadow-2xs transition-colors"
          >
            <MinusCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>Stock Out</span>
          </button>

          {/* Reports */}
          <button
            type="button"
            onClick={() => setShowGRNModal(true)}
            className="border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold py-1.5 px-3 rounded-lg flex items-center gap-1.5 cursor-pointer bg-white shadow-2xs transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5 text-slate-500" />
            <span>Reports</span>
          </button>
        </div>
      </header>

      {/* Main Form Container */}
      <div className="flex-1 p-3 flex flex-col gap-2.5 overflow-hidden">
        {/* =======================================================================
         * 2. SUPPLIER & INVOICE METADATA HEADER CARD (Full Width)
         * ======================================================================= */}
        <div className="p-3 bg-white rounded-xl border border-slate-200/90 shadow-2xs flex-shrink-0 space-y-2.5">
          {/* Row 1: 6-Column Input Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 text-xs">
            {/* Field 1: Supplier */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-700">Supplier *</label>
                <button
                  type="button"
                  onClick={() => setShowAddSupplierModal(true)}
                  className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer"
                >
                  + Add New
                </button>
              </div>
              <MoliaanSelect
                value={supplier}
                onChange={(val) => setSupplier(val)}
                options={[
                  'Fresh Mart Supply Co.',
                  'Kisan Mandi Hub',
                  'Amul Dairy Depot',
                  'Fortune Distributors',
                  'Royal Grain Mills',
                  'MDH Spices Agency',
                  'Golden Crust Bakery',
                ]}
                buttonClassName={currentZone === 'ZONE_TOP_FIELDS' && topFieldIdx === 0 ? 'ring-2 ring-blue-600 border-blue-600' : ''}
                size="sm"
              />
            </div>

            {/* Field 2: Invoice No. */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Invoice No. *</label>
              <input
                type="text"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                placeholder="INV-2026-0918-001"
                className={`w-full bg-white border border-slate-300 text-xs px-2.5 py-1.5 rounded-lg text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs ${
                  currentZone === 'ZONE_TOP_FIELDS' && topFieldIdx === 1
                    ? 'ring-2 ring-blue-600 border-blue-600'
                    : ''
                }`}
              />
            </div>

            {/* Field 3: Invoice Date */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Invoice Date *</label>
              <div className="relative">
                <input
                  type="text"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  placeholder="18 Sep 2026"
                  className={`w-full bg-white border border-slate-300 text-xs px-2.5 py-1.5 rounded-lg text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs ${
                    currentZone === 'ZONE_TOP_FIELDS' && topFieldIdx === 2
                      ? 'ring-2 ring-blue-600 border-blue-600'
                      : ''
                  }`}
                />
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
              </div>
            </div>

            {/* Field 4: Bill Number (Optional) */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Bill Number (Optional)</label>
              <input
                type="text"
                value={billNumber}
                onChange={(e) => setBillNumber(e.target.value)}
                placeholder="Enter bill number"
                className={`w-full bg-white border border-slate-300 text-xs px-2.5 py-1.5 rounded-lg text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs ${
                  currentZone === 'ZONE_TOP_FIELDS' && topFieldIdx === 3
                    ? 'ring-2 ring-blue-600 border-blue-600'
                    : ''
                }`}
              />
            </div>

            {/* Field 5: Payment Terms */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Payment Terms</label>
              <MoliaanSelect
                value={paymentTerms}
                onChange={(val) => setPaymentTerms(val)}
                options={[
                  'Cash',
                  'Credit (15 Days)',
                  'Credit (30 Days)',
                  'Advance Paid',
                  'Net 45',
                ]}
                buttonClassName={currentZone === 'ZONE_TOP_FIELDS' && topFieldIdx === 4 ? 'ring-2 ring-blue-600 border-blue-600' : ''}
                size="sm"
              />
            </div>

            {/* Field 6: Warehouse / Store */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">Warehouse / Store</label>
              <MoliaanSelect
                value={warehouse}
                onChange={(val) => setWarehouse(val)}
                options={[
                  'Main Store - Shelf A1',
                  'Vegetable Bin B2',
                  'Cold Storage C1',
                  'Dry Pantry D4',
                  'Deep Freezer F1',
                ]}
                buttonClassName={currentZone === 'ZONE_TOP_FIELDS' && topFieldIdx === 5 ? 'ring-2 ring-blue-600 border-blue-600' : ''}
                size="sm"
              />
            </div>
          </div>

          {/* Row 2: Remarks (Full Width) */}
          <div className="text-xs">
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Remarks (Optional) - Monthly stock purchase - vegetables, groceries and dairy items."
              className="w-full bg-slate-50 border border-slate-200 text-xs px-3 py-1.5 rounded-lg text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all placeholder-slate-400"
            />
          </div>
        </div>

        {/* =======================================================================
         * 3. MAIN WORKSPACE: ITEMS GRID (~72%) & INVOICE SUMMARY (~28%)
         * ======================================================================= */}
        <div className="flex-1 flex gap-3 overflow-hidden min-h-0">
          {/* ===================================================================
           * COLUMN 1: ADD ITEMS REGISTRY TABLE (~72% Width)
           * =================================================================== */}
          <div className="flex-[0.72] bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col overflow-hidden min-w-0">
            {/* Search & Bulk Bar */}
            <div className="p-2.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3 flex-shrink-0">
              <span className="font-bold text-sm text-slate-900 tracking-tight whitespace-nowrap">
                Add Items ({items.length})
              </span>

              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search item by name, SKU or scan barcode... (F3)"
                  className={`w-full bg-white text-xs pl-8 pr-7 py-1.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-slate-800 placeholder-slate-400 transition-all shadow-2xs ${
                    currentZone === 'ZONE_SEARCH' ? 'ring-2 ring-blue-600 border-blue-600' : ''
                  }`}
                />
                {searchFilter && (
                  <button
                    type="button"
                    onClick={() => setSearchFilter('')}
                    className="absolute right-2 top-2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Right: + Add Multiple Items button */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowBulkAddModal(true)}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3 py-1.5 rounded-lg text-xs border border-blue-200 flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>+ Add Multiple Items</span>
                </button>
                <div className="p-1.5 bg-slate-100 rounded-lg text-slate-500 border border-slate-200">
                  <Table className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>

            {/* Inward Items Table (Scrollable Body) */}
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50/90 text-[11px] font-bold text-slate-600 uppercase border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                  <tr>
                    <th className="py-2.5 px-2.5 w-8 text-center">#</th>
                    <th className="py-2.5 px-3">Item Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Unit</th>
                    <th className="py-2.5 px-3">Current Stock</th>
                    <th className="py-2.5 px-3 w-28">Purchase Qty</th>
                    <th className="py-2.5 px-3 w-28">Rate (₹)</th>
                    <th className="py-2.5 px-2.5 text-center">GST (%)</th>
                    <th className="py-2.5 px-3 text-right">Amount (₹)</th>
                    <th className="py-2.5 px-2.5 w-10 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="py-12 text-center text-slate-400">
                        <Package className="w-8 h-8 text-slate-300 mx-auto mb-1.5" />
                        <p className="font-semibold text-xs">No items found matching search</p>
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item, idx) => {
                      const rowAmount = (Number(item.purchaseQty) || 0) * (Number(item.rate) || 0);
                      const isFocusedRow = currentZone === 'ZONE_TABLE' && tableRowIdx === idx;

                      return (
                        <tr
                          key={item.id}
                          className={`hover:bg-slate-50/70 transition-colors ${
                            isFocusedRow ? 'bg-blue-50/50' : ''
                          }`}
                        >
                          {/* # */}
                          <td className="py-2 px-2.5 text-center font-mono text-slate-400 text-[11px]">
                            {idx + 1}
                          </td>

                          {/* Item Name + Thumbnail */}
                          <td className="py-2 px-3">
                            <div className="flex items-center gap-2">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-7 h-7 rounded-lg object-cover border border-slate-200 flex-shrink-0 shadow-2xs"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 leading-tight truncate">
                                  {item.name}
                                </p>
                                <p className="text-[10px] font-mono text-slate-400">
                                  {item.sku}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="py-2 px-3 text-slate-600 text-[11px]">
                            {item.category}
                          </td>

                          {/* Unit */}
                          <td className="py-2 px-3 font-medium text-slate-600 text-[11px]">
                            {item.unit}
                          </td>

                          {/* Current Stock */}
                          <td className="py-2 px-3 font-mono font-semibold text-slate-700">
                            {item.currentStock.toFixed(1)}
                          </td>

                          {/* Purchase Qty (Editable Input) */}
                          <td className="py-2 px-3">
                            <input
                              ref={(el) => (qtyInputRefs.current[idx] = el)}
                              type="number"
                              step="0.1"
                              min="0"
                              value={item.purchaseQty}
                              onChange={(e) => handleQtyChange(item.id, e.target.value)}
                              onFocus={() => {
                                setCurrentZone('ZONE_TABLE');
                                setTableRowIdx(idx);
                                setTableColIdx(0);
                              }}
                              className={`w-20 font-mono font-bold text-xs px-2 py-1 rounded-md border text-slate-900 outline-none transition-all ${
                                isFocusedRow && tableColIdx === 0
                                  ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                                  : 'border-slate-300 bg-slate-50 hover:bg-white'
                              }`}
                            />
                          </td>

                          {/* Rate (₹) (Editable Input) */}
                          <td className="py-2 px-3">
                            <div className="relative w-24">
                              <span className="text-[10px] text-slate-400 absolute left-2 top-1.5">₹</span>
                              <input
                                ref={(el) => (rateInputRefs.current[idx] = el)}
                                type="number"
                                step="0.5"
                                min="0"
                                value={item.rate}
                                onChange={(e) => handleRateChange(item.id, e.target.value)}
                                onFocus={() => {
                                  setCurrentZone('ZONE_TABLE');
                                  setTableRowIdx(idx);
                                  setTableColIdx(1);
                                }}
                                className={`w-full font-mono font-bold text-xs pl-5 pr-2 py-1 rounded-md border text-slate-900 outline-none transition-all ${
                                  isFocusedRow && tableColIdx === 1
                                    ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                                    : 'border-slate-300 bg-slate-50 hover:bg-white'
                                }`}
                              />
                            </div>
                          </td>

                          {/* GST (%) */}
                          <td className="py-2 px-2.5 text-center font-mono text-slate-500 text-xs">
                            {item.gstPct}%
                          </td>

                          {/* Amount (₹) */}
                          <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 text-xs">
                            ₹{' '}
                            {rowAmount.toLocaleString('en-IN', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2
                            })}
                          </td>

                          {/* Action (Delete) */}
                          <td className="py-2 px-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              className={`p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition-colors ${
                                isFocusedRow && tableColIdx === 2 ? 'ring-2 ring-rose-500 bg-rose-50' : ''
                              }`}
                              title="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ===================================================================
           * COLUMN 2: INVOICE SUMMARY & PAYMENT INSPECTOR (~28% Width)
           * =================================================================== */}
          <div className="flex-[0.28] bg-white rounded-xl border border-slate-200/90 shadow-2xs flex flex-col overflow-y-auto p-3.5 space-y-3 flex-shrink-0">
            {/* Header */}
            <div className="border-b border-slate-200 pb-2">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Invoice Summary
              </h3>
              <p className="text-[11px] text-slate-400">Total payable calculation</p>
            </div>

            {/* Financial Rows */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 text-slate-600">
                <span>Total Items</span>
                <span className="font-bold text-slate-800">{calculations.totalItems}</span>
              </div>

              <div className="flex justify-between py-1 text-slate-600">
                <span>Sub Total</span>
                <span className="font-mono font-semibold text-slate-800">
                  ₹{' '}
                  {calculations.subTotal.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </span>
              </div>

              {/* Discount Input */}
              <div className="flex items-center justify-between py-1 text-slate-600">
                <span>Discount (₹)</span>
                <input
                  ref={(el) => (summaryInputsRef.current[0] = el)}
                  type="number"
                  step="0.5"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  onFocus={() => {
                    setCurrentZone('ZONE_SUMMARY');
                    setSummaryFieldIdx(0);
                  }}
                  className={`w-24 text-right font-mono font-bold text-xs px-2 py-0.5 rounded-md border text-slate-900 outline-none ${
                    currentZone === 'ZONE_SUMMARY' && summaryFieldIdx === 0
                      ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                      : 'border-slate-300 bg-slate-50'
                  }`}
                />
              </div>

              <div className="flex justify-between py-1 text-slate-600">
                <span>Taxable Amount</span>
                <span className="font-mono font-semibold text-slate-800">
                  ₹{' '}
                  {calculations.taxableAmount.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </span>
              </div>

              <div className="flex justify-between py-1 text-slate-600">
                <span>GST (5%)</span>
                <span className="font-mono font-semibold text-slate-800">
                  ₹{' '}
                  {calculations.gstAmount.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </span>
              </div>

              {/* Divider */}
              <div className="pt-2 border-t-2 border-slate-200" />

              {/* Grand Total */}
              <div className="bg-blue-50/70 border border-blue-200/80 p-2.5 rounded-xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                    Grand Total
                  </p>
                  <p className="text-2xl font-black text-blue-900 font-mono tracking-tight leading-none mt-1">
                    ₹{' '}
                    {calculations.grandTotal.toLocaleString('en-IN', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <CreditCard className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Payment & Dispatch Metadata Form */}
            <div className="pt-2 border-t border-slate-200 space-y-2.5 text-xs">
              {/* Payment Status */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Payment Status</label>
                <MoliaanSelect
                  ref={(el) => (summaryInputsRef.current[1] = el)}
                  value={paymentStatus}
                  onChange={(val) => setPaymentStatus(val)}
                  onFocus={() => {
                    setCurrentZone('ZONE_SUMMARY');
                    setSummaryFieldIdx(1);
                  }}
                  options={['Paid', 'Pending', 'Partial']}
                  buttonClassName={
                    currentZone === 'ZONE_SUMMARY' && summaryFieldIdx === 1
                      ? 'ring-2 ring-blue-600 border-blue-600'
                      : ''
                  }
                  size="sm"
                />
              </div>

              {/* Payment Mode */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Payment Mode</label>
                <MoliaanSelect
                  ref={(el) => (summaryInputsRef.current[2] = el)}
                  value={paymentMode}
                  onChange={(val) => setPaymentMode(val)}
                  onFocus={() => {
                    setCurrentZone('ZONE_SUMMARY');
                    setSummaryFieldIdx(2);
                  }}
                  options={[
                    'Bank Transfer',
                    { value: 'UPI / QR', label: 'UPI / QR Code' },
                    'Cash',
                    'Cheque',
                    'Credit Card',
                  ]}
                  buttonClassName={
                    currentZone === 'ZONE_SUMMARY' && summaryFieldIdx === 2
                      ? 'ring-2 ring-blue-600 border-blue-600'
                      : ''
                  }
                  size="sm"
                />
              </div>

              {/* Reference No. */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Reference No. (Optional)
                </label>
                <input
                  ref={(el) => (summaryInputsRef.current[3] = el)}
                  type="text"
                  value={referenceNo}
                  onChange={(e) => setReferenceNo(e.target.value)}
                  placeholder="UTR1234567890"
                  onFocus={() => {
                    setCurrentZone('ZONE_SUMMARY');
                    setSummaryFieldIdx(3);
                  }}
                  className={`w-full bg-white border border-slate-300 text-xs px-2.5 py-1.5 rounded-lg text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs ${
                    currentZone === 'ZONE_SUMMARY' && summaryFieldIdx === 3
                      ? 'ring-2 ring-blue-600 border-blue-600'
                      : ''
                  }`}
                />
              </div>

              {/* Expected Delivery */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Expected Delivery (Optional)
                </label>
                <div className="relative">
                  <input
                    ref={(el) => (summaryInputsRef.current[4] = el)}
                    type="text"
                    value={expectedDelivery}
                    onChange={(e) => setExpectedDelivery(e.target.value)}
                    placeholder="18 Sep 2026"
                    onFocus={() => {
                      setCurrentZone('ZONE_SUMMARY');
                      setSummaryFieldIdx(4);
                    }}
                    className={`w-full bg-white border border-slate-300 text-xs px-2.5 py-1.5 rounded-lg text-slate-800 font-medium outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs ${
                      currentZone === 'ZONE_SUMMARY' && summaryFieldIdx === 4
                        ? 'ring-2 ring-blue-600 border-blue-600'
                        : ''
                    }`}
                  />
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2 pointer-events-none" />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  ref={(el) => (summaryInputsRef.current[5] = el)}
                  rows="2"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Stock received in good condition."
                  onFocus={() => {
                    setCurrentZone('ZONE_SUMMARY');
                    setSummaryFieldIdx(5);
                  }}
                  className={`w-full bg-white border border-slate-300 text-xs p-2 rounded-lg text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs resize-none ${
                    currentZone === 'ZONE_SUMMARY' && summaryFieldIdx === 5
                      ? 'ring-2 ring-blue-600 border-blue-600'
                      : ''
                  }`}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
       * 4. PINNED BOTTOM ACTIONS STRIP (Height: 48px, Zero Screen Clipping)
       * ========================================================================= */}
      <footer className="h-[48px] bg-white border-t border-slate-200 px-4 flex items-center justify-between flex-shrink-0 z-20 shadow-xs">
        {/* Left: 🗑 Clear All */}
        <div>
          <button
            type="button"
            onClick={handleClearAll}
            className={`text-rose-600 border border-rose-200 hover:bg-rose-50 px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs ${
              currentZone === 'ZONE_BOTTOM' && bottomBtnIdx === 0
                ? 'ring-2 ring-rose-500 ring-offset-1'
                : ''
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        </div>

        {/* Right Actions: Print GRN | Save as Draft | Save Stock In */}
        <div className="flex items-center gap-2">
          {/* Print Inward Slip (F5) */}
          <button
            type="button"
            onClick={() => setShowGRNModal(true)}
            className={`text-blue-600 border border-blue-200 hover:bg-blue-50 px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs bg-white ${
              currentZone === 'ZONE_BOTTOM' && bottomBtnIdx === 1
                ? 'ring-2 ring-blue-600 ring-offset-1'
                : ''
            }`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Inward Slip (F5)</span>
          </button>

          {/* Save as Draft */}
          <button
            type="button"
            onClick={handleSaveDraft}
            className={`border border-slate-200 text-slate-700 hover:bg-slate-50 px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs bg-white ${
              currentZone === 'ZONE_BOTTOM' && bottomBtnIdx === 2
                ? 'ring-2 ring-blue-600 ring-offset-1'
                : ''
            }`}
          >
            <Save className="w-3.5 h-3.5 text-slate-500" />
            <span>Save as Draft</span>
          </button>

          {/* ✓ Save Stock In (F8) */}
          <button
            type="button"
            onClick={handleSaveStockIn}
            className={`bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer transition-all ${
              currentZone === 'ZONE_BOTTOM' && bottomBtnIdx === 3
                ? 'ring-2 ring-emerald-500 ring-offset-1'
                : ''
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>Save Stock In (F8)</span>
          </button>
        </div>
      </footer>

      {/* =========================================================================
       * MODAL 1: PRINT GOODS RECEIPT NOTE (GRN) (F5)
       * ========================================================================= */}
      {showGRNModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Goods Receipt Note (GRN)
                  </h3>
                  <p className="text-xs text-slate-500">Official Store Receiving Voucher</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGRNModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable GRN Document Preview */}
            <div className="flex-1 overflow-y-auto bg-[#fafafa] border border-dashed border-slate-300 p-5 font-mono text-xs text-slate-800 space-y-3 rounded-lg shadow-inner">
              <div className="text-center pb-3 border-b border-dashed border-slate-300">
                <p className="font-bold text-base tracking-wider text-slate-900">
                  MOLIAAN FINE-DINE & LUXURY HOTEL
                </p>
                <p className="text-[11px] text-slate-500 uppercase mt-0.5">
                  GOODS RECEIPT NOTE (GRN) / INWARD PURCHASE SLIP
                </p>
                <p className="text-[10px] text-slate-400">Warehouse: {warehouse}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p>GRN NO: <b className="text-slate-900">GRN-2026-0918-044</b></p>
                  <p>SUPPLIER: <b>{supplier}</b></p>
                  <p>PAYMENT TERMS: <b>{paymentTerms}</b></p>
                </div>
                <div className="text-right">
                  <p>INVOICE NO: <b>{invoiceNo}</b></p>
                  <p>DATE: <b>{invoiceDate}</b></p>
                  <p>STATUS: <b className="text-emerald-700">{paymentStatus} ({paymentMode})</b></p>
                </div>
              </div>

              {/* Items Table */}
              <div className="pt-2">
                <table className="w-full text-left border-t border-b border-dashed border-slate-300 py-1">
                  <thead>
                    <tr className="text-[10px] uppercase font-bold text-slate-600">
                      <th className="py-1">#</th>
                      <th className="py-1">Item</th>
                      <th className="py-1">Unit</th>
                      <th className="py-1 text-right">Qty</th>
                      <th className="py-1 text-right">Rate</th>
                      <th className="py-1 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dashed divide-slate-200">
                    {items.map((it, idx) => (
                      <tr key={it.id}>
                        <td className="py-1">{idx + 1}</td>
                        <td className="py-1 font-bold">{it.name}</td>
                        <td className="py-1">{it.unit}</td>
                        <td className="py-1 text-right">{it.purchaseQty}</td>
                        <td className="py-1 text-right">₹{it.rate.toFixed(2)}</td>
                        <td className="py-1 text-right">
                          ₹{(it.purchaseQty * it.rate).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-between pt-2 text-xs">
                <div className="text-[11px] text-slate-500 italic max-w-xs">
                  * Remarks: {remarks}
                </div>
                <div className="text-right space-y-1">
                  <p>Sub Total: <b>₹{calculations.subTotal.toFixed(2)}</b></p>
                  <p>GST (5%): <b>₹{calculations.gstAmount.toFixed(2)}</b></p>
                  <p className="text-sm font-bold text-slate-900 border-t border-dashed border-slate-300 pt-1">
                    Grand Total: ₹{calculations.grandTotal.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Signature lines */}
              <div className="pt-6 grid grid-cols-2 gap-8 text-center text-[10px] text-slate-400">
                <div className="border-t border-slate-300 pt-1">
                  Received & Verified by (Storekeeper)
                </div>
                <div className="border-t border-slate-300 pt-1">
                  Authorized F&B Manager Signature
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowGRNModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer"
              >
                Close (Esc)
              </button>
              <button
                type="button"
                onClick={() => {
                  notify?.('Goods Receipt Note (GRN) dispatched to Store Printer!', 'success');
                  setShowGRNModal(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 2: ADD NEW SUPPLIER MODAL
       * ========================================================================= */}
      {showAddSupplierModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Building className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Add New Supplier</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSupplierModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (newSupplierName.trim()) {
                  setSupplier(newSupplierName.trim());
                  notify?.(`New Supplier "${newSupplierName}" selected!`, 'success');
                  setNewSupplierName('');
                  setShowAddSupplierModal(false);
                }
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Supplier Company Name *</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newSupplierName}
                  onChange={(e) => setNewSupplierName(e.target.value)}
                  placeholder="e.g. Apex Hospitality Wholesale"
                  className="w-full text-xs font-semibold px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">GSTIN Number</label>
                <input
                  type="text"
                  placeholder="07AAAAA0000A1Z5"
                  className="w-full text-xs font-mono px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Contact Phone</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSupplierModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 flex-1 cursor-pointer"
                >
                  Cancel (Esc)
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex-1 cursor-pointer shadow-xs"
                >
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
       * MODAL 3: ADD MULTIPLE ITEMS IN BULK
       * ========================================================================= */}
      {showBulkAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600 stroke-[3]" />
                <h3 className="text-base font-bold text-slate-900">Add Pantry Item</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBulkAddModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Quickly append raw vegetables, dairy or spices to the active inward invoice:
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {[
                { name: 'Potatoes (Aloo)', sku: 'VEG003', unit: 'Kg', rate: 20 },
                { name: 'Green Chillies', sku: 'VEG004', unit: 'Kg', rate: 60 },
                { name: 'Ginger & Garlic Paste', sku: 'SPI003', unit: 'Kg', rate: 140 },
                { name: 'Butter Block (500g)', sku: 'DAI003', unit: 'Pcs', rate: 240 },
                { name: 'Maida Refined Flour', sku: 'GRN002', unit: 'Kg', rate: 35 }
              ].map((item, i) => (
                <div
                  key={i}
                  className="p-2 border border-slate-200 rounded-lg flex items-center justify-between hover:bg-slate-50 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-800">{item.name}</p>
                    <p className="text-[10px] text-slate-400">
                      {item.sku} • ₹{item.rate}/{item.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newItem = {
                        id: `item-${Date.now()}-${i}`,
                        name: item.name,
                        sku: item.sku,
                        category: 'Groceries',
                        unit: item.unit,
                        currentStock: 10,
                        purchaseQty: 10,
                        rate: item.rate,
                        gstPct: 5,
                        image: ITEM_PHOTOS.tomato
                      };
                      setItems(prev => [newItem, ...prev]);
                      notify?.(`Added ${item.name} to invoice!`, 'success');
                      setShowBulkAddModal(false);
                    }}
                    className="bg-blue-600 text-white font-bold px-3 py-1 rounded text-[11px] hover:bg-blue-700 cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowBulkAddModal(false)}
              className="w-full py-2 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 text-xs cursor-pointer"
            >
              Cancel (Esc)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockInModule;
