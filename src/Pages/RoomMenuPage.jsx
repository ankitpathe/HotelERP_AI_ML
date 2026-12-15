import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../Context/Axios';
import {
  UtensilsCrossed, Search, Plus, Minus, ShoppingBag,
  CheckCircle2, BedDouble, MessageSquare, Sparkles
} from 'lucide-react';

const DEFAULT_ROOMS = ['101', '102', '103', '104', '105', '106', '201', '202', '203', '204'];

const DEFAULT_MENU_ITEMS = [
  { code: '001', name: 'Masala Dosa', category: 'Breakfast', isVeg: true, hasPortions: false, rate: 120 },
  { code: '002', name: 'Idli Sambar', category: 'Breakfast', isVeg: true, hasPortions: false, rate: 90 },
  { code: '003', name: 'Poha', category: 'Breakfast', isVeg: true, hasPortions: false, rate: 70 },
  { code: '004', name: 'Aloo Paratha', category: 'Breakfast', isVeg: true, hasPortions: false, rate: 90 },
  { code: '005', name: 'Tea', category: 'Beverages', isVeg: true, hasPortions: false, rate: 20 },
  { code: '006', name: 'Coffee', category: 'Beverages', isVeg: true, hasPortions: false, rate: 40 },
  { code: '007', name: 'South Indian Filter Coffee', category: 'Beverages', isVeg: true, hasPortions: false, rate: 45 },
  { code: '100', name: 'Veg Thali', category: 'Main Course', isVeg: true, hasPortions: false, rate: 260 },
  { code: '101', name: 'Paneer Butter Masala', category: 'Main Course', isVeg: true, hasPortions: true, halfRate: 150, rate: 220 },
  { code: '102', name: 'Dal Tadka', category: 'Main Course', isVeg: true, hasPortions: true, halfRate: 110, rate: 170 },
  { code: '103', name: 'Kadai Paneer', category: 'Main Course', isVeg: true, hasPortions: true, halfRate: 160, rate: 240 },
  { code: '107', name: 'Butter Naan', category: 'Breads', isVeg: true, hasPortions: false, rate: 50 },
  { code: '108', name: 'Tandoori Roti', category: 'Breads', isVeg: true, hasPortions: false, rate: 25 },
  { code: '109', name: 'Garlic Butter Naan', category: 'Breads', isVeg: true, hasPortions: false, rate: 65 },
  { code: '201', name: 'Veg Biryani', category: 'Rice & Biryani', isVeg: true, hasPortions: true, halfRate: 140, rate: 220 },
  { code: '202', name: 'Dum Murgh Biryani', category: 'Rice & Biryani', isVeg: false, hasPortions: true, halfRate: 200, rate: 320 },
  { code: '301', name: 'Hot Gulab Jamun (2 Pcs)', category: 'Desserts', isVeg: true, hasPortions: false, rate: 85 }
];

