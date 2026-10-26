import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHotel } from '../../../Context/HotelContext';
import ShortcutBadge from '../../../Utils/ShortcutBadge';
import {
  ArrowLeft,
  Building2,
  Building,
  Search,
  Plus,
  Trash2,
  FileDown,
  FileSpreadsheet,
  Check,
  CheckCircle2,
  RotateCcw,
  Calendar,
  ArrowRight,
  Phone,
  Mail,
  FileText,
  CreditCard,
  AlertCircle,
  Copy,
  Sparkles,
  Upload,
  Users,
  ShieldCheck,
  X,
  ExternalLink
} from 'lucide-react';
import { handleFormKeyDown, scrollElementIntoSafeView, useFormEnterNavigation } from '../../../Utils/formNavigation';
import MoliaanSelect from '../../Common/MoliaanSelect';


/* =========================================================================
 * STATIC MOCK DATA: CORPORATE ACCOUNTS & ROOM TYPES
 * ========================================================================= */
const CORPORATE_COMPANIES = [
  {
    id: 'CORP-01',
    name: 'Moliaan Techno Services Pvt. Ltd.',
    gst: '23AAMCM1234K1Z6',
    pan: 'AAMCM1234K',
    address: '123, IT Park, Chhindwara, Madhya Pradesh - 480001',
    contactPerson: 'Sonu Pal',
    mobile: '+91 97558 99499',
    email: 'accounts@moliaan.com',
    status: 'Active',
    creditLimit: 100000,
    outstanding: 32500,
    paymentTerms: '30 Days'
  },
  {
    id: 'CORP-02',
    name: 'Tata Consultancy Services Ltd.',
    gst: '27AABCT2042K1Z9',
    pan: 'AABCT2042K',
    address: 'TCS Infopark, Hinjewadi Phase 3, Pune, MH - 411057',
    contactPerson: 'Priya Nambiar',
    mobile: '+91 98221 55600',
    email: 'travel.desk@tcs.com',
    status: 'Active',
    creditLimit: 250000,
    outstanding: 84000,
    paymentTerms: '45 Days'
  },
  {
    id: 'CORP-03',
    name: 'Reliance Industries Limited',
    gst: '24AAACR5055K1Z1',
    pan: 'AAACR5055K',
    address: 'Maker Chambers IV, Nariman Point, Mumbai, MH - 400021',
    contactPerson: 'Aditya Singhania',
    mobile: '+91 91672 33410',
    email: 'hospitality.desk@ril.com',
    status: 'Active',
    creditLimit: 500000,
    outstanding: 112000,
    paymentTerms: '30 Days'
  }
];

const AVAILABLE_ROOM_TYPES = [
  { type: 'Deluxe Room', defaultRate: 2500, maxAdults: 2, maxChildren: 1 },
  { type: 'Executive Room', defaultRate: 3500, maxAdults: 2, maxChildren: 1 },
  { type: 'Suite Room', defaultRate: 5000, maxAdults: 2, maxChildren: 2 },
  { type: 'Family Room', defaultRate: 4000, maxAdults: 4, maxChildren: 2 }
];

// Focus Zones
const ZONE_0_HEADER = 0;
const ZONE_1_COMPANY = 1;
const ZONE_2_BOOKING = 2;
const ZONE_3_ROOMS = 3;
const ZONE_4_GUESTS = 4;
const ZONE_5_SIDEBAR = 5;

// Refined focus class matching enterprise SaaS look
const FOCUS_RING = 'ring-2 ring-blue-500 ring-offset-1 border-blue-500 outline-none transition-all duration-100 shadow-sm';

