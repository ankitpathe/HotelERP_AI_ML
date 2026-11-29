/**
 * POS <-> Kitchen KOT Synchronization Service
 * Provides deterministic item-level lifecycle tracking across rounds (Draft -> New -> Preparing -> Ready -> Served)
 * while keeping running Dine-In tables in the 'Occupied' (Running) state until billed/settled.
 */

import { safeGetItem, safeSetItem } from '../Utils/safeStorage.js';

export const POS_TABLES_STORAGE_KEY = 'moliaan_pos_tables';
export const KOT_TICKETS_STORAGE_KEY = 'moliaan_kitchen_kot_tickets';
export const ROOM_ORDERS_STORAGE_KEY = 'moliaan_room_service_orders';
export const LIVE_ORDERS_STORAGE_KEY = 'moliaan_pos_live_orders';

const ITEM_STATUS_RANK = {
  Draft: 0,
  New: 1,
  Preparing: 2,
  Ready: 3,
  Served: 4
};

let lineCounter = 0;
export const createLineId = (prefix = 'line') => {
  lineCounter = (lineCounter + 1) % 10000;
  return `${prefix}-${Date.now()}-${lineCounter}-${Math.floor(Math.random() * 1000)}`;
};

/**
 * Normalizes kitchen/POS item status strings into canonical lifecycle states.
 */
export const normalizeItemStatus = (rawStatus, hasKot = false) => {
  const val = String(rawStatus || '').trim().toLowerCase();
  if (val === 'served' || val === 'dispatched' || val === 'delivered') return 'Served';
  if (val === 'ready' || val === 'food ready') return 'Ready';
  if (val === 'preparing' || val === 'in cooking' || val === 'cooking' || val === 'partial ready') return 'Preparing';
  if (val === 'new' || val === 'pending' || val === 'ordered' || val === 'queued') return 'New';
  return hasKot ? 'New' : 'Draft';
};

export const isDraftItem = (item) => {
  if (!item) return false;
  return !item.kotId && normalizeItemStatus(item.status, false) === 'Draft';
};

export const normalizeOrderItem = (item, idx = 0) => {
  if (!item) return null;
  const hasKot = Boolean(item.kotId);
  const status = normalizeItemStatus(item.status, hasKot);
  const kotItemId = item.kotItemId || (hasKot ? `${item.kotId}-item-${idx}` : null);
  const lineId = item.lineId || kotItemId || `draft-${item.code || item.id || item.name || idx}-${item.portion || 'Standard'}-${idx}`;
  return {
    ...item,
    lineId,
    kotId: item.kotId || null,
    kotItemId,
    status,
    qty: Math.max(1, Number(item.qty) || 1),
    rate: Number(item.rate ?? item.price ?? 0),
    portion: item.portion || 'Standard'
  };
};

export const normalizeOrderItems = (items = []) => {
  if (!Array.isArray(items)) return [];
  return items.map((it, idx) => normalizeOrderItem(it, idx)).filter(Boolean);
};

export const extractTableId = (rawTableOrDest = '') => {
  const str = String(rawTableOrDest || '').trim();
  const match = str.match(/(?:table\s*)?T[-\s]*0*(\d+)/i) || str.match(/\b(\d+)\b/);
  return match ? `T${parseInt(match[1], 10)}` : null;
};

