import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import {
  Users,
  Building,
  Building2,
  MapPin,
  FileText,
  ShieldCheck,
  CreditCard,
  Mail,
  Phone,
  User,
  Home,
  IndianRupee,
  CheckCircle2,
  ArrowLeft,
  Plus,
  Save,
  Check,
  Info,
  ChevronDown,
  Hash,
  AlertCircle
} from 'lucide-react';
import MoliaanSelect from '../../Common/MoliaanSelect';

/* =========================================================================
 * INDIAN STATES LIST
 * ========================================================================= */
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
 * SUPPLIER TYPES LIST
 * ========================================================================= */
const SUPPLIER_TYPES = [
  'Wholesale Grocery',
  'Dairy & Milk',
  'Vegetables & Fruits',
  'Meat & Poultry',
  'Beverages & Bar',
  'Bakery & Confectionery',
  'Dry Spices & Seasonings',
  'Packaging & Disposables'
];

/* =========================================================================
 * PAYMENT TERMS LIST
 * ========================================================================= */
const PAYMENT_TERMS_LIST = [
  'Cash',
  'Net 15 Days',
  'Net 30 Days',
  'Advance Payment',
  'Net 45 Days',
  'Cash on Delivery (COD)'
];

export const AddSupplierModule = () => {
  const navigate = useNavigate();
  const { notify } = useHotelContext();

  // Controlled Form State
  const [formData, setFormData] = useState({
    supplierName: '',
    supplierType: '',
    gstNumber: '',
    email: '',
    phone: '',
    contactPerson: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    paymentTerms: 'Net 30 Days',
    creditLimit: '',
    remarks: '',
    isActive: true
  });

  // Validation Error States
  const [errors, setErrors] = useState({});

  // 2D Spatial Navigation State (Row & Column Indices)
  // Grid coordinates:
  // Row 0: (0,0): supplierName, (0,1): supplierType, (0,2): addressLine1, (0,3): addressLine2
  // Row 1: (1,0): gstNumber,    (1,1): email,        (1,2): city,         (1,3): state
  // Row 2: (2,0): phone,        (2,1): contactPerson,(2,2): pincode,      (2,3): pincode
  // Row 3: (3,0): paymentTerms, (3,1): creditLimit,  (3,2): isActive,     (3,3): isActive
  // Row 4: (4,0): remarks,      (4,1): remarks,      (4,2): isActive,     (4,3): isActive
  // Row 5: (5,0): cancelBtn,    (5,1): cancelBtn,    (5,2): saveMoreBtn,  (5,3): saveBtn
  const [spatialRow, setSpatialRow] = useState(0);
  const [spatialCol, setSpatialCol] = useState(0);

  // Field element refs mapped by key
  const fieldRefs = useRef({});

  // Handle Input Changes
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  // Focus Element by Grid Coordinates
  const focusElementAt = useCallback((row, col) => {
    setSpatialRow(row);
    setSpatialCol(col);

    let targetKey = null;

    if (row === 0) {
      if (col === 0) targetKey = 'supplierName';
      else if (col === 1) targetKey = 'supplierType';
      else if (col === 2) targetKey = 'addressLine1';
      else targetKey = 'addressLine2';
    } else if (row === 1) {
      if (col === 0) targetKey = 'gstNumber';
      else if (col === 1) targetKey = 'email';
      else if (col === 2) targetKey = 'city';
      else targetKey = 'state';
    } else if (row === 2) {
      if (col === 0) targetKey = 'phone';
      else if (col === 1) targetKey = 'contactPerson';
      else targetKey = 'pincode';
    } else if (row === 3) {
      if (col === 0) targetKey = 'paymentTerms';
      else if (col === 1) targetKey = 'creditLimit';
      else targetKey = 'isActive';
    } else if (row === 4) {
      if (col <= 1) targetKey = 'remarks';
      else targetKey = 'isActive';
    } else if (row === 5) {
      if (col <= 1) targetKey = 'cancelBtn';
      else if (col === 2) targetKey = 'saveMoreBtn';
      else targetKey = 'saveBtn';
    }

    if (targetKey && fieldRefs.current[targetKey]) {
      fieldRefs.current[targetKey].focus();
    }
  }, []);

  // Form Validation
  const validateForm = () => {
    const newErrors = {};
    if (!formData.supplierName.trim()) newErrors.supplierName = 'Supplier name is required';
    if (!formData.supplierType) newErrors.supplierType = 'Supplier type is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.addressLine1.trim()) newErrors.addressLine1 = 'Address line 1 is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.pincode.trim()) newErrors.pincode = 'Pincode is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit Handler
  const handleSave = (addMore = false) => {
    if (!validateForm()) {
      notify?.('Please fill in all required fields (*)', 'error');
      // Focus first error field
      if (!formData.supplierName.trim()) focusElementAt(0, 0);
      else if (!formData.supplierType) focusElementAt(0, 1);
      else if (!formData.phone.trim()) focusElementAt(2, 0);
      else if (!formData.addressLine1.trim()) focusElementAt(0, 2);
      else if (!formData.city.trim()) focusElementAt(1, 2);
      else if (!formData.state) focusElementAt(1, 3);
      else if (!formData.pincode.trim()) focusElementAt(2, 2);
      return;
    }

    notify?.(`✓ Supplier "${formData.supplierName}" registered successfully!`, 'success');

    if (addMore) {
      setFormData({
        supplierName: '',
        supplierType: '',
        gstNumber: '',
        email: '',
        phone: '',
        contactPerson: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pincode: '',
        paymentTerms: 'Net 30 Days',
        creditLimit: '',
        remarks: '',
        isActive: true
      });
      setErrors({});
      focusElementAt(0, 0);
    } else {
      navigate('/suppliers');
    }
  };

  /* =========================================================================
   * 100% MOUSE-FREE DETERMINISTIC 2D SPATIAL ARROW KEY ENGINE
   * ========================================================================= */
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape: Cancel and go back
      if (e.key === 'Escape') {
        e.preventDefault();
        navigate(-1);
        return;
      }

      // F8: Quick Save
      if (e.key === 'F8') {
        e.preventDefault();
        handleSave(false);
        return;
      }

      // If user is inside a select or textarea, let Enter work naturally unless hotkeyed
      if (e.key === 'Enter') {
        if (spatialRow === 5) {
          e.preventDefault();
          if (spatialCol <= 1) navigate(-1);
          else if (spatialCol === 2) handleSave(true);
          else handleSave(false);
          return;
        }
        if (spatialRow === 3 && spatialCol >= 2) {
          e.preventDefault();
          handleChange('isActive', !formData.isActive);
          return;
        }
      }

      // Space on toggle switch
      if (e.key === ' ' || e.code === 'Space') {
        if ((spatialRow === 3 || spatialRow === 4) && spatialCol >= 2) {
          e.preventDefault();
          handleChange('isActive', !formData.isActive);
          return;
        }
      }

      // Arrow navigation
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        // Allow native horizontal typing inside inputs unless at boundary or using Alt/Ctrl
        const isTextInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
        const isAtStart = e.target.selectionStart === 0 && e.target.selectionEnd === 0;
        const isAtEnd =
          e.target.selectionStart === (e.target.value?.length || 0) &&
          e.target.selectionEnd === (e.target.value?.length || 0);

        if (e.key === 'ArrowRight') {
          if (!isTextInput || isAtEnd || e.altKey) {
            e.preventDefault();
            const nextCol = Math.min(3, spatialCol + 1);
            focusElementAt(spatialRow, nextCol);
            return;
          }
        }

        if (e.key === 'ArrowLeft') {
          if (!isTextInput || isAtStart || e.altKey) {
            e.preventDefault();
            const prevCol = Math.max(0, spatialCol - 1);
            focusElementAt(spatialRow, prevCol);
            return;
          }
        }

        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const nextRow = Math.min(5, spatialRow + 1);
          focusElementAt(nextRow, spatialCol);
          return;
        }

        if (e.key === 'ArrowUp') {
          e.preventDefault();
          const prevRow = Math.max(0, spatialRow - 1);
          focusElementAt(prevRow, spatialCol);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spatialRow, spatialCol, formData, focusElementAt, navigate]);

  return (
    <div className="w-full h-full flex-1 flex flex-col justify-between bg-[#f1f5f9] antialiased overflow-hidden p-0 gap-2.5">
      {/* =========================================================================
       * 1. HEADER & SECTION TITLE (Height: 48px)
       * ========================================================================= */}
      <header className="h-[48px] bg-white rounded-xl border border-slate-200/90 px-4 py-2 flex items-center justify-between flex-shrink-0 z-20 shadow-2xs">
        {/* Left: Icon + Title + Subtitle */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shadow-2xs flex-shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight tracking-tight">
              Add New Supplier
            </h1>
            <p className="text-xs text-slate-500 leading-none">
              Register a new supplier for your hotel & restaurant
            </p>
          </div>
        </div>

        {/* Top Tab Strip: Supplier Details (Active Blue) + Info Banner */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="bg-blue-600 text-white font-semibold text-xs px-4 py-1.5 rounded-lg shadow-2xs flex items-center gap-1.5 cursor-pointer"
          >
            <Building className="w-3.5 h-3.5" />
            <span>Supplier Details</span>
          </button>

          <div className="bg-blue-50/80 text-blue-700 text-xs px-3 py-1.5 rounded-lg border border-blue-100 items-center gap-1.5 hidden sm:flex">
            <Info className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <span>Fill in the details below to add a new supplier</span>
          </div>
        </div>
      </header>

      {/* =========================================================================
       * 2. MAIN 4-QUADRANT FORM GRID (Zero Viewport Overflow)
       * ========================================================================= */}
      <main className="grid grid-cols-12 gap-3 py-2 flex-1 overflow-hidden min-h-0">
        {/* -----------------------------------------------------------------------
         * CARD 1: SUPPLIER DETAILS (Col 1-6, Top-Left)
         * ----------------------------------------------------------------------- */}
        <section className="col-span-12 lg:col-span-6 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 flex flex-col justify-between overflow-y-auto min-h-0">
          <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-2.5 pb-2 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-blue-600" />
              <h2 className="font-bold text-sm text-slate-900 tracking-tight">
                Supplier Details
              </h2>
            </div>

            {/* Inputs Grid (2 Columns, 3 Rows) */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {/* Field 1: Supplier Name * */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Supplier Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Building className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['supplierName'] = el)}
                    type="text"
                    value={formData.supplierName}
                    onChange={e => handleChange('supplierName', e.target.value)}
                    onFocus={() => {
                      setSpatialRow(0);
                      setSpatialCol(0);
                    }}
                    placeholder="Enter supplier name"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none transition-all shadow-2xs ${
                      errors.supplierName
                        ? 'border-rose-400 bg-rose-50/30'
                        : spatialRow === 0 && spatialCol === 0
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
                {errors.supplierName && (
                  <p className="text-[10px] text-rose-600 mt-0.5">{errors.supplierName}</p>
                )}
              </div>

              {/* Field 2: Supplier Type * */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Supplier Type <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  ref={el => (fieldRefs.current['supplierType'] = el)}
                  value={formData.supplierType}
                  onChange={val => handleChange('supplierType', val)}
                  onFocus={() => {
                    setSpatialRow(0);
                    setSpatialCol(1);
                  }}
                  options={SUPPLIER_TYPES}
                  placeholder="Select Supplier Type"
                  error={!!errors.supplierType}
                  buttonClassName={`bg-slate-50 hover:bg-white focus:bg-white ${
                    errors.supplierType
                      ? 'border-rose-400 bg-rose-50/30'
                      : spatialRow === 0 && spatialCol === 1
                      ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                      : 'border-slate-300 text-slate-800'
                  }`}
                  size="sm"
                />
                {errors.supplierType && (
                  <p className="text-[10px] text-rose-600 mt-0.5">{errors.supplierType}</p>
                )}
              </div>

              {/* Field 3: GST Number */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">GST Number</label>
                <div className="relative">
                  <CreditCard className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['gstNumber'] = el)}
                    type="text"
                    value={formData.gstNumber}
                    onChange={e => handleChange('gstNumber', e.target.value.toUpperCase())}
                    onFocus={() => {
                      setSpatialRow(1);
                      setSpatialCol(0);
                    }}
                    placeholder="Enter GST Number"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none font-mono transition-all shadow-2xs ${
                      spatialRow === 1 && spatialCol === 0
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
              </div>

              {/* Field 4: Email Address */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['email'] = el)}
                    type="email"
                    value={formData.email}
                    onChange={e => handleChange('email', e.target.value)}
                    onFocus={() => {
                      setSpatialRow(1);
                      setSpatialCol(1);
                    }}
                    placeholder="Enter Email Address"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none transition-all shadow-2xs ${
                      spatialRow === 1 && spatialCol === 1
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
              </div>

              {/* Field 5: Phone Number * */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['phone'] = el)}
                    type="tel"
                    value={formData.phone}
                    onChange={e => handleChange('phone', e.target.value)}
                    onFocus={() => {
                      setSpatialRow(2);
                      setSpatialCol(0);
                    }}
                    placeholder="Enter Mobile Number"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none transition-all shadow-2xs ${
                      errors.phone
                        ? 'border-rose-400 bg-rose-50/30'
                        : spatialRow === 2 && spatialCol === 0
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
                {errors.phone && <p className="text-[10px] text-rose-600 mt-0.5">{errors.phone}</p>}
              </div>

              {/* Field 6: Contact Person */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Contact Person</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['contactPerson'] = el)}
                    type="text"
                    value={formData.contactPerson}
                    onChange={e => handleChange('contactPerson', e.target.value)}
                    onFocus={() => {
                      setSpatialRow(2);
                      setSpatialCol(1);
                    }}
                    placeholder="Enter Contact Person"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none transition-all shadow-2xs ${
                      spatialRow === 2 && spatialCol === 1
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
         * CARD 2: ADDRESS DETAILS (Col 7-12, Top-Right)
         * ----------------------------------------------------------------------- */}
        <section className="col-span-12 lg:col-span-6 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 flex flex-col justify-between overflow-y-auto min-h-0">
          <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-2.5 pb-2 border-b border-slate-100">
              <MapPin className="w-4 h-4 text-blue-600" />
              <h2 className="font-bold text-sm text-slate-900 tracking-tight">
                Address Details
              </h2>
            </div>

            {/* Inputs Grid (2 Columns) */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {/* Field 1: Address Line 1 * */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Address Line 1 <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Home className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['addressLine1'] = el)}
                    type="text"
                    value={formData.addressLine1}
                    onChange={e => handleChange('addressLine1', e.target.value)}
                    onFocus={() => {
                      setSpatialRow(0);
                      setSpatialCol(2);
                    }}
                    placeholder="Enter address line 1"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none transition-all shadow-2xs ${
                      errors.addressLine1
                        ? 'border-rose-400 bg-rose-50/30'
                        : spatialRow === 0 && spatialCol === 2
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
                {errors.addressLine1 && (
                  <p className="text-[10px] text-rose-600 mt-0.5">{errors.addressLine1}</p>
                )}
              </div>

              {/* Field 2: Address Line 2 */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Address Line 2</label>
                <div className="relative">
                  <Building className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['addressLine2'] = el)}
                    type="text"
                    value={formData.addressLine2}
                    onChange={e => handleChange('addressLine2', e.target.value)}
                    onFocus={() => {
                      setSpatialRow(0);
                      setSpatialCol(3);
                    }}
                    placeholder="Enter address line 2"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none transition-all shadow-2xs ${
                      spatialRow === 0 && spatialCol === 3
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
              </div>

              {/* Field 3: City * */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  City <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['city'] = el)}
                    type="text"
                    value={formData.city}
                    onChange={e => handleChange('city', e.target.value)}
                    onFocus={() => {
                      setSpatialRow(1);
                      setSpatialCol(2);
                    }}
                    placeholder="Enter city"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none transition-all shadow-2xs ${
                      errors.city
                        ? 'border-rose-400 bg-rose-50/30'
                        : spatialRow === 1 && spatialCol === 2
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
                {errors.city && <p className="text-[10px] text-rose-600 mt-0.5">{errors.city}</p>}
              </div>

              {/* Field 4: State * */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  State <span className="text-rose-500">*</span>
                </label>
                <MoliaanSelect
                  ref={el => (fieldRefs.current['state'] = el)}
                  value={formData.state}
                  onChange={val => handleChange('state', val)}
                  onFocus={() => {
                    setSpatialRow(1);
                    setSpatialCol(3);
                  }}
                  options={INDIAN_STATES}
                  placeholder="Select State"
                  error={!!errors.state}
                  buttonClassName={`bg-slate-50 hover:bg-white focus:bg-white ${
                    errors.state
                      ? 'border-rose-400 bg-rose-50/30'
                      : spatialRow === 1 && spatialCol === 3
                      ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                      : 'border-slate-300 text-slate-800'
                  }`}
                  size="sm"
                />
                {errors.state && <p className="text-[10px] text-rose-600 mt-0.5">{errors.state}</p>}
              </div>

              {/* Field 5: Pincode * */}
              <div className="col-span-2 sm:col-span-1">
                <label className="font-semibold text-slate-700 block mb-1">
                  Pincode <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Hash className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                  <input
                    ref={el => (fieldRefs.current['pincode'] = el)}
                    type="text"
                    maxLength={6}
                    value={formData.pincode}
                    onChange={e => handleChange('pincode', e.target.value)}
                    onFocus={() => {
                      setSpatialRow(2);
                      setSpatialCol(2);
                    }}
                    placeholder="Enter pincode"
                    className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none font-mono transition-all shadow-2xs ${
                      errors.pincode
                        ? 'border-rose-400 bg-rose-50/30'
                        : spatialRow === 2 && spatialCol === 2
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
                {errors.pincode && (
                  <p className="text-[10px] text-rose-600 mt-0.5">{errors.pincode}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
         * CARD 3: ADDITIONAL INFORMATION (Col 1-7, Bottom-Left)
         * ----------------------------------------------------------------------- */}
        <section className="col-span-12 lg:col-span-7 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 flex flex-col justify-between overflow-y-auto min-h-0">
          <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100">
              <FileText className="w-4 h-4 text-blue-600" />
              <h2 className="font-bold text-sm text-slate-900 tracking-tight">
                Additional Information
              </h2>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Row: Payment Terms + Credit Limit */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* Payment Terms */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Payment Terms</label>
                  <MoliaanSelect
                    ref={el => (fieldRefs.current['paymentTerms'] = el)}
                    value={formData.paymentTerms}
                    onChange={val => handleChange('paymentTerms', val)}
                    onFocus={() => {
                      setSpatialRow(3);
                      setSpatialCol(0);
                    }}
                    options={PAYMENT_TERMS_LIST}
                    buttonClassName={`bg-slate-50 hover:bg-white focus:bg-white ${
                      spatialRow === 3 && spatialCol === 0
                        ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                        : 'border-slate-300 text-slate-800'
                    }`}
                    size="sm"
                  />
                </div>

                {/* Credit Limit (₹) */}
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Credit Limit (₹)</label>
                  <div className="relative">
                    <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
                    <input
                      ref={el => (fieldRefs.current['creditLimit'] = el)}
                      type="number"
                      step="1000"
                      value={formData.creditLimit}
                      onChange={e => handleChange('creditLimit', e.target.value)}
                      onFocus={() => {
                        setSpatialRow(3);
                        setSpatialCol(1);
                      }}
                      placeholder="Enter Credit Limit"
                      className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs pl-8 pr-2.5 py-1.5 rounded-lg border outline-none font-mono transition-all shadow-2xs ${
                        spatialRow === 3 && spatialCol === 1
                          ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                          : 'border-slate-300'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Remarks Textarea */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Remarks</label>
                <textarea
                  ref={el => (fieldRefs.current['remarks'] = el)}
                  rows="2"
                  value={formData.remarks}
                  onChange={e => handleChange('remarks', e.target.value)}
                  onFocus={() => {
                    setSpatialRow(4);
                    setSpatialCol(0);
                  }}
                  placeholder="Enter remarks (optional)"
                  className={`w-full bg-slate-50 hover:bg-white focus:bg-white text-xs p-2 rounded-lg border outline-none transition-all shadow-2xs resize-none ${
                    spatialRow === 4 && spatialCol <= 1
                      ? 'ring-2 ring-blue-600 border-blue-600 bg-white'
                      : 'border-slate-300'
                  }`}
                />
              </div>
            </div>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
         * CARD 4: STATUS (Col 8-12, Bottom-Right)
         * ----------------------------------------------------------------------- */}
        <section className="col-span-12 lg:col-span-5 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 flex flex-col justify-between overflow-y-auto min-h-0">
          <div>
            {/* Header */}
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <h2 className="font-bold text-sm text-slate-900 tracking-tight">Status</h2>
            </div>

            {/* Toggle Switch Box */}
            <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/90 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold text-xs text-slate-900">Active Supplier</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Enable or disable supplier for new purchase orders
                  </p>
                </div>

                {/* iOS-Style Switch */}
                <button
                  ref={el => (fieldRefs.current['isActive'] = el)}
                  type="button"
                  role="switch"
                  aria-checked={formData.isActive}
                  onClick={() => handleChange('isActive', !formData.isActive)}
                  onFocus={() => {
                    setSpatialRow(3);
                    setSpatialCol(2);
                  }}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    formData.isActive ? 'bg-blue-600' : 'bg-slate-300'
                  } ${
                    (spatialRow === 3 || spatialRow === 4) && spatialCol >= 2
                      ? 'ring-2 ring-blue-600 ring-offset-2'
                      : ''
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      formData.isActive ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Status Pill */}
              {formData.isActive ? (
                <div className="bg-emerald-50 text-emerald-700 text-xs px-2.5 py-1.5 rounded-lg border border-emerald-200 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Supplier will be available for purchase orders</span>
                </div>
              ) : (
                <div className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>Supplier is currently inactive and hidden from new orders</span>
                </div>
              )}
            </div>
          </div>

          <div className="text-[11px] text-slate-400 italic pt-1">
            * Required fields must be completed before saving.
          </div>
        </section>
      </main>

      {/* =========================================================================
       * 3. PINNED ACTION FOOTER (Height: 48px, Zero Scroll Required)
       * ========================================================================= */}
      <footer className="h-[48px] bg-white rounded-xl border border-slate-200/90 px-4 flex items-center justify-between flex-shrink-0 z-20 shadow-xs">
        {/* Left: ← Cancel */}
        <div>
          <button
            ref={el => (fieldRefs.current['cancelBtn'] = el)}
            type="button"
            onClick={() => navigate(-1)}
            onFocus={() => {
              setSpatialRow(5);
              setSpatialCol(0);
            }}
            className={`border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold px-4 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all ${
              spatialRow === 5 && spatialCol <= 1
                ? 'ring-2 ring-blue-600 border-blue-600 bg-slate-50'
                : ''
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        </div>

        {/* Right Actions: Save & Add More | ✓ Save Supplier */}
        <div className="flex items-center gap-2">
          {/* Save & Add More */}
          <button
            ref={el => (fieldRefs.current['saveMoreBtn'] = el)}
            type="button"
            onClick={() => handleSave(true)}
            onFocus={() => {
              setSpatialRow(5);
              setSpatialCol(2);
            }}
            className={`border border-blue-200 text-blue-600 hover:bg-blue-50 font-semibold px-4 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all bg-white ${
              spatialRow === 5 && spatialCol === 2
                ? 'ring-2 ring-blue-600 border-blue-600 bg-blue-50'
                : ''
            }`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Save & Add More</span>
          </button>

          {/* ✓ Save Supplier */}
          <button
            ref={el => (fieldRefs.current['saveBtn'] = el)}
            type="button"
            onClick={() => handleSave(false)}
            onFocus={() => {
              setSpatialRow(5);
              setSpatialCol(3);
            }}
            className={`bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer transition-all ${
              spatialRow === 5 && spatialCol === 3
                ? 'ring-2 ring-blue-400 ring-offset-1'
                : ''
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>Save Supplier</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

export default AddSupplierModule;