export default function RoomMenuPage() {
  const { roomId: paramRoomId } = useParams();
  const navigate = useNavigate();

  const roomConfigs = useMemo(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('pench_room_qr_config') || 'null');
      if (Array.isArray(saved) && saved.length > 0) {
        return saved.map((r) => ({
          roomId: String(r.roomId),
          type: r.type || '',
          active: r.active !== false
        }));
      }
    } catch (e) {}
    return DEFAULT_ROOMS.map((id) => ({ roomId: id, type: '', active: true }));
  }, []);

  const availableRooms = useMemo(() => roomConfigs.map((r) => r.roomId), [roomConfigs]);

  const [selectedRoom, setSelectedRoom] = useState(() => paramRoomId || availableRooms[0] || '101');
  const [guestName, setGuestName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [portions, setPortions] = useState({});
  const [cart, setCart] = useState([]);
  const [note, setNote] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [remoteMenuItems, setRemoteMenuItems] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/api/public/room-menu/${encodeURIComponent(selectedRoom)}`)
      .then((res) => {
        if (!cancelled && Array.isArray(res?.data?.menuItems) && res.data.menuItems.length > 0) {
          setRemoteMenuItems(res.data.menuItems);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedRoom]);

  const selectedRoomConfig = useMemo(
    () => roomConfigs.find((r) => r.roomId === String(selectedRoom)) || { roomId: selectedRoom, type: '', active: true },
    [roomConfigs, selectedRoom]
  );

  const existingRoomOrder = useMemo(() => {
    try {
      const all = JSON.parse(localStorage.getItem('pench_room_service_orders') || '{}');
      return all[selectedRoom] || null;
    } catch (e) {
      return null;
    }
  }, [selectedRoom, placedOrder]);

  const menuItems = useMemo(() => {
    if (Array.isArray(remoteMenuItems) && remoteMenuItems.length > 0) {
      return remoteMenuItems;
    }
    try {
      const raw = localStorage.getItem('pench_pos_menu_master') || localStorage.getItem('pench_pos_menu_items');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter(i => i.inStock !== false && i.isAvailable !== false).map((item, idx) => ({
            code: item.code || String(idx + 1),
            name: item.name,
            description: item.description || '',
            category: item.category || 'Main Course',
            isVeg: item.isVeg !== false,
            hasPortions: Boolean(item.halfRate && Number(item.halfRate) > 0),
            halfRate: Number(item.halfRate) || 0,
            rate: Number(item.price || item.rate) || 0
          }));
        }
      }
    } catch (e) {}
    return DEFAULT_MENU_ITEMS;
  }, [remoteMenuItems]);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(menuItems.map(i => i.category).filter(Boolean)));
    return ['All', ...cats];
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter(item => {
      const matchCat = activeCategory === 'All' || item.category === activeCategory;
      const matchVeg = !vegOnly || item.isVeg;
      const matchSearch = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || (item.description && item.description.toLowerCase().includes(q));
      return matchCat && matchVeg && matchSearch;
    });
  }, [menuItems, activeCategory, vegOnly, searchQuery]);

  const addToCart = (dish) => {
    const pKey = dish.hasPortions ? (portions[dish.code] || 'F') : null;
    const portionLabel = pKey === 'H' ? 'Half' : (dish.hasPortions ? 'Full' : 'Standard');
    const unitRate = pKey === 'H' && dish.halfRate ? dish.halfRate : dish.rate;

    setCart(prev => {
      const idx = prev.findIndex(c => c.code === dish.code && c.portion === portionLabel);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { code: dish.code, name: dish.name, portion: portionLabel, rate: unitRate, qty: 1 }];
    });
  };

  const updateQty = (code, portionLabel, delta) => {
    setCart(prev => prev
      .map(c => (c.code === code && c.portion === portionLabel) ? { ...c, qty: c.qty + delta } : c)
      .filter(c => c.qty > 0)
    );
  };

  const getItemQty = (dish) => {
    const pKey = dish.hasPortions ? (portions[dish.code] || 'F') : null;
    const portionLabel = pKey === 'H' ? 'Half' : (dish.hasPortions ? 'Full' : 'Standard');
    return cart.find(c => c.code === dish.code && c.portion === portionLabel)?.qty || 0;
  };

  const subtotal = cart.reduce((s, it) => s + it.rate * it.qty, 0);
  const totalCount = cart.reduce((s, it) => s + it.qty, 0);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    let orderId = `RM-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      const res = await api.post(`/api/public/room-menu/${encodeURIComponent(selectedRoom)}/orders`, {
        guestName: guestName.trim(),
        instructions: note.trim(),
        items: cart,
      });
      if (res?.data?.orderNo) {
        orderId = res.data.orderNo;
      }
    } catch {
      // Fallback to local storage sync when backend is offline
    }

    try {
      // 1. Save to pench_room_service_orders & fire KOT ticket with matching kotId/kotItemId
      const existingRoomOrders = JSON.parse(localStorage.getItem('pench_room_service_orders') || '{}');
      const prevItems = Array.isArray(existingRoomOrders[selectedRoom]?.items) ? existingRoomOrders[selectedRoom].items : [];
      const kotId = `KOT-${Math.floor(1000 + Math.random() * 9000)}`;
      const stampedItems = cart.map((item, i) => {
        const kotItemId = `qr-${Date.now()}-${i}`;
        return {
          ...item,
          lineId: kotItemId,
          kotId,
          kotItemId,
          status: 'New'
        };
      });

      existingRoomOrders[selectedRoom] = {
        orderId,
        roomId: selectedRoom,
        guestName: guestName.trim(),
        items: [...prevItems, ...stampedItems],
        instructions: note.trim(),
        updatedAt: Date.now(),
        time: nowTime
      };
      localStorage.setItem('pench_room_service_orders', JSON.stringify(existingRoomOrders));

      // 2. Also fire KOT ticket for Kitchen Display
      const existingKot = JSON.parse(localStorage.getItem('pench_kitchen_kot_tickets') || '[]');
      const kotTicket = {
        id: kotId,
        orderNo: orderId,
        orderType: 'Room Delivery',
        table: `Room ${selectedRoom}`,
        destination: `Room ${selectedRoom} (QR Order)`,
        steward: 'QR Self-Order',
        orderTime: nowTime,
        expectedTime: new Date(Date.now() + 20 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: Date.now(),
        status: 'New',
        serverName: 'QR Guest Order',
        guestCount: 1,
        guestName: guestName.trim() || `Room ${selectedRoom} Guest`,
        specialNote: note.trim() || 'Ordered via Room QR Menu',
        items: stampedItems.map((it) => ({
          id: it.kotItemId,
          name: it.name,
          qty: it.qty,
          portion: it.portion,
          status: 'New',
          done: false,
          completed: false
        }))
      };
      localStorage.setItem('pench_kitchen_kot_tickets', JSON.stringify([kotTicket, ...existingKot]));
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('pench_room_order_created', { detail: { roomId: selectedRoom, orderId } }));
    } catch (e) {
      console.warn('Could not save QR room order', e);
    }

    setPlacedOrder({
      orderId,
      roomId: selectedRoom,
      items: cart,
      subtotal,
      note: note.trim(),
      time: nowTime
    });
    setCart([]);
    setNote('');
  };

  if (placedOrder) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg max-w-md w-full p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Order Sent to Kitchen & Room Service
            </span>
            <h1 className="text-xl font-black text-slate-900 mt-3">Thank you! Order #{placedOrder.orderId}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Delivering to <span className="font-bold text-slate-800">Room {placedOrder.roomId}</span> • Placed at {placedOrder.time}
            </p>
          </div>
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5 text-left space-y-1.5">
            {placedOrder.items.map((it, idx) => (
              <div key={idx} className="flex justify-between text-xs text-slate-700">
                <span>{it.qty}× {it.name} {it.portion !== 'Standard' ? `(${it.portion})` : ''}</span>
                <span className="font-mono font-bold">₹{it.qty * it.rate}</span>
              </div>
            ))}
            <div className="pt-2 mt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
              <span>Item Total</span>
              <span className="font-mono">₹{placedOrder.subtotal}</span>
            </div>
            {placedOrder.note && (
              <p className="text-[11px] text-slate-500 pt-1">Note: {placedOrder.note}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setPlacedOrder(null)}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Order More Items
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-2xs">
        <div className="max-w-xl mx-auto px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-black text-slate-900 truncate">Pench In-Room Dining</h1>
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Direct Room Service Menu</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-200 rounded-xl px-2.5 py-1.5 shrink-0">
              <BedDouble className="w-3.5 h-3.5 text-indigo-600" />
              <select
                value={selectedRoom}
                onChange={(e) => {
                  setSelectedRoom(e.target.value);
                  navigate(`/room-menu/${e.target.value}`, { replace: true });
                }}
                className="bg-transparent text-xs font-black text-indigo-900 outline-none cursor-pointer"
                aria-label="Select Room Number"
              >
                {availableRooms.map(r => (
                  <option key={r} value={r}>Room {r}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search Coffee, Dosa, Paneer..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
            <input
              type="text"
              value={guestName}
              onChange={e => setGuestName(e.target.value)}
              placeholder="Your Name (optional)"
              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500"
            />
          </div>

          {/* Categories + Veg Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                vegOnly
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              ● Veg Only
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Paused Room QR Notice */}
      {!selectedRoomConfig.active ? (
        <main className="max-w-xl mx-auto px-4 py-10">
          <div className="bg-white rounded-2xl border border-amber-200 p-6 text-center space-y-3 shadow-xs">
            <p className="text-sm font-black text-slate-900">
              QR Ordering is currently paused for Room {selectedRoom}
            </p>
            <p className="text-xs text-slate-500">
              Please call Reception or ask our room service staff to place your order.
            </p>
          </div>
        </main>
      ) : (
        <main className="max-w-xl mx-auto px-4 py-3 space-y-2.5">
          {existingRoomOrder && Array.isArray(existingRoomOrder.items) && existingRoomOrder.items.length > 0 && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-3 py-2 text-[11px] text-indigo-900 flex items-center justify-between gap-2">
              <span className="font-semibold">
                Room {selectedRoom} already has {existingRoomOrder.items.reduce((s, it) => s + (it.qty || 1), 0)} item(s) ordered — anything you add now will join your room order.
              </span>
            </div>
          )}
          {filteredMenu.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
              No dishes match your filter. Try clearing your search or switching categories.
            </div>
          )}
          {filteredMenu.map(dish => {
          const pKey = dish.hasPortions ? (portions[dish.code] || 'F') : null;
          const portionLabel = pKey === 'H' ? 'Half' : (dish.hasPortions ? 'Full' : 'Standard');
          const price = pKey === 'H' && dish.halfRate ? dish.halfRate : dish.rate;
          const qty = getItemQty(dish);

          return (
            <div key={dish.code} className="bg-white rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3 shadow-2xs">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className={`w-2.5 h-2.5 rounded-xs border flex items-center justify-center shrink-0 ${dish.isVeg ? 'border-emerald-600' : 'border-rose-600'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${dish.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 truncate">{dish.name}</h3>
                </div>
                {dish.description && (
                  <p className="text-[11px] text-slate-500 line-clamp-1">{dish.description}</p>
                )}
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-xs text-slate-800">₹{price}</span>
                  {dish.hasPortions && (
                    <div className="inline-flex bg-slate-100 rounded-md p-0.5 text-[10px] font-bold">
                      {['H', 'F'].map(k => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setPortions(prev => ({ ...prev, [dish.code]: k }))}
                          className={`px-1.5 py-0.5 rounded cursor-pointer ${(portions[dish.code] || 'F') === k ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500'}`}
                        >
                          {k === 'H' ? `Half ₹${dish.halfRate}` : `Full ₹${dish.rate}`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {qty === 0 ? (
                <button
                  type="button"
                  onClick={() => addToCart(dish)}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-black cursor-pointer shrink-0"
                >
                  + ADD
                </button>
              ) : (
                <div className="flex items-center gap-1.5 bg-blue-600 text-white rounded-lg px-1.5 py-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateQty(dish.code, portionLabel, -1)}
                    className="w-5 h-5 flex items-center justify-center rounded hover:bg-blue-700 cursor-pointer"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="font-mono font-bold text-xs min-w-[16px] text-center">{qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(dish.code, portionLabel, 1)}
                    className="w-5 h-5 flex items-center justify-center rounded hover:bg-blue-700 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
        </main>
      )}

      {/* Sticky Bottom Order Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 shadow-xl z-30">
          <div className="max-w-xl mx-auto px-4 py-3 space-y-2">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Special instructions (e.g. extra sugar, ring bell)..."
                className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:bg-white focus:border-blue-500"
              />
            </div>
            <button
              type="button"
              onClick={handlePlaceOrder}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-between font-bold text-sm shadow-sm cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                <span>{totalCount} {totalCount === 1 ? 'Item' : 'Items'} • ₹{subtotal}</span>
              </span>
              <span>Place Order for Room {selectedRoom} →</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
