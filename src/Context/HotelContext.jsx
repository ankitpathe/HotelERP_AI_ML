import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import api, { getAuthToken } from './Axios';
import { INITIAL_ROOMS } from '../Utils/initialRooms';
import { deductStockForOrder, reverseOrderStockDeduction } from '../Services/stockTransactionService.js';

const HotelContext = createContext(null);

export const HotelProvider = ({ children }) => {
  // Shared Live Rooms Inventory across all modules (Room Rack, Front Desk, Housekeeping)
  const [rooms, setRoomsState] = useState(() => {
    try {
      const saved = localStorage.getItem('pench_hotel_rooms');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const existingIds = new Set(parsed.map((r) => String(r.roomNumber || r.roomNo || r.id)));
          const missingRooms = INITIAL_ROOMS.filter((r) => !existingIds.has(String(r.roomNumber || r.roomNo || r.id)));
          if (missingRooms.length > 0) {
            const merged = [...parsed, ...missingRooms];
            try {
              localStorage.setItem('pench_hotel_rooms', JSON.stringify(merged));
            } catch (err) {}
            return merged;
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse pench_hotel_rooms in HotelContext', e);
    }
    try {
      localStorage.setItem('pench_hotel_rooms', JSON.stringify(INITIAL_ROOMS));
    } catch (err) {}
    return INITIAL_ROOMS;
  });

  const setRooms = (newRoomsOrFn) => {
    setRoomsState(prev => {
      const updated = typeof newRoomsOrFn === 'function' ? newRoomsOrFn(prev) : newRoomsOrFn;
      try {
        localStorage.setItem('pench_hotel_rooms', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save pench_hotel_rooms from HotelContext', e);
      }
      return updated;
    });
  };
  // Hotel Profile Info
  const [hotelInfo] = useState({
    name: 'ABC Grand Hotel',
    location: 'Chhindwara, MP',
    code: 'ABCG-01',
    rating: 4.8,
    phone: '+91 7162 245890',
    gstin: '23AAACA1234D1Z8',
    currency: '₹',
    logo: '/logo.png'
  });

  // Top Metric Pills (Reference Data)
  const [roomMetrics, setRoomMetrics] = useState({
    total: 84,
    available: { count: 62, percentage: 74 },
    occupied: { count: 8, percentage: 10 },
    reserved: { count: 9, percentage: 11 },
    dirty: { count: 4, percentage: 5 },
    maintenance: { count: 1, percentage: 1 },
  });

  // Financials & Secondary Metrics
  const [financials, setFinancials] = useState({
    roomRevenue: { amount: 26400, change: 12, label: "Today's Room Rev" },
    restaurantRevenue: { amount: 18750, change: 8, label: "Restaurant (POS)" },
    totalBilling: { amount: 47320, change: 10, label: "Total Billing" },
    inHouseGuests: { count: 14, adults: 11, children: 3 },
    todayArrivalsCount: 6,
    todayDeparturesCount: 4,
    pendingPayments: 8450,
    revPAR: 440,
    adr: 3300
  });

  // 7-day Occupancy Visual Chart Data
  const [occupancyTrend] = useState([
    { day: 'Mon', date: 'Oct 11', rate: 65, rooms: 39, revenue: 22100 },
    { day: 'Tue', date: 'Oct 12', rate: 72, rooms: 43, revenue: 24800 },
    { day: 'Wed', date: 'Oct 13', rate: 68, rooms: 41, revenue: 23400 },
    { day: 'Thu', date: 'Oct 14', rate: 75, rooms: 45, revenue: 25900 },
    { day: 'Fri', date: 'Oct 15', rate: 88, rooms: 53, revenue: 31200 },
    { day: 'Sat', date: 'Oct 16', rate: 95, rooms: 57, revenue: 34500 },
    { day: 'Today', date: 'Oct 17', rate: 78, rooms: 47, revenue: 26400, isCurrent: true },
  ]);

  // Housekeeping Breakdown
  const [housekeepingStats, setHousekeepingStats] = useState({
    clean: 42,
    dirty: 1,
    inProgress: 8,
    maintenance: 1,
    inspected: 8,
    dirtyRooms: ['Room 204'],
    maintenanceRooms: ['Room 312']
  });

  // 6 Today's Arrivals
  const [arrivals, setArrivals] = useState([
    {
      id: 'ARR-201',
      guestName: 'Vikramaditya Roy',
      phone: '+91 98231 44510',
      roomType: 'Executive Suite',
      roomNumber: '104',
      checkInDate: '18 Sep 2026',
      checkInTime: '12:30 PM',
      checkOutDate: '20 Sep 2026',
      checkOutTime: '11:00 AM',
      bookingCreatedAt: '17 Sep 2026, 04:15 PM',
      duration: '2 Nights',
      guestsCount: '2 Adults',
      channel: 'MakeMyTrip',
      amountDue: 0,
      paymentStatus: 'Prepaid',
      status: 'Expected',
      vip: true
    },
    {
      id: 'ARR-202',
      guestName: 'Dr. Sunita Deshmukh',
      phone: '+91 94220 88712',
      roomType: 'Deluxe King',
      roomNumber: '208',
      checkInDate: '18 Sep 2026',
      checkInTime: '01:00 PM',
      checkOutDate: '19 Sep 2026',
      checkOutTime: '11:00 AM',
      bookingCreatedAt: '18 Sep 2026, 08:30 AM',
      duration: '1 Night',
      guestsCount: '1 Adult',
      channel: 'Direct Call',
      amountDue: 3500,
      paymentStatus: 'Due on Desk',
      status: 'Due',
      vip: false
    },
    {
      id: 'ARR-203',
      guestName: 'Amitabh Sen & Family',
      phone: '+91 98912 33451',
      roomType: 'Family Suite',
      roomNumber: '305',
      checkInDate: '18 Sep 2026',
      checkInTime: '02:00 PM',
      checkOutDate: '21 Sep 2026',
      checkOutTime: '11:00 AM',
      bookingCreatedAt: '16 Sep 2026, 07:20 PM',
      duration: '3 Nights',
      guestsCount: '2 Adults, 2 Kids',
      channel: 'Booking.com',
      amountDue: 12000,
      paymentStatus: 'Partial (₹4,000 paid)',
      status: 'Expected',
      vip: true
    },
    {
      id: 'ARR-204',
      guestName: 'Kavita Chawla',
      phone: '+91 97110 56214',
      roomType: 'Standard Twin',
      roomNumber: '112',
      checkInDate: '18 Sep 2026',
      checkInTime: '03:15 PM',
      checkOutDate: '19 Sep 2026',
      checkOutTime: '11:00 AM',
      bookingCreatedAt: '17 Sep 2026, 09:10 AM',
      duration: '1 Night',
      guestsCount: '2 Adults',
      channel: 'Agoda',
      amountDue: 0,
      paymentStatus: 'Prepaid',
      status: 'In Process',
      vip: false
    },
    {
      id: 'ARR-205',
      guestName: 'Rohan Mehra (Corporate)',
      phone: '+91 91672 90123',
      roomType: 'Executive Club',
      roomNumber: '202',
      checkInDate: '18 Sep 2026',
      checkInTime: '04:00 PM',
      checkOutDate: '22 Sep 2026',
      checkOutTime: '11:00 AM',
      bookingCreatedAt: '15 Sep 2026, 02:40 PM',
      duration: '4 Nights',
      guestsCount: '1 Adult',
      channel: 'Corporate (TCS)',
      amountDue: 0,
      paymentStatus: 'Bill to Company',
      status: 'Expected',
      vip: false
    },
    {
      id: 'ARR-206',
      guestName: 'Priya Nambiar',
      phone: '+91 98450 11984',
      roomType: 'Deluxe Twin',
      roomNumber: 'Unassigned',
      checkInDate: '18 Sep 2026',
      checkInTime: '05:30 PM',
      checkOutDate: '20 Sep 2026',
      checkOutTime: '11:00 AM',
      bookingCreatedAt: '18 Sep 2026, 11:05 AM',
      duration: '2 Nights',
      guestsCount: '1 Adult',
      channel: 'Walk-in Inquiry',
      amountDue: 5800,
      paymentStatus: 'Pending',
      status: 'Due',
      vip: false
    }
  ]);

  // 4 Today's Departures
  const [departures, setDepartures] = useState([
    {
      id: 'DEP-101',
      guestName: 'Rajesh Agrawal',
      roomNumber: '204',
      roomType: 'Deluxe King',
      checkOutTime: '11:00 AM',
      nightsStayed: 2,
      billAmount: 7600,
      folioStatus: 'Pending Settlement',
      balance: 1450,
      settlementMode: 'UPI / Card',
      housekeepingAlert: 'Dirty Pending'
    },
    {
      id: 'DEP-102',
      guestName: 'Col. Sanjeev Bakshi',
      roomNumber: '108',
      roomType: 'Executive Suite',
      checkOutTime: '11:30 AM',
      nightsStayed: 3,
      billAmount: 14200,
      folioStatus: 'Cleared',
      balance: 0,
      settlementMode: 'Paid (Amex)',
      housekeepingAlert: 'Auto Scheduled'
    },
    {
      id: 'DEP-103',
      guestName: 'Meera & Deepak Singhania',
      roomNumber: '310',
      roomType: 'Presidential Suite',
      checkOutTime: '12:00 PM',
      nightsStayed: 1,
      billAmount: 9800,
      folioStatus: 'Cleared',
      balance: 0,
      settlementMode: 'Paid (Cash)',
      housekeepingAlert: 'Ready'
    },
    {
      id: 'DEP-104',
      guestName: 'Anand Verma',
      roomNumber: '115',
      roomType: 'Standard Single',
      checkOutTime: '01:00 PM',
      nightsStayed: 4,
      billAmount: 8900,
      folioStatus: 'Folio Active',
      balance: 2100,
      settlementMode: 'Pending KOT add',
      housekeepingAlert: 'Standard'
    }
  ]);

  // 5 Recent Bookings
  const [recentBookings, setRecentBookings] = useState([
    {
      id: 'BK-9024',
      guestName: 'Harish Choudhury',
      roomType: 'Deluxe Double',
      checkIn: '17 Oct 2026',
      checkInTime: '01:30 PM',
      checkOut: '20 Oct 2026',
      checkOutTime: '11:00 AM',
      createdAt: '16 Oct 2026, 04:15 PM',
      bookingCreatedAt: '16 Oct 2026, 04:15 PM',
      source: 'MakeMyTrip',
      amount: 11400,
      status: 'Confirmed',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    },
    {
      id: 'BK-9023',
      guestName: 'Shalini Saxena',
      roomType: 'Executive Suite',
      checkIn: '18 Oct 2026',
      checkInTime: '12:00 PM',
      checkOut: '19 Oct 2026',
      checkOutTime: '11:00 AM',
      createdAt: '18 Oct 2026, 09:30 AM',
      bookingCreatedAt: '18 Oct 2026, 09:30 AM',
      source: 'Direct Web',
      amount: 4800,
      status: 'Guaranteed',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      id: 'BK-9022',
      guestName: 'Tarun Joshi',
      roomType: 'Presidential Suite',
      checkIn: '17 Oct 2026',
      checkInTime: '02:00 PM',
      checkOut: '22 Oct 2026',
      checkOutTime: '12:00 PM',
      createdAt: '15 Oct 2026, 06:10 PM',
      bookingCreatedAt: '15 Oct 2026, 06:10 PM',
      source: 'Corporate Desk',
      amount: 32500,
      status: 'Checked-In',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200'
    },
    {
      id: 'BK-9021',
      guestName: 'Pooja Bhatt',
      roomType: 'Standard King',
      checkIn: '19 Oct 2026',
      checkInTime: '01:00 PM',
      checkOut: '21 Oct 2026',
      checkOutTime: '11:00 AM',
      createdAt: '18 Oct 2026, 11:45 AM',
      bookingCreatedAt: '18 Oct 2026, 11:45 AM',
      source: 'Booking.com',
      amount: 6200,
      status: 'Reserved',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200'
    },
    {
      id: 'BK-9020',
      guestName: 'Capt. Varun Pillai',
      roomType: 'Deluxe Twin',
      checkIn: '20 Oct 2026',
      checkInTime: '03:00 PM',
      checkOut: '23 Oct 2026',
      checkOutTime: '11:00 AM',
      createdAt: '17 Oct 2026, 03:20 PM',
      bookingCreatedAt: '17 Oct 2026, 03:20 PM',
      source: 'Phone Booking',
      amount: 9600,
      status: 'Confirmed',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }
  ]);

  // 5 Low Stock Inventory Alerts
  const [lowStockAlerts, setLowStockAlerts] = useState([
    {
      id: 'STK-01',
      item: 'Luxury Toiletries Kit (5-in-1)',
      category: 'Guest Amenities',
      currentStock: 14,
      reorderLevel: 50,
      unit: 'Boxes',
      severity: 'Critical',
      supplier: 'Kavita Hospitality Supplies'
    },
    {
      id: 'STK-02',
      item: 'King Size Cotton Bedsheets (White)',
      category: 'Linen / Housekeeping',
      currentStock: 18,
      reorderLevel: 40,
      unit: 'Pieces',
      severity: 'Critical',
      supplier: 'Bombay Dyeing Hotelier'
    },
    {
      id: 'STK-03',
      item: 'Arabica Coffee Pods (Box of 100)',
      category: 'Restaurant & Rooms',
      currentStock: 3,
      reorderLevel: 10,
      unit: 'Boxes',
      severity: 'Warning',
      supplier: 'Blue Tokai Roasters'
    },
    {
      id: 'STK-04',
      item: 'Keycard RFID Envelopes',
      category: 'Front Office Stationery',
      currentStock: 65,
      reorderLevel: 200,
      unit: 'Pcs',
      severity: 'Warning',
      supplier: 'PrintPro Chhindwara'
    },
    {
      id: 'STK-05',
      item: 'Sanitizer Gel Dispenser Refill 5L',
      category: 'Hygiene & Housekeeping',
      currentStock: 2,
      reorderLevel: 6,
      unit: 'Cans',
      severity: 'Critical',
      supplier: 'SafeHands Chemicals'
    }
  ]);

  // Quick Action Shortcuts List
  const quickActions = [
    { key: 'F1', label: 'Help Guide', action: 'HELP', icon: 'HelpCircle', description: 'System cheat sheet' },
    { key: 'F2', label: 'New Booking', action: 'NEW_BOOKING', icon: 'CalendarPlus', description: 'Direct / OTA Entry' },
    { key: 'F3', label: 'Room Rack', action: 'ROOM_RACK', icon: 'Grid', description: 'Interactive Grid' },
    { key: 'F4', label: 'Check-In', action: 'CHECK_IN', icon: 'LogIn', description: 'Express Guest Arrival' },
    { key: 'F5', label: 'Search', action: 'SEARCH', icon: 'Search', description: 'Guest, Room, Booking' },
    { key: 'F6', label: 'Housekeeping', action: 'HOUSEKEEPING', icon: 'Sparkles', description: 'Room Clean Status' },
    { key: 'F7', label: 'KOT / Restaurant', action: 'KOT', icon: 'UtensilsCrossed', description: 'Kitchen Orders' },
    { key: 'F8', label: 'Folio / Billing', action: 'BILLING', icon: 'Receipt', description: 'Checkouts & Invoices' },
    { key: 'F9', label: 'Payment Entry', action: 'PAYMENTS', icon: 'CreditCard', description: 'Collect & Record' },
    { key: 'F11', label: 'Reports', action: 'REPORTS', icon: 'BarChart3', description: 'Managerial Analytics' },
    { key: 'F12', label: 'Day Closing', action: 'DAY_CLOSING', icon: 'Lock', description: 'Audit & Roll Date' }
  ];

  // Active Global Modal State
  const [activeModal, setActiveModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState(null);

  // Show transient toast notification
  const notify = (message, type = 'info') => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => {
      setNotification(null);
    }, 3200);
  };

  // Update single room status across the entire system
  const updateRoomStatus = (roomId, newStatus, extraData = {}) => {
    setRooms(prev =>
      prev.map(r => (r.id === String(roomId) || String(r.roomNumber) === String(roomId) ? { ...r, status: newStatus, ...extraData } : r))
    );
    if (getAuthToken()) {
      api.patch(`/api/rooms/${roomId}`, { status: newStatus, notes: extraData.notes }).catch(() => {});
    }
  };

  // Swap Room Action
  const roomSwap = (fromRoomId, toRoomId, reason = 'Guest Request') => {
    setRooms(prev => {
      const fromRoom = prev.find(r => r.id === String(fromRoomId) || String(r.roomNumber) === String(fromRoomId));
      if (!fromRoom) return prev;

      return prev.map(r => {
        if (r.id === String(fromRoomId) || String(r.roomNumber) === String(fromRoomId)) {
          return {
            ...r,
            status: 'Dirty',
            guest: undefined,
            phone: undefined,
            notes: `Room swapped to Room ${toRoomId}. Reason: ${reason}`
          };
        }
        if (r.id === String(toRoomId) || String(r.roomNumber) === String(toRoomId)) {
          return {
            ...r,
            status: 'Occupied',
            guest: fromRoom.guest,
            phone: fromRoom.phone,
            checkIn: fromRoom.checkIn,
            checkOut: fromRoom.checkOut,
            folio: fromRoom.folio,
            paid: fromRoom.paid,
            balance: fromRoom.balance,
            channel: fromRoom.channel,
            notes: `Swapped from Room ${fromRoomId}`
          };
        }
        return r;
      });
    });
    if (getAuthToken()) {
      api.post('/api/rooms/swap', {
        fromRoomNumber: String(fromRoomId),
        toRoomNumber: String(toRoomId),
        reason,
      }).catch(() => {});
    }
    notify(`Room swap complete: Room ${fromRoomId} → Room ${toRoomId}`, 'success');
  };

  // Check In Guest Action (Synchronizes Arrivals, Occupancy Metrics & Live Rooms)
  const checkInGuest = async (arrivalId, targetRoomNumber = null, guestDetails = {}) => {
    try {
      if (getAuthToken()) {
        await api.post(`/api/bookings/${arrivalId}/check-in`, {
          roomNumber: targetRoomNumber || undefined,
          guestName: guestDetails.guestName,
          phone: guestDetails.phone,
        }).catch(() => {});
      }
      let assignedRoom = targetRoomNumber;

      setArrivals(prev =>
        prev.map(item => {
          if (item.id === arrivalId) {
            assignedRoom = assignedRoom || item.roomNumber;
            return { ...item, status: 'Checked-In' };
          }
          return item;
        })
      );

      // If room was unassigned or provided, update the live room inventory to Occupied
      if (assignedRoom && assignedRoom !== 'Unassigned') {
        updateRoomStatus(assignedRoom, 'Occupied', {
          guest: guestDetails.guestName || 'Checked-in Guest',
          phone: guestDetails.phone || '+91 98000 00000',
          checkIn: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          notes: 'Checked in from Front Desk Operations'
        });
      }

      setRoomMetrics(prev => ({
        ...prev,
        occupied: { count: prev.occupied.count + 1, percentage: Math.round(((prev.occupied.count + 1) / prev.total) * 100) },
        available: { count: Math.max(0, prev.available.count - 1), percentage: Math.round(((Math.max(0, prev.available.count - 1)) / prev.total) * 100) }
      }));
      notify(`Guest checked in successfully! Room ${assignedRoom} key issued.`, 'success');
    } catch (err) {
      notify(`Failed to check in guest.`, 'error');
    }
  };

  // Check Out Guest Action (Marks room as Dirty for Housekeeping)
  const checkOutGuest = async (departureId, roomNumber = null) => {
    try {
      if (getAuthToken()) {
        await api.post(`/api/bookings/${departureId}/check-out`, { settlementAmount: 0 }).catch(() => {});
      }
      let targetRoom = roomNumber;
      
      setDepartures(prev => {
        const found = prev.find(item => item.id === departureId);
        if (found && !targetRoom) targetRoom = found.roomNumber;
        return prev.filter(item => item.id !== departureId);
      });

      if (targetRoom) {
        updateRoomStatus(targetRoom, 'Dirty', {
          notes: 'Checkout complete. Turnover needed for next arrival.'
        });
      }

      setHousekeepingStats(prev => ({
        ...prev,
        dirty: prev.dirty + 1,
        clean: Math.max(0, prev.clean - 1),
        dirtyRooms: [...prev.dirtyRooms, `Room ${targetRoom || 'Departed'}`]
      }));

      setRoomMetrics(prev => ({
        ...prev,
        occupied: { count: Math.max(0, prev.occupied.count - 1), percentage: Math.round(((Math.max(0, prev.occupied.count - 1)) / prev.total) * 100) },
        dirty: { count: prev.dirty.count + 1, percentage: Math.round(((prev.dirty.count + 1) / prev.total) * 100) }
      }));

      notify(`Guest checkout complete! Room ${targetRoom} flagged Dirty for Housekeeping.`, 'success');
    } catch (err) {
      notify(`Checkout error.`, 'error');
    }
  };

  // Add new booking action
  const addNewBooking = async (bookingData) => {
    try {
      let createdCode = `BK-${Math.floor(1000 + Math.random() * 9000)}`;
      if (getAuthToken()) {
        const res = await api.post('/api/bookings', {
          guestName: bookingData.guestName,
          phone: bookingData.phone || '',
          email: bookingData.email || '',
          roomNumber: bookingData.roomNumber || 'Unassigned',
          roomType: bookingData.roomType || 'Deluxe King',
          checkInDate: bookingData.checkIn || new Date().toISOString().slice(0, 10),
          checkOutDate: bookingData.checkOut || new Date(Date.now() + 86400000).toISOString().slice(0, 10),
          channel: bookingData.source || bookingData.channel || 'Front Desk Walk-in',
          totalAmount: Number(bookingData.amount) || 4500,
          paidAmount: Number(bookingData.paidAmount) || 0,
        }).catch(() => null);
        if (res?.data?.item?.bookingCode) {
          createdCode = res.data.item.bookingCode;
        }
      }
      const newEntry = {
        id: createdCode,
        guestName: bookingData.guestName,
        roomType: bookingData.roomType || 'Deluxe King',
        checkIn: bookingData.checkIn || 'Today',
        checkOut: bookingData.checkOut || 'Tomorrow',
        source: bookingData.source || 'Front Desk Walk-in',
        amount: Number(bookingData.amount) || 4500,
        status: 'Confirmed',
        badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
      };
      setRecentBookings(prev => [newEntry, ...prev.slice(0, 4)]);
      notify(`New reservation created: ${newEntry.id} for ${newEntry.guestName}`, 'success');
      setActiveModal(null);
    } catch (err) {
      notify(`Failed to save booking`, 'error');
    }
  };

  // Room Folio Charges Posted from Restaurant POS / Services
  const [roomFolioCharges, setRoomFolioCharges] = useState([]);

  const postRoomCharge = (roomNumber, amount, billNo, items = [], guestName = '') => {
    const chargeRecord = {
      id: `CHG-${Date.now()}`,
      roomNumber,
      amount: Number(amount),
      billNo: billNo || `KOT-${Math.floor(1000 + Math.random() * 9000)}`,
      items,
      guestName: guestName || 'In-House Guest',
      dept: 'Restaurant (POS)',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    if (getAuthToken()) {
      api.post('/api/bookings/folios/charge', {
        roomNumber: String(roomNumber),
        amount: Number(amount),
        billNo: chargeRecord.billNo,
        items,
        description: `POS / Service Charge (${chargeRecord.billNo})`,
      }).catch(() => {});
    }

    setRoomFolioCharges(prev => [chargeRecord, ...prev]);

    // Also update departures balance or billAmount if guest is in departures
    setDepartures(prev =>
      prev.map(dep => {
        if (dep.roomNumber === roomNumber) {
          return {
            ...dep,
            billAmount: (dep.billAmount || 0) + Number(amount),
            balance: (dep.balance || 0) + Number(amount),
          };
        }
        return dep;
      })
    );

    notify(`Charge of ₹${Number(amount).toLocaleString('en-IN')} posted to Room ${roomNumber} (${chargeRecord.billNo})`, 'success');
    return chargeRecord;
  };

  // Update room housekeeping status
  const updateRoomCleaning = (roomNumber, newStatus) => {
    notify(`Room ${roomNumber} updated to ${newStatus}`, 'success');
  };

  // 14 Initial KOT Tickets for Kitchen Display System (KDS)
  // 6 Pending, 5 Preparing, 3 Ready (Avg Prep Time ~ 14m)
  const [kotOrders, setKotOrders] = useState([
    // Pending (6)
    {
      id: 'KOT-1042',
      orderType: 'Dine-In',
      destination: 'Table T-04 (AC Hall)',
      steward: 'Capt. Rahul Sharma',
      timestamp: '03:22 PM',
      createdAt: Date.now() - 4 * 60 * 1000 - 12 * 1000,
      status: 'Pending',
      station: 'Main Hot Kitchen',
      items: [
        { name: 'Paneer Butter Masala', portion: 'Full', qty: 2, isVeg: true, note: 'Less spicy, no butter on top', done: false },
        { name: 'Dal Makhani Slow Simmered', portion: 'Half', qty: 1, isVeg: true, note: 'Extra cream', done: false },
        { name: 'Butter Garlic Naan', portion: 'Standard', qty: 4, isVeg: true, note: 'Crisp hot', done: true }
      ]
    },
    {
      id: 'KOT-1043',
      orderType: 'Dine-In',
      destination: 'Table T-11 (AC Hall)',
      steward: 'Capt. Rahul Sharma',
      timestamp: '03:20 PM',
      createdAt: Date.now() - 6 * 60 * 1000 - 25 * 1000,
      status: 'Pending',
      station: 'Main Hot Kitchen',
      items: [
        { name: 'Mutton Seekh Kebab Nizami', portion: 'Full', qty: 2, isVeg: false, note: 'Well done, mint chutney', done: false },
        { name: 'Mutton Dum Biryani Nawabi', portion: 'Full', qty: 2, isVeg: false, note: 'Extra salan on side', done: false }
      ]
    },
    {
      id: 'KOT-1044',
      orderType: 'Room Delivery',
      destination: 'Room 102 (Executive Suite)',
      steward: 'Steward Amit Patel',
      timestamp: '03:18 PM',
      createdAt: Date.now() - 8 * 60 * 1000 - 40 * 1000,
      status: 'Pending',
      station: 'Bakery & Pantry',
      items: [
        { name: 'Cold Coffee with Ice Cream', portion: 'Standard', qty: 2, isVeg: true, note: 'Less sugar, chocolate syrup', done: false },
        { name: 'Club Sandwich (Veg Grilled)', portion: 'Full', qty: 1, isVeg: true, note: 'Brown bread, potato wedges', done: false }
      ]
    },
    {
      id: 'KOT-1045',
      orderType: 'Dine-In',
      destination: 'Table T-16 (Terrace)',
      steward: 'Capt. Vikram Singh',
      timestamp: '03:24 PM',
      createdAt: Date.now() - 2 * 60 * 1000 - 15 * 1000,
      status: 'Pending',
      station: 'Tandoor & Breads',
      items: [
        { name: 'Dahi Ke Shahi Kebab', portion: 'Full', qty: 1, isVeg: true, note: 'Soft centered', done: false },
        { name: 'Amritsari Kulcha with Chole', portion: 'Standard', qty: 2, isVeg: true, note: 'Onion pickle separate', done: false }
      ]
    },
    {
      id: 'KOT-1046',
      orderType: 'Takeaway',
      destination: 'Parcel #08 (Counter Pickup)',
      steward: 'Cashier Manoj',
      timestamp: '03:23 PM',
      createdAt: Date.now() - 3 * 60 * 1000 - 5 * 1000,
      status: 'Pending',
      station: 'Main Hot Kitchen',
      items: [
        { name: 'Butter Chicken Grand Heritage', portion: 'Full', qty: 1, isVeg: false, note: 'Extra gravy, airtight packing', done: false },
        { name: 'Butter Garlic Naan', portion: 'Standard', qty: 3, isVeg: true, note: 'Wrap in foil', done: false }
      ]
    },
    {
      id: 'KOT-1047',
      orderType: 'Room Delivery',
      destination: 'Room 201 (Presidential VIP)',
      steward: 'Butler Rajesh',
      timestamp: '03:19 PM',
      createdAt: Date.now() - 7 * 60 * 1000 - 10 * 1000,
      status: 'Pending',
      station: 'Bar & Mocktails',
      items: [
        { name: 'Virgin Mojito Mint Cooler', portion: 'Standard', qty: 2, isVeg: true, note: 'Fresh crushed mint, crushed ice', done: false },
        { name: 'Blue Lagoon Mocktail', portion: 'Standard', qty: 2, isVeg: true, note: 'Lemon wheel garnish', done: false }
      ]
    },

    // Preparing (5)
    {
      id: 'KOT-1038',
      orderType: 'Dine-In',
      destination: 'Table T-02 (Ground)',
      steward: 'Capt. Rahul Sharma',
      timestamp: '03:12 PM',
      createdAt: Date.now() - 14 * 60 * 1000 - 40 * 1000,
      status: 'Preparing',
      station: 'Main Hot Kitchen',
      items: [
        { name: 'Paneer Tikka Angara', portion: 'Full', qty: 1, isVeg: true, note: 'Charred edges', done: true },
        { name: 'Butter Garlic Naan', portion: 'Standard', qty: 2, isVeg: true, note: 'Extra garlic', done: false }
      ]
    },
    {
      id: 'KOT-1039',
      orderType: 'Dine-In',
      destination: 'Table T-06 (Ground)',
      steward: 'Capt. Rahul Sharma',
      timestamp: '03:10 PM',
      createdAt: Date.now() - 16 * 60 * 1000 - 15 * 1000,
      status: 'Preparing',
      station: 'Main Hot Kitchen',
      items: [
        { name: 'Butter Chicken Grand Heritage', portion: 'Full', qty: 1, isVeg: false, note: 'Boneless tender', done: true },
        { name: 'Hyderabadi Dum Biryani (Chicken)', portion: 'Full', qty: 1, isVeg: false, note: 'Double mirchi salan', done: false }
      ]
    },
    {
      id: 'KOT-1040',
      orderType: 'Dine-In',
      destination: 'Table T-15 (Terrace)',
      steward: 'Capt. Vikram Singh',
      timestamp: '03:14 PM',
      createdAt: Date.now() - 12 * 60 * 1000 - 30 * 1000,
      status: 'Preparing',
      station: 'Tandoor & Breads',
      items: [
        { name: 'Crispy Corn Salt & Pepper', portion: 'Full', qty: 1, isVeg: true, note: 'Extra crispy', done: true },
        { name: 'Dal Tadka Double Fry', portion: 'Full', qty: 1, isVeg: true, note: 'Garlic tadka in pure ghee', done: false }
      ]
    },
    {
      id: 'KOT-1041',
      orderType: 'Dine-In',
      destination: 'Table T-07 (AC Hall)',
      steward: 'Capt. Rahul Sharma',
      timestamp: '03:08 PM',
      createdAt: Date.now() - 18 * 60 * 1000 - 20 * 1000,
      status: 'Preparing',
      station: 'Main Hot Kitchen',
      items: [
        { name: 'Chicken Tikka Mughlai', portion: 'Full', qty: 2, isVeg: false, note: 'Smoky flavor', done: true },
        { name: 'Kadhai Chicken Lazeez', portion: 'Full', qty: 1, isVeg: false, note: 'Thick bell pepper gravy', done: false }
      ]
    },
    {
      id: 'KOT-1036',
      orderType: 'Dine-In',
      destination: 'Table T-13 (Terrace)',
      steward: 'Capt. Vikram Singh',
      timestamp: '03:02 PM',
      createdAt: Date.now() - 24 * 60 * 1000 - 10 * 1000,
      status: 'Preparing',
      station: 'Main Hot Kitchen',
      items: [
        { name: 'Kaju Curry Royal Awadh', portion: 'Full', qty: 2, isVeg: true, note: '⚠️ URGENT: Guest waiting 24 mins', done: true },
        { name: 'Brownie with Hot Sizzling Fudge', portion: 'Standard', qty: 2, isVeg: true, note: 'Vanilla ice cream scoop', done: false }
      ]
    },

    // Ready for Pickup (3)
    {
      id: 'KOT-1032',
      orderType: 'Dine-In',
      destination: 'Table T-09 (AC Hall)',
      steward: 'Capt. Rahul Sharma',
      timestamp: '03:07 PM',
      createdAt: Date.now() - 19 * 60 * 1000 - 45 * 1000,
      status: 'Ready',
      station: 'Main Hot Kitchen',
      items: [
        { name: 'Kaju Curry Royal Awadh', portion: 'Full', qty: 1, isVeg: true, note: 'Plated on copper dish', done: true },
        { name: 'Subz Dum Biryani Handi', portion: 'Full', qty: 1, isVeg: true, note: 'Sealed handi', done: true },
        { name: 'Gulab Jamun with Rabdi', portion: 'Standard', qty: 4, isVeg: true, note: 'Warm served', done: true }
      ]
    },
    {
      id: 'KOT-1033',
      orderType: 'Room Delivery',
      destination: 'Room 104 (Club Room)',
      steward: 'Steward Suresh Kumar',
      timestamp: '03:15 PM',
      createdAt: Date.now() - 11 * 60 * 1000 - 5 * 1000,
      status: 'Ready',
      station: 'Bakery & Pantry',
      items: [
        { name: 'Cold Coffee with Ice Cream', portion: 'Standard', qty: 2, isVeg: true, note: 'In room-service tray', done: true },
        { name: 'Fresh Lime Soda (Sweet & Salt)', portion: 'Standard', qty: 1, isVeg: true, note: '', done: true }
      ]
    },
    {
      id: 'KOT-1034',
      orderType: 'Takeaway',
      destination: 'Parcel #02 (Online Order)',
      steward: 'Rider Deepak',
      timestamp: '03:17 PM',
      createdAt: Date.now() - 9 * 60 * 1000 - 20 * 1000,
      status: 'Ready',
      station: 'Tandoor & Breads',
      items: [
        { name: 'Paneer Tikka Angara', portion: 'Full', qty: 1, isVeg: true, note: 'Packed with foil & tissue', done: true },
        { name: 'Laccha Paratha Pudina', portion: 'Standard', qty: 2, isVeg: true, note: 'Paper wrapped', done: true }
      ]
    }
  ]);

  const [completedKotHistory, setCompletedKotHistory] = useState([]);

  const fireKOTTicket = (newTicket) => {
    setKotOrders(prev => [newTicket, ...prev]);
    if (getAuthToken()) {
      api.post('/api/kot', {
        kotNumber: newTicket.id,
        orderNo: newTicket.orderNo || '',
        orderType: newTicket.orderType || 'Dine-In',
        destination: newTicket.destination || newTicket.table || 'POS Order',
        tableCode: newTicket.table || null,
        station: newTicket.station || 'Main Hot Kitchen',
        outlet: newTicket.outlet || 'Main Kitchen',
        steward: newTicket.steward || newTicket.server || 'POS',
        guestName: newTicket.guestName || '',
        instructions: newTicket.instructions || newTicket.specialNote || '',
        skipStockDeduction: Boolean(newTicket.skipStockDeduction),
        items: (newTicket.items || []).map((it) => ({
          code: it.code || '',
          name: it.name,
          portion: it.portion || 'Standard',
          qty: Number(it.qty) || 1,
          isVeg: typeof it.isVeg === 'boolean' ? it.isVeg : true,
          note: it.note || '',
        })),
      }).catch(() => {});
    }
    try {
      const raw = localStorage.getItem('pench_kitchen_kot_tickets');
      const existing = raw ? JSON.parse(raw) : [];
      if (!existing.some(t => t.id === newTicket.id)) {
        const nowStr = newTicket.orderTime || newTicket.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const syncedTicket = {
          id: newTicket.id,
          orderNo: newTicket.orderNo || `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
          orderType: newTicket.orderType || 'Dine-in',
          table: newTicket.table || newTicket.destination || 'POS Order',
          destination: newTicket.destination || newTicket.table || 'POS Order',
          orderTime: nowStr,
          expectedTime: newTicket.expectedTime || new Date(Date.now() + 20 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          createdAt: newTicket.createdAt || Date.now(),
          status: newTicket.status === 'Pending' ? 'New' : (newTicket.status || 'New'),
          station: newTicket.station || 'Main Hot Kitchen',
          outlet: newTicket.outlet || 'Main Kitchen',
          guestName: newTicket.guestName || '',
          guestPhone: newTicket.guestPhone || '',
          guestCount: newTicket.guestCount,
          steward: newTicket.steward || newTicket.server || 'POS',
          onHold: false,
          firedAt: nowStr,
          items: (newTicket.items || []).map((it, idx) => ({
            id: it.id || it.kotItemId || `${newTicket.id}-item-${idx}`,
            name: it.name,
            portion: it.portion || 'Full',
            qty: Number(it.qty) || 1,
            isVeg: typeof it.isVeg === 'boolean' ? it.isVeg : !/\b(chicken|mutton|fish|prawn|prawns|egg|eggs|lamb|keema|meat|seafood|omelette|crab|non-veg|non veg)\b/i.test(it.name || ''),
            status: it.status || 'New',
            done: Boolean(it.done ?? it.completed)
          })),
          instructions: newTicket.instructions || newTicket.specialNote || (newTicket.items || []).map(i => i.note).filter(Boolean).join(', ')
        };
        localStorage.setItem('pench_kitchen_kot_tickets', JSON.stringify([syncedTicket, ...existing]));
        window.dispatchEvent(new CustomEvent('pench_kot_created', { detail: syncedTicket }));
      }
    } catch (e) {
      console.warn('Failed to sync fired KOT to localStorage', e);
    }
    if (newTicket.skipStockDeduction) {
      return;
    }
    try {
      const deduction = deductStockForOrder({
        orderId: newTicket.orderId || newTicket.id,
        kotId: newTicket.id,
        orderItems: newTicket.items || [],
        user: newTicket.server || 'Steward / POS',
        allowOverride: true,
        overrideReason: 'Automated POS Order Dispatch'
      });
      if (deduction.success && deduction.deductedItems?.length > 0) {
        notify(`🔥 KOT #${newTicket.id} dispatched • ${deduction.deductedItems.length} recipe ingredients deducted from stock!`, 'success');
      } else {
        notify(`🔥 KOT #${newTicket.id} dispatched to Kitchen Display!`, 'success');
      }
    } catch (e) {
      notify(`🔥 KOT #${newTicket.id} dispatched to Kitchen Display!`, 'success');
    }
  };

  const advanceKOTStatus = (kotId) => {
    let advancedStatus = null;
    let targetKot = null;

    setKotOrders(prev => {
      return prev.map(k => {
        if (k.id === kotId) {
          targetKot = k;
          if (k.status === 'Pending') {
            advancedStatus = 'Preparing';
            return { ...k, status: 'Preparing' };
          }
          if (k.status === 'Preparing') {
            advancedStatus = 'Ready';
            return { ...k, status: 'Ready' };
          }
          if (k.status === 'Ready') {
            advancedStatus = 'Completed';
            return null;
          }
        }
        return k;
      }).filter(Boolean);
    });

    if (advancedStatus === 'Completed' && targetKot) {
      setCompletedKotHistory(prev => [targetKot, ...prev.slice(0, 19)]);
      if (getAuthToken()) {
        api.patch(`/api/kot/${encodeURIComponent(kotId)}/status`, { status: 'Served' }).catch(() => {});
      }
      notify(`✅ KOT #${kotId} cleared & handed over for pickup!`, 'success');
    } else if (advancedStatus === 'Ready') {
      if (getAuthToken()) {
        api.patch(`/api/kot/${encodeURIComponent(kotId)}/status`, { status: 'Ready' }).catch(() => {});
      }
      notify(`🔔 KOT #${kotId} is READY! Steward notified.`, 'success');
    } else if (advancedStatus === 'Preparing') {
      if (getAuthToken()) {
        api.patch(`/api/kot/${encodeURIComponent(kotId)}/status`, { status: 'Preparing' }).catch(() => {});
      }
      notify(`🍳 Chef started preparing KOT #${kotId}`, 'success');
    }
  };

  const cancelKOTTicket = (kotId, reason = 'Cancelled by Kitchen') => {
    setKotOrders(prev => prev.filter(k => k.id !== kotId));
    if (getAuthToken()) {
      api.post(`/api/kot/${encodeURIComponent(kotId)}/cancel`, { reason }).catch(() => {});
    }
    try {
      reverseOrderStockDeduction({
        orderId: kotId,
        user: 'Kitchen Supervisor'
      });
    } catch (e) {}
    notify(`KOT #${kotId} cancelled (${reason}) & recipe stock reversed`, 'error');
  };

  const recallLastCompletedKOT = () => {
    if (completedKotHistory.length === 0) {
      notify('No recently completed KOTs to recall.', 'error');
      return;
    }
    const [last, ...rest] = completedKotHistory;
    setCompletedKotHistory(rest);
    setKotOrders(prev => [{ ...last, status: 'Ready' }, ...prev]);
    notify(`Recalled KOT #${last.id} back to active Kitchen Display!`, 'success');
  };

  const toggleKOTItemDone = (kotId, itemIndex) => {
    setKotOrders(prev => prev.map(k => {
      if (k.id === kotId) {
        const nextItems = [...k.items];
        if (nextItems[itemIndex]) {
          nextItems[itemIndex] = {
            ...nextItems[itemIndex],
            done: !nextItems[itemIndex].done
          };
        }
        return { ...k, items: nextItems };
      }
      return k;
    }));
  };

  // Hydrate initial live data from backend when authenticated
  useEffect(() => {
    if (!getAuthToken()) return;
    let cancelled = false;

    Promise.allSettled([
      api.get('/api/rooms'),
      api.get('/api/finance/reports/dashboard'),
      api.get('/api/kot'),
    ]).then(([roomsRes, dashRes, kotRes]) => {
      if (cancelled) return;
      if (roomsRes.status === 'fulfilled' && Array.isArray(roomsRes.value?.data?.items) && roomsRes.value.data.items.length > 0) {
        setRoomsState(roomsRes.value.data.items.map((r) => ({
          ...r,
          id: r.roomNumber || r.id,
          guest: r.currentGuestName || undefined,
          phone: r.currentGuestPhone || undefined,
        })));
      }
      if (dashRes.status === 'fulfilled' && dashRes.value?.data?.roomMetrics) {
        setRoomMetrics(dashRes.value.data.roomMetrics);
        const f = dashRes.value.data.financials;
        if (f) {
          setFinancials((prev) => ({
            ...prev,
            roomRevenue: { ...prev.roomRevenue, amount: f.roomRevenue },
            restaurantRevenue: { ...prev.restaurantRevenue, amount: f.restaurantRevenue },
            totalBilling: { ...prev.totalBilling, amount: f.totalBilling },
            pendingPayments: f.pendingPayments,
            adr: f.adr || prev.adr,
            revPAR: f.revPAR || prev.revPAR,
          }));
        }
        if (Array.isArray(dashRes.value.data.lowStockAlerts) && dashRes.value.data.lowStockAlerts.length > 0) {
          setLowStockAlerts(dashRes.value.data.lowStockAlerts.map((a) => ({
            id: a.sku || a.id,
            item: a.name,
            category: a.category,
            currentStock: a.currentStock,
            reorderLevel: a.reorderLevel,
            unit: a.unit,
            severity: a.currentStock <= a.reorderLevel / 2 ? 'Critical' : 'Warning',
            supplier: a.supplierName || 'Vendor',
          })));
        }
      }
      if (kotRes.status === 'fulfilled' && Array.isArray(kotRes.value?.data?.items) && kotRes.value.data.items.length > 0) {
        setKotOrders(kotRes.value.data.items.map((k) => ({
          ...k,
          id: k.kotNumber || k.id,
          status: k.status === 'New' ? 'Pending' : k.status,
        })));
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Global search filtering
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    const results = [];

    arrivals.forEach(a => {
      if (a.guestName.toLowerCase().includes(query) || a.roomNumber.toLowerCase().includes(query) || a.id.toLowerCase().includes(query)) {
        results.push({ type: 'Arrival', title: a.guestName, subtitle: `Room ${a.roomNumber} • ${a.roomType}`, item: a, key: a.id });
      }
    });

    departures.forEach(d => {
      if (d.guestName.toLowerCase().includes(query) || d.roomNumber.toLowerCase().includes(query) || d.id.toLowerCase().includes(query)) {
        results.push({ type: 'Departure', title: d.guestName, subtitle: `Room ${d.roomNumber} • Folio: ₹${d.billAmount}`, item: d, key: d.id });
      }
    });

    recentBookings.forEach(b => {
      if (b.guestName.toLowerCase().includes(query) || b.id.toLowerCase().includes(query)) {
        results.push({ type: 'Reservation', title: b.guestName, subtitle: `${b.id} • ${b.roomType} (${b.status})`, item: b, key: b.id });
      }
    });

    return results;
  }, [searchQuery, arrivals, departures, recentBookings]);

  return (
    <HotelContext.Provider
      value={{
        hotelInfo,
        roomMetrics,
        setRoomMetrics,
        financials,
        occupancyTrend,
        housekeepingStats,
        arrivals,
        setArrivals,
        departures,
        setDepartures,
        recentBookings,
        setRecentBookings,
        lowStockAlerts,
        quickActions,
        activeModal,
        setActiveModal,
        searchQuery,
        setSearchQuery,
        searchResults,
        notification,
        notify,
        checkInGuest,
        checkOutGuest,
        addNewBooking,
        updateRoomCleaning,
        roomFolioCharges,
        postRoomCharge,
        rooms,
        setRooms,
        updateRoomStatus,
        roomSwap,
        kotOrders,
        setKotOrders,
        completedKotHistory,
        fireKOTTicket,
        advanceKOTStatus,
        cancelKOTTicket,
        recallLastCompletedKOT,
        toggleKOTItemDone,
      }}
    >
      {children}
    </HotelContext.Provider>
  );
};

export const useHotel = () => {
  const context = useContext(HotelContext);
  if (!context) {
    throw new Error('useHotel must be used within a HotelProvider');
  }
  return context;
};

export const useHotelContext = useHotel;

export default HotelContext;
