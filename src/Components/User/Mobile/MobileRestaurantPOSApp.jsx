import React, { useState, useMemo } from 'react';
import { 
  ArrowLeft, Search, Plus, Minus, Trash2, UtensilsCrossed,
  Clock, CheckCircle2, Building2, Users, Sparkles, X,
  Printer, PauseCircle, Send, Save, CreditCard, ChevronRight,
  ChevronDown, Key, Check, AlertCircle, ShoppingBag, ArrowRightLeft,
  Flame, Coffee, Receipt, UserCheck, Utensils
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useHotelContext } from '../../../Context/HotelContext';
import MoliaanSelect from '../../Common/MoliaanSelect';

const MENU_ITEMS = [
  { 
    id: 'm1', 
    name: 'Paneer Butter Masala', 
    category: 'Main Course', 
    price: 240, 
    veg: true, 
    time: '15m', 
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300&q=80' 
  },
  { 
    id: 'm2', 
    name: 'Butter Naan', 
    category: 'Main Course', 
    price: 50, 
    veg: true, 
    time: '8m', 
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&q=80' 
  },
  { 
    id: 'm3', 
    name: 'Dal Tadka Special', 
    category: 'Main Course', 
    price: 180, 
    veg: true, 
    time: '12m', 
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&q=80' 
  },
  { 
    id: 'm4', 
    name: 'Masala Dosa Crispy', 
    category: 'Breakfast', 
    price: 120, 
    veg: true, 
    time: '10m', 
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=300&q=80' 
  },
  { 
    id: 'm5', 
    name: 'Jeera Rice Steamed', 
    category: 'Main Course', 
    price: 140, 
    veg: true, 
    time: '10m', 
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=300&q=80' 
  },
  { 
    id: 'm6', 
    name: 'Veg Hakka Noodles', 
    category: 'Chinese', 
    price: 160, 
    veg: true, 
    time: '12m', 
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300&q=80' 
  },
  { 
    id: 'm7', 
    name: 'Cold Coffee Frappe', 
    category: 'Beverages', 
    price: 90, 
    veg: true, 
    time: '5m', 
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=300&q=80' 
  },
  { 
    id: 'm8', 
    name: 'Tandoori Chicken Half', 
    category: 'Tandoor', 
    price: 290, 
    veg: false, 
    time: '20m', 
    image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=300&q=80' 
  },
  { 
    id: 'm9', 
    name: 'Idli Sambar Steamed', 
    category: 'Breakfast', 
    price: 90, 
    veg: true, 
    time: '8m', 
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&q=80' 
  },
  { 
    id: 'm10', 
    name: 'Veg Manchurian Dry', 
    category: 'Chinese', 
    price: 190, 
    veg: true, 
    time: '14m', 
    image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=300&q=80' 
  }
];

const INITIAL_TABLES = [
  { id: 'T1', name: 'Table 1', seats: '2 Seater', status: 'AVAILABLE', amount: 0 },
  { id: 'T2', name: 'Table 2', seats: '4 Seater', status: 'OCCUPIED', amount: 662, steward: 'Ramesh', time: '24m' },
  { id: 'T3', name: 'Table 3', seats: '2 Seater', status: 'AVAILABLE', amount: 0 },
  { id: 'T4', name: 'Table 4', seats: '4 Seater', status: 'OCCUPIED', amount: 480, steward: 'Suresh', time: '12m' },
  { id: 'T5', name: 'Table 5', seats: '6 Seater', status: 'AVAILABLE', amount: 0 },
  { id: 'T6', name: 'Table 6', seats: '4 Seater', status: 'AVAILABLE', amount: 0 },
  { id: 'T7', name: 'Table 7', seats: '6 Seater', status: 'AVAILABLE', amount: 0 },
  { id: 'T8', name: 'Table 8', seats: '4 Seater', status: 'OCCUPIED', amount: 890, steward: 'Rahul', time: '38m' }
];

