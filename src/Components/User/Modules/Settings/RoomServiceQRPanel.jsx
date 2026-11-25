import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Printer,
  BedDouble,
  ExternalLink,
  Copy,
  Plus,
  Trash2,
  CheckCircle2,
  PauseCircle,
  Smartphone,
  UtensilsCrossed,
  MonitorCheck
} from 'lucide-react';
import RoomQRCode from '../../../../Utils/RoomQRCode';

export const DEFAULT_ROOM_QRS = [
  { roomId: '101', label: 'Room 101', type: 'Deluxe', active: true },
  { roomId: '102', label: 'Room 102', type: 'Super Deluxe', active: true },
  { roomId: '103', label: 'Room 103', type: 'Deluxe', active: true },
  { roomId: '104', label: 'Room 104', type: 'Executive Suite', active: true },
  { roomId: '105', label: 'Room 105', type: 'Deluxe', active: true },
  { roomId: '106', label: 'Room 106', type: 'Standard Twin', active: true },
  { roomId: '201', label: 'Room 201', type: 'Executive Suite', active: true },
  { roomId: '202', label: 'Room 202', type: 'Deluxe', active: true },
  { roomId: '203', label: 'Room 203', type: 'Super Deluxe', active: true },
  { roomId: '204', label: 'Room 204', type: 'Deluxe King', active: true }
];

const ROOM_QR_STORAGE_KEY = 'moliaan_room_qr_config';