export const CorporateBookingModule = () => {
  const navigate = useNavigate();
  const { addNewBooking, notify } = useHotel();

  // Selected Company State
  const [selectedCompany, setSelectedCompany] = useState(CORPORATE_COMPANIES[0]);
  const [companySearchQuery, setCompanySearchQuery] = useState('');
  const [showCompanyListModal, setShowCompanyListModal] = useState(false);
  const [showNewCompanyModal, setShowNewCompanyModal] = useState(false);

  // New Company Modal Form State
  const [newCompanyForm, setNewCompanyForm] = useState({
    name: '',
    gst: '',
    pan: '',
    address: '',
    contactPerson: '',
    mobile: '',
    email: '',
    creditLimit: 100000
  });

  // Section 2: Booking Details State
  const [checkInDate, setCheckInDate] = useState('18-09-2026 Thu');
  const [checkOutDate, setCheckOutDate] = useState('20-09-2026 Sat');
  const [nights, setNights] = useState(2);
  const [bookingSource, setBookingSource] = useState('Corporate');
  const [ratePlan, setRatePlan] = useState('Corporate Rate');
  const [purposeOfVisit, setPurposeOfVisit] = useState('Business Meeting');
  const [referencePoNo, setReferencePoNo] = useState('PO-2026-0918');
  const [department, setDepartment] = useState('IT Team');
  const [specialRequest, setSpecialRequest] = useState('Early check-in, Meeting room');

  // Section 3: Room Allocation State
  const [allocatedRooms, setAllocatedRooms] = useState([
    { id: 1, type: 'Deluxe Room', roomCount: 2, adults: 2, children: 0, rate: 2500 },
    { id: 2, type: 'Executive Room', roomCount: 2, adults: 2, children: 0, rate: 3500 },
    { id: 3, type: 'Suite Room', roomCount: 1, adults: 2, children: 0, rate: 5000 }
  ]);

  // Section 4: Guest List State
  const [guests, setGuests] = useState([
    { id: 1, name: 'Amit Sharma', mobile: '+91 98221 44100', email: 'amit.s@moliaan.com', idProof: 'Aadhaar Card', idNumber: '4920 1829 4412', department: 'IT Core' },
    { id: 2, name: 'Neha Verma', mobile: '+91 94220 88123', email: 'neha.v@moliaan.com', idProof: 'Passport', idNumber: 'P8829104', department: 'QA Lead' },
    { id: 3, name: 'Rohit Sahu', mobile: '+91 97110 56214', email: 'rohit.s@moliaan.com', idProof: 'Driving License', idNumber: 'MP28-2021-99', department: 'DevOps' }
  ]);

  // Right Sidebar: Billing & Financial Controls
  const [billingType, setBillingType] = useState('Company Account'); // 'Company Account' | 'Direct Payment'
  const [paymentTerms, setPaymentTerms] = useState('30 Days');
  const [invoiceTo, setInvoiceTo] = useState('Company'); // 'Company' | 'Department'
  const [gstApplicable, setGstApplicable] = useState(true);
  const [gstNumber, setGstNumber] = useState('23AAMCM1234K1Z6');
  const [remarksForInvoice, setRemarksForInvoice] = useState('Monthly corporate stay - IT team');
  const [notes, setNotes] = useState('Team arriving by 10 AM. Please arrange early check-in.');

  // Keyboard Focus Manager State
  const [activeZone, setActiveZone] = useState(ZONE_2_BOOKING);
  const [zone1Index, setZone1Index] = useState(0); // 0: Search input, 1: + New Company, 2: View List, 3: Change
  const [zone2Index, setZone2Index] = useState(0); // 0..10 fields in Section 2
  const [zone3Index, setZone3Index] = useState(0); // rows in Room Allocation
  const [zone4Index, setZone4Index] = useState(0); // rows in Guest List
  const [zone5Index, setZone5Index] = useState(7); // 0..7 controls in right sidebar (7 is Continue, 6 is Draft)

  const containerRef = useRef(null);
  const controlRefs = useRef({});

  // Enable automated form Enter-to-Next focus navigation
  useFormEnterNavigation(containerRef);

  // Container-safe auto-scroll helper
  const scrollElementIntoSafeView = useCallback((element) => {
    if (!element) return;
    const container = document.getElementById('main-scroll-container');
    if (!container) {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    const rect = element.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const topBuffer = 90;
    const bottomBuffer = 70;

    if (rect.top < containerRect.top + topBuffer) {
      container.scrollBy({
        top: rect.top - containerRect.top - topBuffer,
        behavior: 'smooth'
      });
    } else if (rect.bottom > containerRect.bottom - bottomBuffer) {
      container.scrollBy({
        top: rect.bottom - containerRect.bottom + bottomBuffer,
        behavior: 'smooth'
      });
    }
  }, []);

  // Sync scroll when focus changes
  useEffect(() => {
    let targetKey = null;
    if (activeZone === ZONE_0_HEADER) targetKey = 'header-back';
    else if (activeZone === ZONE_1_COMPANY) targetKey = `company-ctrl-${zone1Index}`;
    else if (activeZone === ZONE_2_BOOKING) targetKey = `booking-field-${zone2Index}`;
    else if (activeZone === ZONE_3_ROOMS) targetKey = `room-row-${zone3Index}`;
    else if (activeZone === ZONE_4_GUESTS) targetKey = `guest-row-${zone4Index}`;
    else if (activeZone === ZONE_5_SIDEBAR) targetKey = `sidebar-ctrl-${zone5Index}`;

    if (targetKey && controlRefs.current[targetKey]) {
      const el = controlRefs.current[targetKey];
      if (document.activeElement !== el && typeof el.focus === 'function') {
        el.focus();
      }
      scrollElementIntoSafeView(el, 80);
    }
  }, [activeZone, zone1Index, zone2Index, zone3Index, zone4Index, zone5Index]);

  // Derived Calculations
  const totalRooms = useMemo(() => {
    return allocatedRooms.reduce((acc, r) => acc + (Number(r.roomCount) || 0), 0);
  }, [allocatedRooms]);

  const totalGuests = useMemo(() => {
    return allocatedRooms.reduce((acc, r) => acc + (Number(r.adults) || 0) + (Number(r.children) || 0), 0);
  }, [allocatedRooms]);

  const totalRoomCharges = useMemo(() => {
    return allocatedRooms.reduce((acc, r) => acc + (Number(r.roomCount) || 0) * (Number(r.rate) || 0), 0);
  }, [allocatedRooms]);

  const totalStayCharges = useMemo(() => {
    return totalRoomCharges * (Number(nights) || 1);
  }, [totalRoomCharges, nights]);

  const taxesAmount = useMemo(() => {
    if (!gstApplicable) return 0;
    return Math.round(totalStayCharges * 0.12); // 12% GST
  }, [totalStayCharges, gstApplicable]);

  const grandTotal = totalStayCharges + taxesAmount;
  const availableCredit = (selectedCompany.creditLimit || 100000) - (selectedCompany.outstanding || 0);

  // Room Allocation Actions
  const handleAddRoomRow = () => {
    const newId = Date.now();
    setAllocatedRooms((prev) => [
      ...prev,
      { id: newId, type: 'Deluxe Room', roomCount: 1, adults: 2, children: 0, rate: 2500 }
    ]);
    notify('Added new room row to allocation table', 'info');
  };

  const handleDeleteRoomRow = (id) => {
    if (allocatedRooms.length <= 1) {
      notify('At least one room type must remain allocated', 'warning');
      return;
    }
    setAllocatedRooms((prev) => prev.filter((r) => r.id !== id));
    notify('Removed room allocation row', 'info');
  };

  const handleUpdateRoomRow = (id, field, value) => {
    setAllocatedRooms((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (field === 'type') {
          const match = AVAILABLE_ROOM_TYPES.find((t) => t.type === value);
          return { ...r, type: value, rate: match ? match.defaultRate : r.rate };
        }
        return { ...r, [field]: value };
      })
    );
  };

  // Assign Rooms Automatically (F6)
  const handleAssignRoomsAutomatically = () => {
    notify('Automatic inventory allocation assigned: Block A (Rooms 201-205)', 'success');
  };

  // Guest List Actions
  const handleAddGuest = () => {
    const newGuest = {
      id: Date.now(),
      name: '',
      mobile: '+91 ',
      email: '',
      idProof: 'Aadhaar Card',
      idNumber: '',
      department: department || 'General'
    };
    setGuests((prev) => [...prev, newGuest]);
    notify('New guest row appended (F4)', 'info');
  };

  const handleDeleteGuest = (id) => {
    setGuests((prev) => prev.filter((g) => g.id !== id));
    notify('Guest record removed', 'info');
  };

  // Reset Form (F2)
  const handleResetForm = () => {
    setCheckInDate('18-09-2026 Thu');
    setCheckOutDate('20-09-2026 Sat');
    setNights(2);
    setBookingSource('Corporate');
    setRatePlan('Corporate Rate');
    setPurposeOfVisit('Business Meeting');
    setReferencePoNo('PO-2026-0918');
    setDepartment('IT Team');
    setSpecialRequest('Early check-in, Meeting room');
    setAllocatedRooms([
      { id: 1, type: 'Deluxe Room', roomCount: 2, adults: 2, children: 0, rate: 2500 },
      { id: 2, type: 'Executive Room', roomCount: 2, adults: 2, children: 0, rate: 3500 },
      { id: 3, type: 'Suite Room', roomCount: 1, adults: 2, children: 0, rate: 5000 }
    ]);
    notify('Corporate booking form reset to defaults (F2)', 'info');
  };

  // Save as Draft (F8)
  const handleSaveDraft = () => {
    notify(`Corporate booking draft saved: DRAFT-CORP-${Date.now().toString().slice(-4)}`, 'success');
  };

  // Continue / Confirm (F7)
  const handleContinue = () => {
    const bookingPayload = {
      guestName: `${selectedCompany.name} (${selectedCompany.contactPerson})`,
      phone: selectedCompany.mobile,
      email: selectedCompany.email,
      roomType: allocatedRooms[0]?.type || 'Deluxe Room',
      roomNumber: 'Multiple (5 Rooms)',
      checkIn: checkInDate,
      checkOut: checkOutDate,
      source: `Corporate: ${selectedCompany.name}`,
      amount: grandTotal,
      nights,
      guestsCount: `${totalGuests} Guests (${totalRooms} Rooms)`,
      status: 'Confirmed'
    };

    addNewBooking(bookingPayload);
    notify(`Corporate Reservation confirmed for ${selectedCompany.name}! Folio and corporate ledger updated.`, 'success');
    navigate('/reservations');
  };

  // Keyboard Event Handlers
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeEl = document.activeElement;
      const isInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'SELECT' || activeEl.tagName === 'TEXTAREA');

      // Global Hotkeys
      if (e.key === 'Escape') {
        e.preventDefault();
        navigate('/reservations');
        return;
      }

      if (e.key === 'F2') {
        e.preventDefault();
        handleResetForm();
        return;
      }

      if (e.key === 'F3') {
        e.preventDefault();
        if (activeZone === ZONE_3_ROOMS) {
          handleAddRoomRow();
        } else {
          setShowNewCompanyModal(true);
        }
        return;
      }

      if (e.key === 'F4') {
        e.preventDefault();
        handleAddGuest();
        return;
      }

      if (e.key === 'F5') {
        e.preventDefault();
        setActiveZone(ZONE_1_COMPANY);
        setZone1Index(0);
        const searchInput = controlRefs.current['company-ctrl-0'];
        if (searchInput) searchInput.focus();
        notify('Focused Corporate Company Search (F5)', 'info');
        return;
      }

      if (e.key === 'F6') {
        e.preventDefault();
        handleAssignRoomsAutomatically();
        return;
      }

      if (e.key === 'F7') {
        e.preventDefault();
        handleContinue();
        return;
      }

      if (e.key === 'F8') {
        e.preventDefault();
        handleSaveDraft();
        return;
      }

      // When Enter is pressed inside an input field, advance to the next field
      if (isInput && e.key === 'Enter') {
        handleFormKeyDown(e);
        return;
      }

      // Ignore normal character keys while typing inside inputs
      if (isInput && e.key !== 'Tab' && e.key !== 'Escape') {
        return;
      }

      // Tab / Shift + Tab (Clean Inter-Zone Jumping)
      if (e.key === 'Tab') {
        e.preventDefault();
        if (e.shiftKey) {
          setActiveZone((prev) => (prev <= ZONE_0_HEADER ? ZONE_5_SIDEBAR : prev - 1));
        } else {
          setActiveZone((prev) => (prev >= ZONE_5_SIDEBAR ? ZONE_0_HEADER : prev + 1));
        }
        return;
      }

      // Intra-Zone Keyboard Navigation
      if (activeZone === ZONE_0_HEADER) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate('/reservations');
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveZone(ZONE_1_COMPANY);
        }
      } else if (activeZone === ZONE_1_COMPANY) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setZone1Index((prev) => Math.min(prev + 1, 3));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setZone1Index((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveZone(ZONE_2_BOOKING);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (zone1Index === 1) setShowNewCompanyModal(true);
          else if (zone1Index === 2 || zone1Index === 3) setShowCompanyListModal(true);
        }
      } else if (activeZone === ZONE_2_BOOKING) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setZone2Index((prev) => Math.min(prev + 1, 10));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setZone2Index((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setActiveZone(ZONE_3_ROOMS);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setActiveZone(ZONE_1_COMPANY);
        }
      } else if (activeZone === ZONE_3_ROOMS) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (zone3Index < allocatedRooms.length - 1) {
            setZone3Index((prev) => prev + 1);
          } else {
            setActiveZone(ZONE_4_GUESTS);
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (zone3Index > 0) {
            setZone3Index((prev) => prev - 1);
          } else {
            setActiveZone(ZONE_2_BOOKING);
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setActiveZone(ZONE_5_SIDEBAR);
        }
      } else if (activeZone === ZONE_4_GUESTS) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (zone4Index < guests.length - 1) {
            setZone4Index((prev) => prev + 1);
          } else {
            setActiveZone(ZONE_5_SIDEBAR);
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (zone4Index > 0) {
            setZone4Index((prev) => prev - 1);
          } else {
            setActiveZone(ZONE_3_ROOMS);
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setActiveZone(ZONE_5_SIDEBAR);
        }
      } else if (activeZone === ZONE_5_SIDEBAR) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setZone5Index((prev) => Math.min(prev + 1, 7));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setZone5Index((prev) => Math.max(prev - 1, 0));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setActiveZone(ZONE_3_ROOMS);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (zone5Index === 7) handleContinue();
          else if (zone5Index === 6) handleSaveDraft();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeZone,
    zone1Index,
    zone2Index,
    zone3Index,
    zone4Index,
    zone5Index,
    allocatedRooms.length,
    guests.length,
    handleResetForm,
    handleAssignRoomsAutomatically,
    handleContinue,
    handleSaveDraft,
    handleAddGuest,
    handleAddRoomRow,
    navigate,
    notify
  ]);

  return (
    <div ref={containerRef} data-form-container="true" className="space-y-5 pb-12">
      {/* =====================================================================
       * 1. PAGE HEADER (ZONE 0)
       * ===================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Corporate Booking</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200 uppercase">
              B2B Ledger
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Create booking for company / corporate guest</p>
        </div>

        {/* Back Esc Button */}
        <button
          ref={(el) => (controlRefs.current['header-back'] = el)}
          type="button"
          onClick={() => navigate('/reservations')}
          className={`bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-2xs transition-all cursor-pointer ${
            activeZone === ZONE_0_HEADER ? FOCUS_RING : ''
          }`}
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>← Back</span>
          <ShortcutBadge variant="dark" size="xs">Esc</ShortcutBadge>
        </button>
      </div>

      {/* =====================================================================
       * MAIN CONTENT: 2-COLUMN ARCHITECTURE
       * ===================================================================== */}
      <div className="flex flex-col lg:flex-row items-start gap-6">
        {/* ===================================================================
         * LEFT COLUMN (~72% width - Form Sections)
         * =================================================================== */}
        <div className="w-full lg:w-[72%] space-y-5">
          {/* -----------------------------------------------------------------
           * SECTION 1: CORPORATE / COMPANY DETAILS (ZONE 1)
           * ----------------------------------------------------------------- */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  1. Corporate / Company Details
                </h2>
                <p className="text-xs text-slate-500">Search or select company</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  ref={(el) => (controlRefs.current['company-ctrl-1'] = el)}
                  type="button"
                  onClick={() => setShowNewCompanyModal(true)}
                  className={`border border-blue-600 text-blue-600 hover:bg-blue-50 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                    activeZone === ZONE_1_COMPANY && zone1Index === 1 ? FOCUS_RING : ''
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ New Company</span>
                  <ShortcutBadge variant="primary" size="xs">F3</ShortcutBadge>
                </button>
                <button
                  ref={(el) => (controlRefs.current['company-ctrl-2'] = el)}
                  type="button"
                  onClick={() => setShowCompanyListModal(true)}
                  className={`border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                    activeZone === ZONE_1_COMPANY && zone1Index === 2 ? FOCUS_RING : ''
                  }`}
                >
                  <Building className="w-3.5 h-3.5 text-slate-500" />
                  <span>View Corporate List</span>
                </button>
              </div>
            </div>

            {/* Search Input Row */}
            <div className="relative">
              <div
                ref={(el) => (controlRefs.current['company-ctrl-0'] = el)}
                onClick={() => { setActiveZone(ZONE_1_COMPANY); setZone1Index(0); }}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-300 bg-white ${
                  activeZone === ZONE_1_COMPANY && zone1Index === 0 ? FOCUS_RING : ''
                }`}
              >
                <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search company name, GST No., contact person... (F5)"
                  value={companySearchQuery}
                  onChange={(e) => setCompanySearchQuery(e.target.value)}
                  className="w-full text-xs text-slate-900 placeholder:text-slate-400 bg-transparent outline-none"
                />
                <ShortcutBadge variant="default" size="xs">F5</ShortcutBadge>
              </div>
            </div>

            {/* Selected Company Preview Card */}
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-blue-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-2xs">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{selectedCompany.name}</h3>
                    <div className="flex items-center gap-2 text-[11px] text-slate-600 font-mono mt-0.5">
                      <span>GST: <strong className="text-slate-800">{selectedCompany.gst}</strong></span>
                      <span>•</span>
                      <span>PAN: <strong className="text-slate-800">{selectedCompany.pan}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-300 font-bold text-xs px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    {selectedCompany.status}
                  </span>
                  <button
                    ref={(el) => (controlRefs.current['company-ctrl-3'] = el)}
                    type="button"
                    onClick={() => setShowCompanyListModal(true)}
                    className={`px-3 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all ${
                      activeZone === ZONE_1_COMPANY && zone1Index === 3 ? FOCUS_RING : ''
                    }`}
                  >
                    Change Company
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Registered Office</span>
                  <span className="text-slate-700 font-medium">{selectedCompany.address}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Contact Person & Direct Desk</span>
                  <span className="text-slate-800 font-semibold">{selectedCompany.contactPerson}</span>
                  <span className="text-slate-500 text-[11px] ml-2 font-mono">{selectedCompany.mobile} • {selectedCompany.email}</span>
                </div>
              </div>
            </div>
          </div>

          {/* -----------------------------------------------------------------
           * SECTION 2: BOOKING DETAILS (GRID FORM) (ZONE 2)
           * ----------------------------------------------------------------- */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                2. Booking Details
              </h2>
              <span className="text-xs text-slate-500 font-mono">Dates & Operational Attributes</span>
            </div>

            {/* Row 1: Check-in, Check-out, Nights, Rooms, Guests, Source, Rate Plan */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 text-xs">
              {/* 0. Check-in Date */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Check-in Date</label>
                <input
                  ref={(el) => (controlRefs.current['booking-field-0'] = el)}
                  type="text"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  onFocus={() => { setActiveZone(ZONE_2_BOOKING); setZone2Index(0); }}
                  className={`w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800 bg-white ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 0 ? FOCUS_RING : ''
                  }`}
                />
              </div>

              {/* 1. Check-out Date */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Check-out Date</label>
                <input
                  ref={(el) => (controlRefs.current['booking-field-1'] = el)}
                  type="text"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  onFocus={() => { setActiveZone(ZONE_2_BOOKING); setZone2Index(1); }}
                  className={`w-full p-2.5 rounded-xl border border-slate-300 font-semibold text-slate-800 bg-white ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 1 ? FOCUS_RING : ''
                  }`}
                />
              </div>

              {/* 2. Nights */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Nights</label>
                <div
                  ref={(el) => (controlRefs.current['booking-field-2'] = el)}
                  className={`p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-center font-bold text-slate-900 ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 2 ? FOCUS_RING : ''
                  }`}
                >
                  {nights}N
                </div>
              </div>

              {/* 3. No. of Rooms */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Total Rooms</label>
                <div
                  ref={(el) => (controlRefs.current['booking-field-3'] = el)}
                  className={`p-2.5 rounded-xl border border-slate-200 bg-blue-50 text-center font-bold text-blue-900 ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 3 ? FOCUS_RING : ''
                  }`}
                >
                  {totalRooms} Rooms
                </div>
              </div>

              {/* 4. No. of Guests */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Total Guests</label>
                <div
                  ref={(el) => (controlRefs.current['booking-field-4'] = el)}
                  className={`p-2.5 rounded-xl border border-slate-200 bg-blue-50 text-center font-bold text-blue-900 ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 4 ? FOCUS_RING : ''
                  }`}
                >
                  {totalGuests} Guests
                </div>
              </div>

              {/* 5. Booking Source */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Source</label>
                <MoliaanSelect
                  ref={(el) => (controlRefs.current['booking-field-5'] = el)}
                  value={bookingSource}
                  onChange={(val) => setBookingSource(val)}
                  onFocus={() => { setActiveZone(ZONE_2_BOOKING); setZone2Index(5); }}
                  options={['Corporate', 'Direct Web', 'Travel Agent', 'Phone Booking']}
                  buttonClassName={activeZone === ZONE_2_BOOKING && zone2Index === 5 ? FOCUS_RING : ''}
                  size="md"
                />
              </div>

              {/* 6. Rate Plan */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Rate Plan</label>
                <MoliaanSelect
                  ref={(el) => (controlRefs.current['booking-field-6'] = el)}
                  value={ratePlan}
                  onChange={(val) => setRatePlan(val)}
                  onFocus={() => { setActiveZone(ZONE_2_BOOKING); setZone2Index(6); }}
                  options={['Corporate Rate', 'Best Available Rate', 'Long Stay Contract']}
                  buttonClassName={activeZone === ZONE_2_BOOKING && zone2Index === 6 ? FOCUS_RING : ''}
                  size="md"
                />
              </div>
            </div>

            {/* Row 2: Purpose of Visit, Reference / PO No., Department, Special Request */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-1">
              {/* 7. Purpose of Visit */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Purpose of Visit</label>
                <input
                  ref={(el) => (controlRefs.current['booking-field-7'] = el)}
                  type="text"
                  value={purposeOfVisit}
                  onChange={(e) => setPurposeOfVisit(e.target.value)}
                  onFocus={() => { setActiveZone(ZONE_2_BOOKING); setZone2Index(7); }}
                  className={`w-full p-2.5 rounded-xl border border-slate-300 font-medium text-slate-800 ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 7 ? FOCUS_RING : ''
                  }`}
                />
              </div>

              {/* 8. Reference / PO No. */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Reference / PO No.</label>
                <input
                  ref={(el) => (controlRefs.current['booking-field-8'] = el)}
                  type="text"
                  value={referencePoNo}
                  onChange={(e) => setReferencePoNo(e.target.value)}
                  onFocus={() => { setActiveZone(ZONE_2_BOOKING); setZone2Index(8); }}
                  className={`w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-blue-700 ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 8 ? FOCUS_RING : ''
                  }`}
                />
              </div>

              {/* 9. Department */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Department</label>
                <input
                  ref={(el) => (controlRefs.current['booking-field-9'] = el)}
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  onFocus={() => { setActiveZone(ZONE_2_BOOKING); setZone2Index(9); }}
                  className={`w-full p-2.5 rounded-xl border border-slate-300 font-medium text-slate-800 ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 9 ? FOCUS_RING : ''
                  }`}
                />
              </div>

              {/* 10. Special Request */}
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Special Request</label>
                <input
                  ref={(el) => (controlRefs.current['booking-field-10'] = el)}
                  type="text"
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  onFocus={() => { setActiveZone(ZONE_2_BOOKING); setZone2Index(10); }}
                  className={`w-full p-2.5 rounded-xl border border-slate-300 font-medium text-slate-800 ${
                    activeZone === ZONE_2_BOOKING && zone2Index === 10 ? FOCUS_RING : ''
                  }`}
                />
              </div>
            </div>
          </div>

          {/* -----------------------------------------------------------------
           * SECTION 3: ROOM ALLOCATION (ZONE 3)
           * ----------------------------------------------------------------- */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  3. Room Allocation
                </h2>
                <p className="text-xs text-slate-500">Assign inventory categories and tariff distribution</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAssignRoomsAutomatically}
                  className="bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-2xs transition-all"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Assign Rooms Automatically</span>
                  <ShortcutBadge variant="primary" size="xs">F6</ShortcutBadge>
                </button>
                <button
                  type="button"
                  onClick={handleAddRoomRow}
                  className="border border-blue-600 text-blue-600 hover:bg-blue-50 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Room</span>
                  <ShortcutBadge variant="outline" size="xs">F3</ShortcutBadge>
                </button>
              </div>
            </div>

            {/* Room Allocation Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3 text-center w-10">#</th>
                    <th className="py-3 px-4">Room Type</th>
                    <th className="py-3 px-3 text-center">Number of Rooms</th>
                    <th className="py-3 px-3 text-center">Adults</th>
                    <th className="py-3 px-3 text-center">Children</th>
                    <th className="py-3 px-3 text-right">Rate (₹)</th>
                    <th className="py-3 px-4 text-right">Total (₹)</th>
                    <th className="py-3 px-3 text-center w-14">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allocatedRooms.map((room, idx) => {
                    const rowTotal = (Number(room.roomCount) || 0) * (Number(room.rate) || 0);
                    const isFocused = activeZone === ZONE_3_ROOMS && zone3Index === idx;

                    return (
                      <tr
                        key={room.id}
                        ref={(el) => (controlRefs.current[`room-row-${idx}`] = el)}
                        onClick={() => { setActiveZone(ZONE_3_ROOMS); setZone3Index(idx); }}
                        className={`transition-all ${
                          isFocused ? 'bg-blue-50/70 border-l-4 border-blue-600' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="py-3 px-3 text-center font-mono font-bold text-slate-400">
                          {idx + 1}
                        </td>

                        {/* Room Type Selector */}
                        <td className="py-3 px-4">
                          <MoliaanSelect
                            value={room.type}
                            onChange={(val) => handleUpdateRoomRow(room.id, 'type', val)}
                            options={AVAILABLE_ROOM_TYPES.map((t) => t.type)}
                            size="sm"
                          />
                        </td>

                        {/* Number of Rooms Counter */}
                        <td className="py-3 px-3 text-center">
                          <input
                            type="number"
                            min="1"
                            value={room.roomCount}
                            onChange={(e) => handleUpdateRoomRow(room.id, 'roomCount', Math.max(1, Number(e.target.value)))}
                            className="w-16 p-1.5 rounded-lg border border-slate-300 font-bold text-center font-mono text-slate-900"
                          />
                        </td>

                        {/* Adults */}
                        <td className="py-3 px-3 text-center">
                          <input
                            type="number"
                            min="1"
                            value={room.adults}
                            onChange={(e) => handleUpdateRoomRow(room.id, 'adults', Math.max(1, Number(e.target.value)))}
                            className="w-14 p-1.5 rounded-lg border border-slate-300 font-medium text-center font-mono text-slate-800"
                          />
                        </td>

                        {/* Children */}
                        <td className="py-3 px-3 text-center">
                          <input
                            type="number"
                            min="0"
                            value={room.children}
                            onChange={(e) => handleUpdateRoomRow(room.id, 'children', Math.max(0, Number(e.target.value)))}
                            className="w-14 p-1.5 rounded-lg border border-slate-300 font-medium text-center font-mono text-slate-800"
                          />
                        </td>

                        {/* Rate */}
                        <td className="py-3 px-3 text-right font-mono font-semibold text-slate-800">
                          ₹{Number(room.rate).toLocaleString('en-IN')}
                        </td>

                        {/* Row Total */}
                        <td className="py-3 px-4 text-right font-mono font-bold text-blue-700">
                          ₹{rowTotal.toLocaleString('en-IN')}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteRoomRow(room.id)}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete Room Row"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Table Footer Summary */}
              <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    Total Rooms: <strong className="text-blue-900">{totalRooms}</strong>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                    Total Guests: <strong className="text-emerald-900">{totalGuests}</strong>
                  </span>
                </div>
                <div className="font-mono text-blue-900 font-black text-sm">
                  Tariff / Night: ₹{totalRoomCharges.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>

          {/* -----------------------------------------------------------------
           * SECTION 4: GUEST LIST (OPTIONAL) (ZONE 4)
           * ----------------------------------------------------------------- */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  4. Guest List (Optional)
                </h2>
                <p className="text-xs text-slate-500">Add guest names now or later during check-in</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddGuest}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-2xs transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Add Guest</span>
                  <ShortcutBadge variant="primary" size="xs">F4</ShortcutBadge>
                </button>
                <button
                  type="button"
                  onClick={() => notify('Import from Excel template triggered', 'info')}
                  className="border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Import from Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => notify('Copied 3 guest profiles from previous stay (INV-8921)', 'success')}
                  className="border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
                >
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>Copy from Previous Stay</span>
                </button>
              </div>
            </div>

            {/* Guest List Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3 text-center w-10">#</th>
                    <th className="py-3 px-3">Guest Name</th>
                    <th className="py-3 px-3">Mobile Number</th>
                    <th className="py-3 px-3">Email ID</th>
                    <th className="py-3 px-3">ID Proof</th>
                    <th className="py-3 px-3">ID Number</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3 text-center w-14">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {guests.map((g, idx) => {
                    const isFocused = activeZone === ZONE_4_GUESTS && zone4Index === idx;

                    return (
                      <tr
                        key={g.id}
                        ref={(el) => (controlRefs.current[`guest-row-${idx}`] = el)}
                        onClick={() => { setActiveZone(ZONE_4_GUESTS); setZone4Index(idx); }}
                        className={`transition-all ${
                          isFocused ? 'bg-blue-50/70 border-l-4 border-blue-600' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="py-3 px-3 text-center font-mono font-bold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-900">
                          <input
                            type="text"
                            value={g.name}
                            placeholder="Guest Name"
                            onChange={(e) => {
                              const val = e.target.value;
                              setGuests((prev) => prev.map((item) => (item.id === g.id ? { ...item, name: val } : item)));
                            }}
                            className="w-full p-1 rounded-md border border-slate-200 font-semibold text-slate-900"
                          />
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <input
                            type="text"
                            value={g.mobile}
                            onChange={(e) => {
                              const val = e.target.value;
                              setGuests((prev) => prev.map((item) => (item.id === g.id ? { ...item, mobile: val } : item)));
                            }}
                            className="w-full p-1 rounded-md border border-slate-200 font-mono text-slate-800"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <input
                            type="email"
                            value={g.email}
                            onChange={(e) => {
                              const val = e.target.value;
                              setGuests((prev) => prev.map((item) => (item.id === g.id ? { ...item, email: val } : item)));
                            }}
                            className="w-full p-1 rounded-md border border-slate-200 text-slate-600"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <MoliaanSelect
                            value={g.idProof}
                            onChange={(val) => {
                              setGuests((prev) => prev.map((item) => (item.id === g.id ? { ...item, idProof: val } : item)));
                            }}
                            options={['Aadhaar Card', 'Passport', 'Driving License', 'Voter ID']}
                            size="sm"
                          />
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <input
                            type="text"
                            value={g.idNumber}
                            onChange={(e) => {
                              const val = e.target.value;
                              setGuests((prev) => prev.map((item) => (item.id === g.id ? { ...item, idNumber: val } : item)));
                            }}
                            className="w-full p-1 rounded-md border border-slate-200 font-mono text-slate-800"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <input
                            type="text"
                            value={g.department}
                            onChange={(e) => {
                              const val = e.target.value;
                              setGuests((prev) => prev.map((item) => (item.id === g.id ? { ...item, department: val } : item)));
                            }}
                            className="w-full p-1 rounded-md border border-slate-200 text-slate-800"
                          />
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteGuest(g.id)}
                            className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Remove Guest"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom Action Bar (Left) */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleResetForm}
              className="text-slate-600 hover:text-slate-900 border border-slate-300 bg-white px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 shadow-2xs transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span>Clear All</span>
              <ShortcutBadge variant="default" size="xs">F2</ShortcutBadge>
            </button>
            <span className="text-xs text-slate-400 font-mono">Moliaan Corporate Reservation Engine v2.4</span>
          </div>
        </div>

        {/* ===================================================================
         * RIGHT COLUMN (~28% width - Sticky Financial & Credit Sidebar)
         * =================================================================== */}
        <aside className="w-full lg:w-[28%] lg:sticky lg:top-4 flex-shrink-0 space-y-4">
          {/* Card 1: Company Credit & Billing Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-blue-600" />
                Company Credit & Billing
              </h3>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                B2B Terms
              </span>
            </div>

            {/* Credit Status Summary */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Credit Limit:</span>
                <span className="font-mono font-bold text-slate-900">₹{selectedCompany.creditLimit.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Current Outstanding:</span>
                <span className="font-mono font-bold text-amber-700">₹{selectedCompany.outstanding.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between bg-emerald-50/80 -mx-3 -mb-3 p-3 rounded-b-xl border-emerald-200">
                <span className="font-bold text-emerald-900">Available Credit:</span>
                <span className="font-mono font-black text-emerald-700 text-base">₹{availableCredit.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Billing Type Radio */}
            <div className="space-y-1 text-xs">
              <label className="block font-bold text-slate-700 text-[11px] uppercase">Billing Type</label>
              <div className="grid grid-cols-2 gap-2">
                {['Company Account', 'Direct Payment'].map((type) => (
                  <label
                    key={type}
                    className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer ${
                      billingType === type ? 'bg-blue-50 border-blue-400 font-bold text-blue-900' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="billingType"
                      checked={billingType === type}
                      onChange={() => setBillingType(type)}
                      className="w-3.5 h-3.5 text-blue-600"
                    />
                    <span className="text-[11px]">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Payment Terms & Invoice To */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Payment Terms</label>
                <MoliaanSelect
                  value={paymentTerms}
                  onChange={(val) => setPaymentTerms(val)}
                  options={['Immediate', '15 Days', '30 Days', '45 Days', '60 Days']}
                  size="md"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Invoice To</label>
                <div className="flex items-center gap-2 pt-1">
                  {['Company', 'Department'].map((inv) => (
                    <label key={inv} className="flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
                      <input
                        type="radio"
                        name="invoiceTo"
                        checked={invoiceTo === inv}
                        onChange={() => setInvoiceTo(inv)}
                        className="w-3.5 h-3.5 text-blue-600"
                      />
                      <span>{inv}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* GST Applicable & GST Number */}
            <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 text-[11px] uppercase">GST Applicable</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gstApplicable}
                    onChange={(e) => setGstApplicable(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
                  <span className="ml-2 text-xs font-bold text-slate-700">{gstApplicable ? 'Yes' : 'No'}</span>
                </label>
              </div>

              {gstApplicable && (
                <input
                  type="text"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                  placeholder="GSTIN Number"
                  className="w-full p-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-800"
                />
              )}
            </div>

            {/* Remarks for Invoice */}
            <div className="text-xs">
              <label className="block font-bold text-slate-700 text-[11px] uppercase mb-1">Remarks for Invoice</label>
              <input
                type="text"
                value={remarksForInvoice}
                onChange={(e) => setRemarksForInvoice(e.target.value)}
                className="w-full p-2 rounded-lg border border-slate-300 text-slate-800"
              />
            </div>
          </div>

          {/* Card 2: Estimated Charges Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-emerald-600" />
                Estimated Charges
              </h3>
              <span className="text-[10px] font-mono text-slate-500">{nights} Nights × {totalRooms} Rooms</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Room Charges:</span>
                <span className="font-mono font-bold text-slate-900">₹{totalStayCharges.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Extra Services:</span>
                <span className="font-mono font-medium text-slate-700">₹0</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Taxes (GST 12%):</span>
                <span className="font-mono font-medium text-slate-700">₹{taxesAmount.toLocaleString('en-IN')}</span>
              </div>

              {/* Total Amount Callout */}
              <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">Total Amount</span>
                  <span className="text-[10px] text-slate-400">(Direct to Corporate Folio)</span>
                </div>
                <div className="text-2xl font-black text-blue-700 font-sans tracking-tight">
                  ₹{grandTotal.toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Notes Box */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-700 uppercase text-[11px]">Special Instructions & Notes</label>
              <span className="text-[10px] font-mono text-slate-400">{notes.length}/500</span>
            </div>
            <textarea
              rows={3}
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add front-desk and housekeeping instructions..."
              className="w-full p-2.5 rounded-xl border border-slate-300 text-slate-800 text-xs resize-none outline-none focus:border-blue-500"
            />
          </div>

          {/* Card 4: Final Submission Buttons (ZONE 5) */}
          <div className="space-y-2">
            {/* Save as Draft (F8) */}
            <button
              ref={(el) => (controlRefs.current['sidebar-ctrl-6'] = el)}
              type="button"
              onClick={handleSaveDraft}
              className={`bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold py-2.5 px-4 rounded-xl w-full text-xs flex items-center justify-center gap-2 shadow-2xs transition-all ${
                activeZone === ZONE_5_SIDEBAR && zone5Index === 6 ? FOCUS_RING : ''
              }`}
            >
              <FileDown className="w-3.5 h-3.5 text-slate-500" />
              <span>Save as Draft</span>
              <ShortcutBadge variant="default" size="xs">F8</ShortcutBadge>
            </button>

            {/* Continue to Add-ons (F7) -> */}
            <button
              ref={(el) => (controlRefs.current['sidebar-ctrl-7'] = el)}
              type="button"
              data-submit-btn="true"
              onClick={handleContinue}
              className={`bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-5 rounded-xl w-full text-xs flex items-center justify-center gap-2 shadow-sm transition-all ${
                activeZone === ZONE_5_SIDEBAR && zone5Index === 7 ? 'ring-2 ring-blue-600 ring-offset-2' : ''
              }`}
            >
              <span>Continue to Add-ons</span>
              <ShortcutBadge variant="primary" size="xs">F7</ShortcutBadge>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </aside>
      </div>

      {/* =====================================================================
       * MODAL 1: VIEW CORPORATE LIST MODAL
       * ===================================================================== */}
      {showCompanyListModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                Select Corporate Entity Directory
              </h3>
              <button
                type="button"
                onClick={() => setShowCompanyListModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
              {CORPORATE_COMPANIES.map((company) => {
                const isCurrent = company.id === selectedCompany.id;
                return (
                  <div
                    key={company.id}
                    onClick={() => {
                      setSelectedCompany(company);
                      setGstNumber(company.gst);
                      setShowCompanyListModal(false);
                      notify(`Assigned corporate company: ${company.name}`, 'success');
                    }}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      isCurrent ? 'bg-blue-50/80 border-blue-500 shadow-2xs' : 'bg-white hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{company.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        GST: {company.gst} • Contact: {company.contactPerson} ({company.mobile})
                      </div>
                      <div className="text-[10px] text-emerald-700 font-semibold mt-1">
                        Available Credit: ₹{(company.creditLimit - company.outstanding).toLocaleString('en-IN')}
                      </div>
                    </div>
                    {isCurrent ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                        Selected
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="px-3 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Select
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowCompanyListModal(false)}
                className="px-4 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Close (Esc)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * MODAL 2: + NEW COMPANY MODAL (F3)
       * ===================================================================== */}
      {showNewCompanyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                Register New Corporate Entity
              </h3>
              <button
                type="button"
                onClick={() => setShowNewCompanyModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const newCompanyObj = {
                  id: `CORP-${Date.now().toString().slice(-4)}`,
                  name: newCompanyForm.name || 'New Corporate Client',
                  gst: newCompanyForm.gst || '23AAMCN9999K1Z0',
                  pan: newCompanyForm.pan || 'AAMCN9999K',
                  address: newCompanyForm.address || 'Corporate Park, Chhindwara, MP',
                  contactPerson: newCompanyForm.contactPerson || 'Authorized Rep',
                  mobile: newCompanyForm.mobile || '+91 98000 00000',
                  email: newCompanyForm.email || 'billing@company.com',
                  status: 'Active',
                  creditLimit: Number(newCompanyForm.creditLimit) || 100000,
                  outstanding: 0,
                  paymentTerms: '30 Days'
                };
                setSelectedCompany(newCompanyObj);
                setGstNumber(newCompanyObj.gst);
                setShowNewCompanyModal(false);
                notify(`Registered and selected: ${newCompanyObj.name}`, 'success');
              }}
              className="p-5 space-y-3 text-xs"
            >
              <div>
                <label className="block font-bold text-slate-700 mb-1">Company Registered Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Hospitality Partners Pvt Ltd"
                  value={newCompanyForm.name}
                  onChange={(e) => setNewCompanyForm({ ...newCompanyForm, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">GST Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="23AAAAA0000A1Z5"
                    value={newCompanyForm.gst}
                    onChange={(e) => setNewCompanyForm({ ...newCompanyForm, gst: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">PAN Number</label>
                  <input
                    type="text"
                    placeholder="AAAAA0000A"
                    value={newCompanyForm.pan}
                    onChange={(e) => setNewCompanyForm({ ...newCompanyForm, pan: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    placeholder="Sonu Pal"
                    value={newCompanyForm.contactPerson}
                    onChange={(e) => setNewCompanyForm({ ...newCompanyForm, contactPerson: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98XXX XXXXX"
                    value={newCompanyForm.mobile}
                    onChange={(e) => setNewCompanyForm({ ...newCompanyForm, mobile: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Billing Email Address</label>
                <input
                  type="email"
                  placeholder="accounts@company.com"
                  value={newCompanyForm.email}
                  onChange={(e) => setNewCompanyForm({ ...newCompanyForm, email: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewCompanyModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm"
                >
                  Save & Assign Entity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CorporateBookingModule;