const IN_HOUSE_ROOMS = [
  { value: '101', label: 'Room 101 — Rahul Mehra' },
  { value: '102', label: 'Room 102 — Ananya Roy' },
  { value: '204', label: 'Room 204 — Rajesh Agrawal' },
  { value: '205', label: 'Room 205 — Vikram Singh' },
  { value: '208', label: 'Room 208 — Dr. Sunita Deshmukh' },
  { value: '305', label: 'Room 305 — Amitabh Sen' }
];

export default function MobileRestaurantPOSApp() {
  const navigate = useNavigate();
  const context = useHotelContext() || {};
  const notify = context.notify || ((msg) => alert(msg));

  // Navigation and active table state
  const [activeTab, setActiveTab] = useState('MENU');
  const [selectedTable, setSelectedTable] = useState('T2');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Interactive Cart state
  const [cart, setCart] = useState([
    { id: 'm1', name: 'Paneer Butter Masala', price: 240, quantity: 2, image: MENU_ITEMS[0].image },
    { id: 'm2', name: 'Butter Naan', price: 50, quantity: 3, image: MENU_ITEMS[1].image }
  ]);

  // Telemetry tables state
  const [tables, setTables] = useState(INITIAL_TABLES);

  // Sheets and Drawers
  const [isCartSheetOpen, setIsCartSheetOpen] = useState(false);
  const [isRoomPostSheetOpen, setIsRoomPostSheetOpen] = useState(false);
  const [isHeldOrdersOpen, setIsHeldOrdersOpen] = useState(false);
  const [selectedRoomFolio, setSelectedRoomFolio] = useState('101');
  const [keyVerified, setKeyVerified] = useState(true);

  // Active Held Orders state
  const [heldOrders, setHeldOrders] = useState([
    { id: 'HOLD-101', table: 'T4', itemsCount: 3, total: 480, time: '12m ago' }
  ]);

  // Order Financial Calculations
  const subtotal = useMemo(() => cart.reduce((acc, i) => acc + (i.price * i.quantity), 0), [cart]);
  const taxes = useMemo(() => Math.round(subtotal * 0.05), [subtotal]);
  const grandTotal = subtotal + taxes;

  // Qty Adjustment
  const handleUpdateQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const q = item.quantity + delta;
        return q > 0 ? { ...item, quantity: q } : null;
      }
      return item;
    }).filter(Boolean));
  };

  // Add Item
  const handleAddItem = (dish) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === dish.id);
      if (existing) {
        return prev.map(i => i.id === dish.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: dish.id, name: dish.name, price: dish.price, quantity: 1, image: dish.image }];
    });
  };

  // Filtered Menu
  const filteredMenu = useMemo(() => {
    return MENU_ITEMS.filter(m => {
      const matchCat = selectedCategory === 'All' || m.category === selectedCategory;
      const matchSearch = !searchQuery.trim() || 
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        m.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  // Action 1: Hold Bill (F3)
  const handleHoldBill = () => {
    if (cart.length === 0) return;
    const newHold = {
      id: `HOLD-${Date.now().toString().slice(-4)}`,
      table: selectedTable,
      items: [...cart],
      itemsCount: cart.reduce((a, b) => a + b.quantity, 0),
      total: grandTotal,
      time: 'Just now'
    };
    setHeldOrders(prev => [newHold, ...prev]);
    setCart([]);
    setIsCartSheetOpen(false);
    notify(`Order for ${selectedTable} held successfully (#${newHold.id})`, 'info');
  };

  // Action 2: Send KOT (F4)
  const handleSendKOT = () => {
    if (cart.length === 0) return;
    const count = cart.reduce((a, b) => a + b.quantity, 0);
    notify(`KOT dispatched to Kitchen for ${selectedTable} (${count} items)`, 'success');
  };

  // Action 3: Print Bill (F5)
  const handlePrintBill = () => {
    notify(`Printing proforma receipt for ${selectedTable}`, 'info');
  };

  // Action 4: Save Order (F6)
  const handleSaveOrder = () => {
    setTables(prev => prev.map(t => {
      if (t.id === selectedTable) {
        return {
          ...t,
          status: 'OCCUPIED',
          amount: grandTotal,
          steward: t.steward || 'Staff',
          time: t.time || '1m'
        };
      }
      return t;
    }));
    setIsCartSheetOpen(false);
    notify(`Order saved to ${selectedTable} (Running Total: ₹${grandTotal})`, 'success');
  };

  // Action 5: Add Bill to Room (F7)
  const handlePostToRoom = () => {
    if (!keyVerified) {
      notify('Please verify room key with guest before posting charge.', 'error');
      return;
    }
    notify(`₹${grandTotal} successfully posted to Room ${selectedRoomFolio} folio!`, 'success');
    setCart([]);
    setIsRoomPostSheetOpen(false);
    setIsCartSheetOpen(false);
  };

  // Action 6: Change Table
  const handleChangeTable = (tableId) => {
    setSelectedTable(tableId);
    setActiveTab('MENU');
    notify(`Switched active order terminal to ${tableId}`, 'info');
  };

  // Action 7: Pay & Print (F8)
  const handlePayAndPrint = () => {
    notify(`Payment of ₹${grandTotal} settled successfully and thermal receipt printed!`, 'success');
    setTables(prev => prev.map(t => t.id === selectedTable ? { ...t, status: 'AVAILABLE', amount: 0, steward: null, time: null } : t));
    setCart([]);
    setIsCartSheetOpen(false);
  };

  // Resume Held Order
  const handleResumeHeldOrder = (order) => {
    setSelectedTable(order.table);
    if (order.items && order.items.length > 0) {
      setCart(order.items);
    }
    setHeldOrders(prev => prev.filter(h => h.id !== order.id));
    setIsHeldOrdersOpen(false);
    setActiveTab('MENU');
    notify(`Resumed ticket #${order.id} on table ${order.table}`, 'info');
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden bg-slate-50 text-slate-900 flex flex-col relative pb-20 select-none">
      {/* =========================================================================
       * 1. TOP HERO HEADER (Standardized)
       * ========================================================================= */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-2xs w-full max-w-full overflow-hidden shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button 
            type="button"
            onClick={() => navigate('/dashboard')} 
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition-all cursor-pointer shrink-0"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4"/>
          </button>
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Receipt className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <h1 className="text-sm font-bold text-slate-900 tracking-tight leading-none truncate">Restaurant Billing</h1>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {selectedTable}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {heldOrders.length > 0 && (
            <button 
              type="button"
              onClick={() => setIsHeldOrdersOpen(true)}
              className="h-8 px-2 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-[10px] font-bold flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
            >
              <PauseCircle className="w-3.5 h-3.5 text-amber-600"/>
              <span>Held ({heldOrders.length})</span>
            </button>
          )}

          <button 
            type="button"
            onClick={() => setActiveTab(activeTab === 'TABLES' ? 'MENU' : 'TABLES')}
            className="h-8 px-2.5 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl text-[11px] font-bold flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
          >
            <ArrowRightLeft className="w-3.5 h-3.5"/>
            <span>{activeTab === 'TABLES' ? 'Menu' : 'Tables'}</span>
          </button>
        </div>
      </header>

        {/* =========================================================================
         * 2. MODE TABS (Menu Catalog vs Dining Tables)
         * ========================================================================= */}
        <div className="w-full px-3 py-2 bg-white border-b border-slate-200 shrink-0">
          <div className="w-full grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('MENU')}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'MENU' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Menu Catalog
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('TABLES')}
              className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === 'TABLES' ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              Dining Tables ({tables.length})
            </button>
          </div>
        </div>

        {/* =========================================================================
         * 3. MENU CATALOG VIEW (Rich Cards with Images & Badges)
         * ========================================================================= */}
        {activeTab === 'MENU' && (
          <div className="w-full flex-1 px-3 py-2.5 space-y-3">
            
            {/* Search Box */}
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"/>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, drinks... (F3)"
                className="w-full h-9 pl-8.5 pr-3 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 font-medium transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Categories Pill Strip (Wrap - Zero Horizontal Overflow) */}
            <div className="w-full flex flex-wrap gap-1.5">
              {['All', 'Breakfast', 'Main Course', 'Chinese', 'Beverages', 'Tandoor'].map(cat => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`h-7 px-3 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Food Cards Grid (2 Columns, High-Res Thumbnails, Badges) */}
            <div className="grid grid-cols-2 gap-2.5">
              {filteredMenu.map(dish => {
                const inCart = cart.find(i => i.id === dish.id);
                return (
                  <div 
                    key={dish.id} 
                    className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs flex flex-col justify-between hover:border-slate-300 transition-colors"
                  >
                    {/* Food Thumbnail Image */}
                    <div className="relative h-24 w-full bg-slate-100 overflow-hidden">
                      <img 
                        src={dish.image} 
                        alt={dish.name} 
                        loading="lazy"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&q=80';
                        }}
                        className="w-full h-full object-cover"
                      />
                      
                      {/* Veg / Non-Veg Indicator Badge */}
                      <span className={`absolute top-2 left-2 w-3.5 h-3.5 rounded border-2 bg-white flex items-center justify-center shadow-xs ${
                        dish.veg ? 'border-emerald-600' : 'border-rose-600'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${dish.veg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                      </span>
                      
                      {/* Prep Time Badge */}
                      <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-white text-[9px] font-bold flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        <span>{dish.time}</span>
                      </span>
                    </div>

                    {/* Food Details & Actions */}
                    <div className="p-2.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-bold text-slate-900 leading-snug line-clamp-1">{dish.name}</h3>
                        <p className="text-[10px] text-slate-500 font-medium">{dish.category}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-slate-100">
                        <span className="text-xs font-black text-slate-900">₹ {dish.price}</span>
                        
                        {inCart ? (
                          <div className="flex items-center gap-1 bg-blue-50 border border-blue-200 rounded-lg p-0.5">
                            <button 
                              type="button"
                              onClick={() => handleUpdateQty(dish.id, -1)} 
                              className="w-5 h-5 rounded bg-white text-blue-700 font-bold text-xs flex items-center justify-center shadow-2xs active:scale-90 transition-transform cursor-pointer"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold text-blue-900 px-1">{inCart.quantity}</span>
                            <button 
                              type="button"
                              onClick={() => handleUpdateQty(dish.id, 1)} 
                              className="w-5 h-5 rounded bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs active:scale-90 transition-transform cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAddItem(dish)}
                            className="h-6 px-2.5 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 rounded-lg text-[11px] font-bold active:scale-95 transition-all cursor-pointer flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredMenu.length === 0 && (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
                <UtensilsCrossed className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-bold text-slate-600">No dishes match "{searchQuery}"</p>
                <p className="text-[10px] text-slate-400">Try selecting another category or clear search</p>
              </div>
            )}

          </div>
        )}

        {/* =========================================================================
         * 4. DINING TABLES VIEW (Complete Telemetry: Timers, Stewards, Capacity, Total)
         * ========================================================================= */}
        {activeTab === 'TABLES' && (
          <div className="w-full flex-1 px-3 py-2.5 space-y-2.5">
            <div className="p-2.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs font-medium">
              <span className="text-slate-500">Tap any table to switch order terminal</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                Active: {selectedTable}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {tables.map(tbl => (
                <div
                  key={tbl.id}
                  onClick={() => handleChangeTable(tbl.id)}
                  className={`p-3 rounded-2xl border flex flex-col justify-between min-h-[104px] active:scale-95 transition-all cursor-pointer ${
                    selectedTable === tbl.id ? 'ring-2 ring-blue-600 border-blue-600 shadow-sm' : ''
                  } ${
                    tbl.status === 'OCCUPIED' 
                      ? 'bg-rose-50/70 border-rose-200 text-rose-950' 
                      : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-sm">{tbl.id}</span>
                      <span className="text-[10px] text-slate-500 font-semibold">({tbl.seats})</span>
                    </div>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                      tbl.status === 'OCCUPIED' ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {tbl.status}
                    </span>
                  </div>

                  <div className="pt-2">
                    {tbl.status === 'OCCUPIED' ? (
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-rose-900">₹ {tbl.amount}</span>
                          <span className="text-[9px] font-bold text-rose-700 bg-rose-100/80 px-1 py-0.2 rounded flex items-center gap-0.5">
                            <Clock className="w-2.5 h-2.5" />
                            <span>{tbl.time}</span>
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-600 font-medium truncate">
                          Steward: <span className="font-bold text-slate-800">{tbl.steward || 'Staff'}</span>
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Clean & Ready</span>
                        </p>
                        <p className="text-[10px] text-slate-500">Tap to start order</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================================
         * 5. STICKY FLOATING CART BAR (Always visible when items in cart)
         * ========================================================================= */}
        {cart.length > 0 && (
          <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md px-3 z-30 pointer-events-none">
            <button
              type="button"
              onClick={() => setIsCartSheetOpen(true)}
              className="w-full h-12 bg-slate-900 text-white rounded-2xl shadow-xl px-4 flex items-center justify-between active:scale-98 transition-all pointer-events-auto cursor-pointer border border-slate-800"
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                  {cart.reduce((a, b) => a + b.quantity, 0)}
                </span>
                <span className="text-xs font-bold">{selectedTable} • Order Summary</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-emerald-400">₹ {grandTotal}</span>
                <ChevronRight className="w-4 h-4 text-slate-400"/>
              </div>
            </button>
          </div>
        )}

        {/* =========================================================================
         * 6. 92VH CART & COMPLETE DESKTOP ACTIONS SHEET
         * ========================================================================= */}
        {isCartSheetOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setIsCartSheetOpen(false)}/>
            
            <div className="relative w-full max-w-md mx-auto bg-white rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl border-t border-slate-200 z-10 animate-in slide-in-from-bottom duration-200 overflow-hidden">
              
              {/* Drag Handle */}
              <div className="pt-2 pb-1 flex justify-center shrink-0">
                <div className="w-10 h-1 bg-slate-300 rounded-full" />
              </div>

              {/* Sheet Header */}
              <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <span>{selectedTable} — Order Checkout</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                      Live
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {cart.reduce((a, b) => a + b.quantity, 0)} items ({cart.length} unique dishes)
                  </p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsCartSheetOpen(false)} 
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4"/>
                </button>
              </div>

              {/* Scrollable Cart Items with Dish Images */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
                {cart.map(item => (
                  <div key={item.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img 
                        src={item.image} 
                        alt="" 
                        className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0 pr-1">
                        <span className="text-xs font-bold text-slate-900 block truncate">{item.name}</span>
                        <span className="text-[10px] text-slate-500 font-medium">₹ {item.price} each</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 shadow-2xs">
                        <button 
                          type="button"
                          onClick={() => handleUpdateQty(item.id, -1)} 
                          className="w-6 h-6 flex items-center justify-center font-bold text-xs text-slate-700 active:scale-90 transition-transform cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-bold text-slate-900">{item.quantity}</span>
                        <button 
                          type="button"
                          onClick={() => handleUpdateQty(item.id, 1)} 
                          className="w-6 h-6 flex items-center justify-center font-bold text-xs text-blue-600 active:scale-90 transition-transform cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-black text-slate-900 w-14 text-right">
                        ₹ {item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Bill Total Breakdown */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Food Subtotal:</span>
                    <span className="font-semibold text-slate-900">₹ {subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST Tax (5%):</span>
                    <span className="font-semibold text-slate-900">₹ {taxes}</span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-bold pt-1.5 border-t border-slate-200">
                    <span className="text-sm">Grand Total:</span>
                    <span className="text-base font-black text-blue-600">₹ {grandTotal}</span>
                  </div>
                </div>

                {/* COMPLETE SET OF 7 DESKTOP ACTIONS */}
                <div className="space-y-2 pt-1">
                  
                  {/* Row 1: Hold (F3) + Send KOT (F4) */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleHoldBill}
                      className="h-10 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                    >
                      <PauseCircle className="w-4 h-4 text-amber-600"/>
                      <span>Hold Bill (F3)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSendKOT}
                      className="h-10 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-sky-600"/>
                      <span>Send KOT (F4)</span>
                    </button>
                  </div>

                  {/* Row 2: Print Bill (F5) + Save Order (F6) */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handlePrintBill}
                      className="h-10 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                    >
                      <Printer className="w-4 h-4 text-slate-600"/>
                      <span>Print Bill (F5)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveOrder}
                      className="h-10 bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                    >
                      <Save className="w-4 h-4 text-teal-600"/>
                      <span>Save Order (F6)</span>
                    </button>
                  </div>

                  {/* Row 3: Add Bill to Room (F7) */}
                  <button
                    type="button"
                    onClick={() => setIsRoomPostSheetOpen(true)}
                    className="w-full h-11 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <Building2 className="w-4 h-4 text-indigo-600"/>
                    <span>Add Bill to Room (F7)</span>
                  </button>
                </div>
              </div>

              {/* Pay & Print Bill (F8) - Sticky Bottom CTA */}
              <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={handlePayAndPrint}
                  className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4"/>
                  <span>Pay & Print Bill (F8) — ₹{grandTotal}</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* =========================================================================
         * 7. ADD FOOD BILL TO ROOM BOTTOM SHEET
         * ========================================================================= */}
        {isRoomPostSheetOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setIsRoomPostSheetOpen(false)}/>
            <div className="relative w-full max-w-md mx-auto bg-white rounded-t-3xl p-4 shadow-2xl border-t border-slate-200 z-10 space-y-3.5">
              
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Add Food Bill to Room</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Post ₹{grandTotal} to guest room folio</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsRoomPostSheetOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4"/>
                </button>
              </div>

              {/* Room Selection with MoliaanSelect (Zero Native Selects) */}
              <div>
                <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                  Select In-House Room
                </label>
                <MoliaanSelect
                  value={selectedRoomFolio}
                  onChange={setSelectedRoomFolio}
                  options={IN_HOUSE_ROOMS}
                  className="w-full"
                  placeholder="Select in-house room..."
                />
              </div>

              {/* Guest Key Verification Checkbox */}
              <div className="flex items-center gap-2.5 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <input
                  type="checkbox"
                  id="keyVerifiedCheck"
                  checked={keyVerified}
                  onChange={(e) => setKeyVerified(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="keyVerifiedCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
                  Room Key Checked (Guest Approved & Signed)
                </label>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={handlePostToRoom}
                className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 active:scale-98 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Post ₹{grandTotal} to Room {selectedRoomFolio}</span>
              </button>
            </div>
          </div>
        )}

        {/* =========================================================================
         * 8. HELD ORDERS DRAWER
         * ========================================================================= */}
        {isHeldOrdersOpen && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex flex-col justify-end">
            <div className="fixed inset-0" onClick={() => setIsHeldOrdersOpen(false)}/>
            <div className="relative w-full max-w-md mx-auto bg-white rounded-t-3xl p-4 shadow-2xl border-t border-slate-200 z-10 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Held Orders (Alt+O)</h3>
                  <p className="text-[10px] text-slate-500 font-medium">{heldOrders.length} active paused tickets</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsHeldOrdersOpen(false)}
                  className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-800"
                >
                  <X className="w-4 h-4"/>
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {heldOrders.map(order => (
                  <div key={order.id} className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-amber-950">{order.table}</span>
                        <span className="text-[10px] font-mono text-amber-800">#{order.id}</span>
                      </div>
                      <p className="text-[10px] text-slate-500">{order.itemsCount} items • {order.time}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-900">₹ {order.total}</span>
                      <button
                        type="button"
                        onClick={() => handleResumeHeldOrder(order)}
                        className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[10px] font-bold shadow-xs active:scale-95 transition-all cursor-pointer"
                      >
                        Resume
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
  );
}