export default function RoomServiceQRPanel({ notify }) {
  const [roomQrList, setRoomQrList] = useState(() => {
    try {
      const saved = localStorage.getItem(ROOM_QR_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return DEFAULT_ROOM_QRS;
  });

  const [newRoomNo, setNewRoomNo] = useState('');
  const [newRoomType, setNewRoomType] = useState('Deluxe');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(ROOM_QR_STORAGE_KEY, JSON.stringify(roomQrList));
    } catch (e) {}
  }, [roomQrList]);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  const activeCount = roomQrList.filter((r) => r.active).length;

  const showMessage = (msg, type = 'success') => {
    if (typeof notify === 'function') notify(msg, type);
  };

  const handleToggleRoom = (roomId) => {
    setRoomQrList((prev) =>
      prev.map((x) => {
        if (x.roomId !== roomId) return x;
        const nextActive = !x.active;
        showMessage(
          nextActive
            ? `${x.label} QR is now ON — guests can scan and order.`
            : `${x.label} QR is paused — guests won't be able to order from this QR.`,
          'info'
        );
        return { ...x, active: nextActive };
      })
    );
  };

  const handleToggleAll = (turnOn) => {
    setRoomQrList((prev) => prev.map((x) => ({ ...x, active: turnOn })));
    showMessage(
      turnOn ? 'All room QR codes are now ON!' : 'All room QR codes have been paused.',
      'info'
    );
  };

  const handleAddRoom = (e) => {
    e.preventDefault();
    const cleaned = newRoomNo.trim();
    if (!cleaned) {
      showMessage('Please type a room number first (e.g. 205).', 'error');
      return;
    }
    if (roomQrList.some((r) => String(r.roomId).toLowerCase() === cleaned.toLowerCase())) {
      showMessage(`Room ${cleaned} already has a QR card below!`, 'error');
      return;
    }
    setRoomQrList((prev) => [
      ...prev,
      {
        roomId: cleaned,
        label: `Room ${cleaned}`,
        type: newRoomType.trim() || 'Standard',
        active: true
      }
    ]);
    setNewRoomNo('');
    setShowAddForm(false);
    showMessage(`QR card added for Room ${cleaned}!`);
  };

  const handleDeleteRoom = (roomId) => {
    if (roomQrList.length <= 1) {
      showMessage('Keep at least one room QR card.', 'error');
      return;
    }
    setRoomQrList((prev) => prev.filter((r) => r.roomId !== roomId));
    showMessage(`Removed QR card for Room ${roomId}.`, 'info');
  };

  return (
    <div className="space-y-3 pb-4">
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #printable-room-qr-grid, #printable-room-qr-grid * { visibility: visible !important; }
          #printable-room-qr-grid {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 16px !important;
            background: white !important;
            z-index: 999999 !important;
          }
        }
      `}</style>

      {/* Friendly Header & Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Room Service QR Codes ({roomQrList.length} Rooms)
              </h3>
              <p className="text-xs text-slate-500">
                Put these QR cards in your rooms so guests can browse your full menu and order food right from their phone.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {activeCount} of {roomQrList.length} Active
            </span>
            <button
              type="button"
              onClick={() => handleToggleAll(activeCount < roomQrList.length)}
              className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
            >
              {activeCount < roomQrList.length ? 'Turn All ON' : 'Pause All'}
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="h-9 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Room</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print All QR Cards</span>
            </button>
          </div>
        </div>

        {/* Casual 3-Step "How It Works" Strip so merchants never feel confused */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
              <Smartphone className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-800">1. Guest scans the QR</p>
              <p className="text-[11px] text-slate-500 leading-snug">
                No app needed — their phone camera opens your live hotel menu for that room.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <UtensilsCrossed className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-800">2. They pick dishes & order</p>
              <p className="text-[11px] text-slate-500 leading-snug">
                Guests see your full menu, choose Half/Full portions, add notes, and tap Place Order.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
              <MonitorCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-800">3. Lands in Room Service POS</p>
              <p className="text-[11px] text-slate-500 leading-snug">
                Orders show up automatically in <b>Restaurant Billing → Room Service</b> & Kitchen! Staff can still take manual orders anytime.
              </p>
            </div>
          </div>
        </div>

        {/* Inline Add Room Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddRoom}
            className="flex flex-wrap items-end gap-2 p-3 rounded-xl bg-indigo-50/60 border border-indigo-200"
          >
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Room Number</label>
              <input
                type="text"
                value={newRoomNo}
                onChange={(e) => setNewRoomNo(e.target.value)}
                placeholder="e.g. 205"
                className="h-8 px-2.5 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 w-32 font-bold"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 mb-1">Room Type</label>
              <input
                type="text"
                value={newRoomType}
                onChange={(e) => setNewRoomType(e.target.value)}
                placeholder="e.g. Deluxe"
                className="h-8 px-2.5 text-xs bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500 w-40"
              />
            </div>
            <button
              type="submit"
              className="h-8 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              Create QR Card
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="h-8 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      {/* Room QR Cards Grid */}
      <div id="printable-room-qr-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {roomQrList.map((rm) => {
          const roomUrl = `${baseUrl}/room-menu/${rm.roomId}`;
          return (
            <div
              key={rm.roomId}
              className={`bg-white rounded-2xl border p-3.5 flex flex-col items-center text-center gap-2.5 shadow-2xs transition-all ${
                rm.active ? 'border-slate-200' : 'border-slate-200/80 bg-slate-50/70 opacity-75'
              }`}
            >
              <div className="w-full flex items-center justify-between gap-1 pb-1.5 border-b border-slate-100">
                <span className="inline-flex items-center gap-1 text-xs font-black text-slate-900">
                  <BedDouble className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{rm.label}</span>
                </span>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    {rm.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoom(rm.roomId)}
                    className="p-1 text-slate-300 hover:text-rose-500 rounded print:hidden cursor-pointer"
                    title={`Remove ${rm.label} QR`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="p-2 bg-white rounded-xl border border-slate-200 shadow-inner">
                <RoomQRCode value={roomUrl} size={124} />
              </div>

              <div className="w-full space-y-1">
                <p className="text-[11px] font-bold text-slate-800">Scan to order food to your room</p>
                <div className="flex items-center justify-center gap-1">
                  {rm.active ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Active — Guests can order
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      <PauseCircle className="w-3 h-3" />
                      Paused — QR turned off
                    </span>
                  )}
                </div>
              </div>

              <div className="w-full flex items-center gap-1.5 pt-1 print:hidden">
                <a
                  href={`/room-menu/${rm.roomId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 h-7 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  title="Test what guests see when they scan this QR"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Open Menu</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(roomUrl);
                    showMessage(`Link copied for ${rm.label}! You can paste or test it anywhere.`);
                  }}
                  className="h-7 px-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold flex items-center justify-center cursor-pointer"
                  title="Copy guest menu link"
                >
                  <Copy className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleRoom(rm.roomId)}
                  title={rm.active ? 'Click to pause QR ordering for this room' : 'Click to turn ON QR ordering for this room'}
                  className={`h-7 px-2.5 rounded-lg text-[10px] font-bold border cursor-pointer transition-colors ${
                    rm.active
                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border-slate-200'
                  }`}
                >
                  {rm.active ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