export const extractRoomId = (rawRoomOrDest = '') => {
  const str = String(rawRoomOrDest || '').trim();
  const match = str.match(/room\s*#?\s*(\d+)/i) || str.match(/\b(\d{3,4})\b/);
  return match ? String(parseInt(match[1], 10)) : null;
};

/**
 * Adds a menu dish to cartItems by merging ONLY into an unsent Draft line
 * with the same code + portion. Already-sent / Served lines remain untouched.
 */
export const addOrMergeDraftItem = (items = [], dishItem) => {
  const list = normalizeOrderItems(items);
  const portion = dishItem.portion || 'Standard';
  const addQty = Math.max(1, Number(dishItem.qty) || 1);
  const targetCode = String(dishItem.code || dishItem.id || dishItem.name || '');

  const draftIdx = list.findIndex(
    (it) =>
      isDraftItem(it) &&
      String(it.code || it.id || it.name || '') === targetCode &&
      (it.portion || 'Standard') === portion
  );

  if (draftIdx >= 0) {
    const next = [...list];
    next[draftIdx] = {
      ...next[draftIdx],
      qty: next[draftIdx].qty + addQty
    };
    return next;
  }

  return [
    ...list,
    {
      lineId: createLineId('draft'),
      code: dishItem.code,
      name: dishItem.name,
      portion,
      rate: Number(dishItem.rate ?? dishItem.price ?? 0),
      qty: addQty,
      isVeg: dishItem.isVeg,
      kotId: null,
      kotItemId: null,
      status: 'Draft'
    }
  ];
};

/**
 * Merges remote table items and local cart items while keeping KOT-fired lines
 * distinct from Draft lines and retaining the highest observed kitchen status.
 */
export const mergeTableItemsPreservingKots = (remoteItems = [], localItems = []) => {
  const mergedMap = new Map();

  const getKey = (item) => {
    if (item.kotId) {
      return `KOT::${item.kotId}::${item.kotItemId || item.lineId || `${item.code || item.name}::${item.portion || 'Standard'}`}`;
    }
    return `DRAFT::${item.code || item.id || item.name}::${item.portion || 'Standard'}`;
  };

  for (const raw of normalizeOrderItems(remoteItems)) {
    mergedMap.set(getKey(raw), raw);
  }

  for (const raw of normalizeOrderItems(localItems)) {
    const key = getKey(raw);
    if (!mergedMap.has(key)) {
      mergedMap.set(key, raw);
      continue;
    }

    const existing = mergedMap.get(key);
    const existingRank = ITEM_STATUS_RANK[existing.status] ?? 0;
    const localRank = ITEM_STATUS_RANK[raw.status] ?? 0;
    const bestStatus = localRank >= existingRank ? raw.status : existing.status;

    mergedMap.set(key, {
      ...existing,
      ...raw,
      lineId: existing.lineId || raw.lineId,
      qty: raw.kotId ? (Number(raw.qty) || Number(existing.qty) || 1) : Math.max(Number(existing.qty) || 1, Number(raw.qty) || 1),
      status: bestStatus,
      notes: raw.notes || existing.notes || ''
    });
  }

  return Array.from(mergedMap.values());
};

/**
 * Derives the POS-facing item status from a Kitchen KOT ticket + ticket item.
 */
export const resolveTicketItemStatus = (ticket, ticketItem) => {
  const tStatus = String(ticket?.status || '').trim().toLowerCase();
  if (tStatus === 'dispatched' || tStatus === 'delivered' || tStatus === 'served') {
    return 'Served';
  }
  if (ticketItem) {
    if (ticketItem.done || ticketItem.completed || String(ticketItem.status || '').toLowerCase() === 'ready') {
      return 'Ready';
    }
    if (String(ticketItem.status || '').toLowerCase() === 'preparing') {
      return 'Preparing';
    }
  }
  if (tStatus === 'ready' || tStatus === 'food ready') return 'Ready';
  if (tStatus === 'preparing' || tStatus === 'in cooking' || tStatus === 'partial ready') return 'Preparing';
  return 'New';
};

const findTicketItemMatch = (ticket, posItem) => {
  const items = Array.isArray(ticket?.items) ? ticket.items : [];
  if (posItem.kotItemId) {
    const byId = items.find((it) => it.id === posItem.kotItemId);
    if (byId) return byId;
  }
  return items.find(
    (it) =>
      String(it.name || '').trim().toLowerCase() === String(posItem.name || '').trim().toLowerCase() &&
      String(it.portion || 'Standard').trim().toLowerCase() === String(posItem.portion || 'Standard').trim().toLowerCase()
  ) || null;
};

/**
 * Reconciles POS items that carry a kotId against live KDS tickets.
 * Preserves 'Served' status even if completed KOT tickets are later cleared from KDS history.
 */
export const reconcileItemsWithTickets = (items = [], tickets = []) => {
  const normalized = normalizeOrderItems(items);
  if (!Array.isArray(tickets) || tickets.length === 0) return normalized;

  const ticketById = new Map(tickets.filter((t) => t?.id).map((t) => [t.id, t]));

  return normalized.map((item) => {
    if (!item.kotId) return item;
    const ticket = ticketById.get(item.kotId);
    if (!ticket) return item;

    const ticketItem = findTicketItemMatch(ticket, item);
    const nextStatus = resolveTicketItemStatus(ticket, ticketItem);
    return {
      ...item,
      kotItemId: ticketItem?.id || item.kotItemId,
      status: nextStatus,
      servedAt: nextStatus === 'Served' ? (item.servedAt || ticket.dispatchedAt || null) : null
    };
  });
};

/**
 * Summarizes per-item kitchen & service progress for a table or room.
 */
export const getTableProgressSummary = (items = []) => {
  let totalQty = 0;
  let draftQty = 0;
  let newQty = 0;
  let preparingQty = 0;
  let readyQty = 0;
  let servedQty = 0;

  for (const it of items || []) {
    const q = Math.max(1, Number(it?.qty) || 1);
    const st = normalizeItemStatus(it?.status, Boolean(it?.kotId));
    totalQty += q;
    if (st === 'Served') servedQty += q;
    else if (st === 'Ready') readyQty += q;
    else if (st === 'Preparing') preparingQty += q;
    else if (st === 'New') newQty += q;
    else draftQty += q;
  }

  const kitchenQty = newQty + preparingQty + readyQty;
  return {
    totalQty,
    draftQty,
    newQty,
    preparingQty,
    readyQty,
    kitchenQty,
    servedQty,
    hasItems: totalQty > 0,
    allServed: totalQty > 0 && servedQty === totalQty
  };
};

/**
 * Aggregates overall status label for Live Orders Console based on items.
 */
export const deriveOrderStatusFromItems = (items = [], fallback = 'New') => {
  const summary = getTableProgressSummary(items);
  if (!summary.hasItems) return fallback;
  if (summary.allServed) return 'Served';
  if (summary.readyQty > 0 && summary.newQty === 0 && summary.preparingQty === 0 && summary.draftQty === 0) return 'Ready';
  if (summary.preparingQty > 0 || summary.servedQty > 0 || summary.readyQty > 0) return 'Preparing';
  return 'New';
};

/**
 * Syncs a Kitchen KDS ticket update (or cancellation) back into:
 * - moliaan_pos_tables (keeping running tables 'Occupied', never flipping table status to 'Served')
 * - moliaan_room_service_orders
 * - moliaan_pos_live_orders
 */
export const syncKotTicketToPosStores = (ticket, mode = 'sync') => {
  if (!ticket || !ticket.id) return;

  const isCancel = mode === 'cancel';
  const orderType = String(ticket.orderType || '').toLowerCase();
  const isRoom = orderType.includes('room');
  const isDineIn = !ticket.orderType || orderType.includes('dine');

  // 1. Update Dine-In Tables by exact kotId match (keeps table 'Occupied' / Running while items exist)
  if (isDineIn) {
    try {
      const parsedTables = safeGetItem(POS_TABLES_STORAGE_KEY, null);
      if (Array.isArray(parsedTables)) {
        const hintTableId = extractTableId(ticket.table || ticket.destination || '');
        let touched = false;

        const updatedTables = parsedTables.map((tb) => {
          const items = normalizeOrderItems(tb.items || []);
          const hasMatchingKotItem = items.some((it) => it.kotId === ticket.id);
          if (!hasMatchingKotItem && tb.id !== hintTableId) {
            return tb;
          }
          if (!hasMatchingKotItem) {
            return tb;
          }

          touched = true;
          let nextItems;
          if (isCancel) {
            nextItems = items.filter((it) => it.kotId !== ticket.id);
          } else {
            nextItems = items.map((it) => {
              if (it.kotId !== ticket.id) return it;
              const ticketItem = findTicketItemMatch(ticket, it);
              const nextStatus = resolveTicketItemStatus(ticket, ticketItem);
              return {
                ...it,
                kotItemId: ticketItem?.id || it.kotItemId,
                status: nextStatus,
                servedAt: nextStatus === 'Served' ? (it.servedAt || ticket.dispatchedAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) : null
              };
            });
          }

          if (isCancel && nextItems.length === 0) {
            return {
              ...tb,
              status: 'Available',
              startedAt: null,
              notes: '',
              items: [],
              activeOrderId: null
            };
          }

          const nextTableStatus = tb.status === 'Billed' ? 'Billed' : 'Occupied';
          return {
            ...tb,
            status: nextTableStatus,
            items: nextItems,
            updatedAt: Date.now()
          };
        });

        if (touched) {
          safeSetItem(POS_TABLES_STORAGE_KEY, updatedTables);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('moliaan_pos_tables_updated', { detail: updatedTables }));
            window.dispatchEvent(new Event('storage'));
          }
        }
      }
    } catch (e) {
      console.warn('Failed syncing KOT update to POS tables', e);
    }
  }

  // 2. Update Room Service QR / IRD Orders by exact kotId match
  if (isRoom) {
    try {
      const qrOrders = safeGetItem(ROOM_ORDERS_STORAGE_KEY, null);
      if (qrOrders && typeof qrOrders === 'object') {
        const hintRoomId = extractRoomId(ticket.roomNo || ticket.table || ticket.destination || '');
        let touched = false;
        const nextOrders = { ...qrOrders };

        for (const [rid, entry] of Object.entries(nextOrders)) {
          if (!entry || !Array.isArray(entry.items)) continue;
          const items = normalizeOrderItems(entry.items);
          const hasMatch = items.some((it) => it.kotId === ticket.id);
          if (!hasMatch && rid !== hintRoomId) continue;
          if (!hasMatch) continue;

          touched = true;
          const nextItems = isCancel
            ? items.filter((it) => it.kotId !== ticket.id)
            : items.map((it) => {
                if (it.kotId !== ticket.id) return it;
                const ticketItem = findTicketItemMatch(ticket, it);
                const nextStatus = resolveTicketItemStatus(ticket, ticketItem);
                return {
                  ...it,
                  kotItemId: ticketItem?.id || it.kotItemId,
                  status: nextStatus
                };
              });

          if (isCancel && nextItems.length === 0) {
            delete nextOrders[rid];
          } else {
            nextOrders[rid] = {
              ...entry,
              items: nextItems,
              updatedAt: Date.now()
            };
          }
        }

        if (touched) {
          safeSetItem(ROOM_ORDERS_STORAGE_KEY, nextOrders);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('moliaan_room_order_updated', { detail: nextOrders }));
            window.dispatchEvent(new Event('storage'));
          }
        }
      }
    } catch (e) {
      console.warn('Failed syncing KOT update to Room Service orders', e);
    }
  }

  // 3. Update Live Orders Registry if a matching order references this KOT
  try {
    const liveOrders = safeGetItem(LIVE_ORDERS_STORAGE_KEY, null);
    if (Array.isArray(liveOrders)) {
      let touched = false;
      const updatedOrders = liveOrders.map((ord) => {
        const kotIds = Array.isArray(ord.kotIds) ? ord.kotIds : (ord.kotId ? [ord.kotId] : []);
        const matchesKot = kotIds.includes(ticket.id) || (Array.isArray(ord.items) && ord.items.some((it) => it.kotId === ticket.id));
        if (!matchesKot) return ord;

        touched = true;
        const items = normalizeOrderItems(ord.items || []);
        const nextItems = isCancel
          ? items.filter((it) => it.kotId !== ticket.id)
          : items.map((it) => {
              if (it.kotId !== ticket.id) return it;
              const ticketItem = findTicketItemMatch(ticket, it);
              const nextStatus = resolveTicketItemStatus(ticket, ticketItem);
              return { ...it, status: nextStatus };
            });

        if (isCancel && nextItems.length === 0) {
          return { ...ord, status: 'Cancelled', items: [] };
        }

        const nextStatus = ord.status === 'Completed'
          ? 'Completed'
          : deriveOrderStatusFromItems(nextItems, ord.status);

        return {
          ...ord,
          status: nextStatus,
          items: nextItems,
          itemsCount: nextItems.reduce((s, i) => s + (Number(i.qty) || 1), 0)
        };
      });

      if (touched) {
        safeSetItem(LIVE_ORDERS_STORAGE_KEY, updatedOrders);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('moliaan_live_orders_updated', { detail: updatedOrders }));
        }
      }
    }
  } catch (e) {
    console.warn('Failed syncing KOT update to live orders', e);
  }
};

/**
 * Updates active KOT tickets when a table order is transferred to another table.
 */
export const reassignTicketsForTableMove = (kotIds = [], toTableId, toTableLabel = '') => {
  if (!Array.isArray(kotIds) || kotIds.length === 0 || !toTableId) return;
  try {
    const tickets = safeGetItem(KOT_TICKETS_STORAGE_KEY, null);
    if (!Array.isArray(tickets)) return;
    const idSet = new Set(kotIds.filter(Boolean));
    let touched = false;
    const updated = tickets.map((t) => {
      if (!idSet.has(t.id)) return t;
      touched = true;
      return {
        ...t,
        table: toTableId,
        destination: toTableLabel || `Table ${toTableId}`
      };
    });
    if (touched) {
      safeSetItem(KOT_TICKETS_STORAGE_KEY, updated);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('moliaan_kot_created', { detail: updated[0] }));
      }
    }
  } catch (e) {
    console.warn('Failed reassigning KOT tickets during table move', e);
  }
};
