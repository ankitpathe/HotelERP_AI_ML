/**
 * Stock Transaction & Auto-Deduction Service
 * Implements atomic stock deduction for POS/KOT orders, order-level deduction logging,
 * reversals, wastage logs, production batches, and theoretical vs actual variance analytics.
 */

import { expandRecipeToRawMaterials, findMatchingRecipeForPosItem, getStoredRecipes } from './recipeService.js';
import { convertQuantity, roundDecimal } from './unitConversionService.js';
import { INITIAL_RECIPES, MASTER_SPICE_ITEMS, isCulinaryInventoryItem } from '../data/recipeSeed.js';

export const STOCK_MOVEMENTS_KEY = 'moliaan_stock_movements';
export const RECIPE_DEDUCTION_LOGS_KEY = 'moliaan_recipe_deduction_logs_v1';
export const WASTAGE_LOGS_KEY = 'moliaan_wastage_logs';
export const PRODUCTION_LOGS_KEY = 'moliaan_production_batches';

const LEGACY_SKU_ID_FIX = new Map([
  ['DAI003', 101],
  ['DAI004', 102],
  ['SPI003', 103],
  ['SPI004', 104]
]);

export const safeGetItem = (key, fallback = null) => {
  try {
    if (typeof localStorage !== 'undefined') {
      const val = localStorage.getItem(key);
      return val !== null ? val : fallback;
    }
  } catch (e) {}
  return fallback;
};

export const safeSetItem = (key, val) => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, typeof val === 'string' ? val : JSON.stringify(val));
    }
  } catch (e) {}
};

/**
 * Reconciles inventory catalog against MASTER_SPICE_ITEMS:
 * - Fixes legacy ID collisions (11-14) for DAI003/DAI004/SPI003/SPI004 -> 101-104
 * - Deduplicates by SKU so housekeeping items (TOI001/LIN001/BEV001/STA001) never collide with food items
 * - Merges missing kitchen raw materials & spices while preserving existing stock balances
 */
export const reconcileInventoryCatalog = (items = []) => {
  const seenSkus = new Set();
  const seenIds = new Set();
  const cleaned = [];
  let mutated = false;

  for (const rawItem of Array.isArray(items) ? items : []) {
    if (!rawItem) continue;
    let name = rawItem.name || '';
    if (/[\u0900-\u097F]/.test(name)) {
      name = name.replace(/\s*\([\u0900-\u097F\s\/\-]+\)/g, '').trim();
      mutated = true;
    }

    const skuUpper = String(rawItem.sku || '').trim().toUpperCase();
    if (skuUpper && seenSkus.has(skuUpper)) {
      mutated = true;
      continue;
    }

    let fixedId = rawItem.id;
    if (skuUpper && LEGACY_SKU_ID_FIX.has(skuUpper)) {
      const targetId = LEGACY_SKU_ID_FIX.get(skuUpper);
      if (Number(fixedId) !== targetId) {
        fixedId = targetId;
        mutated = true;
      }
    }

    // Ensure unique numeric ID if any non-SKU collision still occurred
    while (seenIds.has(String(fixedId))) {
      fixedId = Number(fixedId) ? Number(fixedId) + 1000 : Date.now();
      mutated = true;
    }

    if (skuUpper) seenSkus.add(skuUpper);
    seenIds.add(String(fixedId));

    cleaned.push({
      ...rawItem,
      id: fixedId,
      name
    });
  }

  // Merge any missing culinary items from MASTER_SPICE_ITEMS by SKU
  const missing = [];
  for (const master of MASTER_SPICE_ITEMS) {
    const masterSkuUpper = String(master.sku || '').toUpperCase();
    if (masterSkuUpper && seenSkus.has(masterSkuUpper)) continue;
    if (!masterSkuUpper && seenIds.has(String(master.id))) continue;

    let nextId = master.id;
    while (seenIds.has(String(nextId))) {
      nextId = Number(nextId) + 1000;
    }
    seenSkus.add(masterSkuUpper);
    seenIds.add(String(nextId));
    missing.push({ ...master, id: nextId });
  }

  if (missing.length > 0) mutated = true;
  const merged = missing.length > 0 ? [...cleaned, ...missing] : cleaned;
  return { items: merged, mutated };
};

/**
 * Helper to get current inventory items safely from storage
 */
export const getStoredInventory = () => {
  try {
    const saved = safeGetItem('moliaan_inventory_items') || safeGetItem('moliaan_inventory_stock');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const { items: reconciled, mutated } = reconcileInventoryCatalog(parsed);
        if (mutated) {
          safeSetItem('moliaan_inventory_items', JSON.stringify(reconciled));
          safeSetItem('moliaan_inventory_stock', JSON.stringify(reconciled));
        }
        return reconciled;
      }
    }
  } catch (e) {}
  safeSetItem('moliaan_inventory_items', JSON.stringify(MASTER_SPICE_ITEMS));
  safeSetItem('moliaan_inventory_stock', JSON.stringify(MASTER_SPICE_ITEMS));
  return MASTER_SPICE_ITEMS;
};

/**
 * Helper to persist updated inventory and notify all tabs/components
 */
export const saveStoredInventory = (items = []) => {
  try {
    safeSetItem('moliaan_inventory_items', JSON.stringify(items));
    safeSetItem('moliaan_inventory_stock', JSON.stringify(items));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('moliaan_inventory_update', { detail: items }));
      window.dispatchEvent(new CustomEvent('moliaan_inventory_updated', { detail: items }));
    }
  } catch (e) {
    console.error('Failed to save inventory:', e);
  }
};

/**
 * Loads order-level deduction logs from moliaan_recipe_deduction_logs_v1 sorted newest-first
 */
export const getStoredDeductionLogs = () => {
  try {
    const raw = safeGetItem(RECIPE_DEDUCTION_LOGS_KEY, '[]');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return [...parsed].sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
  } catch (e) {
    return [];
  }
};

const findCulinaryIndexForRawMaterial = (items = [], rm = {}) => {
  const rmIdStr = String(rm.ingredientId || '');
  const rmNameLower = String(rm.name || '').toLowerCase().trim();
  const rmFirstToken = rmNameLower.split(/[\s/(]+/)[0];

  // 1. Direct ID match ONLY if it is a culinary item and name is consistent
  const directIdx = items.findIndex(i => String(i.id) === rmIdStr && isCulinaryInventoryItem(i));
  if (directIdx >= 0) {
    const cand = items[directIdx];
    const candName = String(cand.name || '').toLowerCase();
    if (!rmFirstToken || rmFirstToken.length < 3 || candName.includes(rmFirstToken) || rmNameLower.includes(candName.split(/[\s/(]+/)[0])) {
      return directIdx;
    }
  }

  // 2. Exact culinary name match
  if (rmNameLower) {
    const exactNameIdx = items.findIndex(
      i => isCulinaryInventoryItem(i) && String(i.name || '').toLowerCase().trim() === rmNameLower
    );
    if (exactNameIdx >= 0) return exactNameIdx;

    // 3. Partial culinary name match
    const partialNameIdx = items.findIndex(i => {
      if (!isCulinaryInventoryItem(i)) return false;
      const n = String(i.name || '').toLowerCase().trim();
      return n.length >= 3 && (n.includes(rmNameLower) || rmNameLower.includes(n));
    });
    if (partialNameIdx >= 0) return partialNameIdx;
  }

  return directIdx;
};

/**
 * Deducts raw materials for an order atomically from inventory (`moliaan_inventory_items`)
 * and logs both an order-level record (`moliaan_recipe_deduction_logs_v1`) and raw movements (`moliaan_stock_movements`).
 */
export const deductStockForOrder = ({
  orderId,
  kotId = null,
  target = '',
  pax = null,
  orderMode = 'dine-in',
  triggerAction = 'POS Order',
  orderItems = [], // [{ code, name, qty, portion: 'Full' | 'Half' | 'Standard', rate, recipeId }]
  allRecipes = [],
  inventoryItems = [],
  updateInventoryCallback, // function(newItems)
  user = 'Kitchen System',
  allowOverride = true,
  overrideReason = ''
}) => {
  const activeRecipes = allRecipes.length > 0 ? allRecipes : getStoredRecipes(INITIAL_RECIPES);
  const currentInv = inventoryItems.length > 0 ? reconcileInventoryCatalog(inventoryItems).items : getStoredInventory();

  // 1. Expand all ordered items into total raw material requirements
  const requiredStockMap = new Map(); // invKey -> { ingredientId, name, grossQuantity, unit }
  const matchedDishes = [];
  let totalMenuSaleValue = 0;

  for (const item of orderItems) {
    // Portion modifier: Half = 0.6x, Full / Standard = 1.0x
    const portionLower = String(item.portion || 'Full').toLowerCase().trim();
    const portionMultiplier = portionLower === 'half' ? 0.6 : 1.0;
    const itemQty = Math.max(0, Number(item.qty) || 1);
    const effectiveDishes = itemQty * portionMultiplier;

    const recipe = findMatchingRecipeForPosItem(item, activeRecipes);

    const itemRate = Number(
      item.rate ??
        item.price ??
        (recipe ? (portionLower === 'half' ? roundDecimal(Number(recipe.sellingPrice || 0) * 0.6, 2) : Number(recipe.sellingPrice || 0)) : 0)
    );
    const lineSaleValue = roundDecimal(itemRate * itemQty, 2);

    if (!recipe) {
      continue;
    }

    totalMenuSaleValue += lineSaleValue;
    matchedDishes.push({
      code: item.code || recipe.linkedMenuItemCode || '',
      name: item.name || recipe.dishName,
      recipeId: recipe.id,
      recipeName: recipe.dishName,
      qty: itemQty,
      portion: item.portion || 'Full',
      rate: itemRate,
      saleValue: lineSaleValue
    });

    const rawMaterials = expandRecipeToRawMaterials(recipe.id, effectiveDishes, activeRecipes);
    for (const rm of rawMaterials) {
      const invIdx = findCulinaryIndexForRawMaterial(currentInv, rm);
      const matchedInv = invIdx >= 0 ? currentInv[invIdx] : null;
      const mapKey = matchedInv ? `INV:${matchedInv.id}` : `RM:${rm.ingredientId || rm.name}`;

      const existing = requiredStockMap.get(mapKey) || {
        ingredientId: matchedInv ? matchedInv.id : rm.ingredientId,
        name: matchedInv ? matchedInv.name : rm.name,
        grossQuantity: 0,
        unit: rm.unit,
        matchedInvIndex: invIdx
      };

      // Normalize into existing unit before summing if same raw material came from different units
      if (existing.grossQuantity > 0 && existing.unit !== rm.unit) {
        const converted = convertQuantity(rm.grossQuantity, rm.unit, existing.unit);
        existing.grossQuantity += converted;
      } else {
        existing.grossQuantity += rm.grossQuantity;
      }

      requiredStockMap.set(mapKey, existing);
    }
  }

  // If no recipe raw materials required, return success directly
  if (requiredStockMap.size === 0) {
    return { success: true, deductedItems: [], shortages: [], orderLog: null };
  }

  // 2. Validate current stock vs required quantities
  const shortages = [];
  for (const req of requiredStockMap.values()) {
    const inv = req.matchedInvIndex >= 0 ? currentInv[req.matchedInvIndex] : null;
    if (!inv) {
      shortages.push({
        ingredientId: req.ingredientId,
        name: req.name,
        required: req.grossQuantity,
        unit: req.unit,
        current: 0,
        missing: req.grossQuantity
      });
      continue;
    }

    const convertedReq = convertQuantity(req.grossQuantity, req.unit, inv.unit);
    const available = Number(inv.currentStock) || 0;

    if (convertedReq > available) {
      shortages.push({
        ingredientId: inv.id,
        name: inv.name,
        required: convertedReq,
        unit: inv.unit,
        current: available,
        missing: roundDecimal(convertedReq - available, 3)
      });
    }
  }

  if (shortages.length > 0 && !allowOverride) {
    return {
      success: false,
      blockedByShortage: true,
      shortages,
      message: `Insufficient stock for ${shortages.map(s => `${s.name} (Need: ${s.required} ${s.unit}, Have: ${s.current} ${s.unit})`).join(', ')}`
    };
  }

  // 3. Perform Atomic Deduction
  const updatedItems = [...currentInv];
  const deductedRecords = [];
  const movements = [];
  const timestamp = new Date().toISOString();
  let totalOrderIngredientCost = 0;

  for (const req of requiredStockMap.values()) {
    const itemIndex = req.matchedInvIndex >= 0 ? req.matchedInvIndex : findCulinaryIndexForRawMaterial(updatedItems, req);
    if (itemIndex >= 0) {
      const current = updatedItems[itemIndex];
      if (!isCulinaryInventoryItem(current)) continue;

      const convertedReq = convertQuantity(req.grossQuantity, req.unit, current.unit);
      const prevStock = Number(current.currentStock) || 0;
      const nextStock = roundDecimal(Math.max(0, prevStock - convertedReq), 3);
      const unitCost = Number(current.cost || current.averageCost || 0);
      const ingredientCost = roundDecimal(convertedReq * unitCost, 2);
      totalOrderIngredientCost += ingredientCost;

      updatedItems[itemIndex] = {
        ...current,
        currentStock: nextStock,
        status: nextStock <= 0 ? 'Out of Stock' : (nextStock <= Number(current.minStock || 0) ? 'Low Stock' : 'In Stock')
      };

      const movement = {
        id: `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        referenceType: 'SALE_ORDER',
        referenceId: orderId || kotId || 'POS-ORDER',
        target: target || 'POS Counter',
        ingredientId: current.id,
        sku: current.sku,
        category: current.category,
        name: current.name,
        quantityDeducted: convertedReq,
        previousStock: prevStock,
        newStock: nextStock,
        updatedStock: nextStock,
        unit: current.unit,
        unitCost,
        ingredientCost,
        user,
        timestamp,
        isOverride: shortages.length > 0,
        overrideReason: shortages.length > 0 ? (overrideReason || 'Manager Kitchen Authorization') : null
      };

      deductedRecords.push(movement);
      movements.push(movement);

      // Append to individual inventory ledger for backwards compatibility
      try {
        const ledgerKey = `moliaan_inventory_ledger_${current.id}`;
        const existing = JSON.parse(localStorage.getItem(ledgerKey) || '[]');
        const ledgerEntry = {
          id: `LED-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          type: 'Recipe Consumption',
          refNo: orderId || kotId || 'POS-ORDER',
          department: 'Kitchen / Restaurant',
          qty: `-${convertedReq} ${current.unit}`,
          balance: `${nextStock} ${current.unit}`,
          performedBy: user
        };
        localStorage.setItem(ledgerKey, JSON.stringify([ledgerEntry, ...existing].slice(0, 100)));
      } catch (e) {}
    }
  }

  totalMenuSaleValue = roundDecimal(totalMenuSaleValue, 2);
  totalOrderIngredientCost = roundDecimal(totalOrderIngredientCost, 2);
  const netMarginAmount = roundDecimal(totalMenuSaleValue - totalOrderIngredientCost, 2);
  const netMarginPercent =
    totalMenuSaleValue > 0 ? roundDecimal((netMarginAmount / totalMenuSaleValue) * 100, 1) : 0;

  const dishesSummary = matchedDishes
    .map(d => `${d.qty}x ${d.name}${d.portion && d.portion !== 'Standard' ? ` (${d.portion})` : ''}`)
    .join(', ');

  const orderLogEntry = {
    id: `DED-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    orderId: orderId || kotId || `POS-${Date.now().toString().slice(-4)}`,
    kotId: kotId || null,
    timestamp,
    target: target || 'POS Counter',
    pax: pax || null,
    orderMode: orderMode || 'dine-in',
    triggerAction: triggerAction || 'POS Order',
    user,
    dishes: matchedDishes,
    dishesSummary,
    menuSaleValue: totalMenuSaleValue,
    totalIngredientCost: totalOrderIngredientCost,
    netMarginAmount,
    netMarginPercent,
    status: 'Deducted from Stock',
    ingredients: deductedRecords.map(m => ({
      ingredientId: m.ingredientId,
      sku: m.sku,
      category: m.category,
      name: m.name,
      quantityDeducted: m.quantityDeducted,
      unit: m.unit,
      unitCost: m.unitCost,
      ingredientCost: m.ingredientCost,
      previousStock: m.previousStock,
      updatedStock: m.newStock
    }))
  };

  // Save order-level deduction log (newest-first) to moliaan_recipe_deduction_logs_v1
  try {
    const existingLogs = getStoredDeductionLogs();
    safeSetItem(RECIPE_DEDUCTION_LOGS_KEY, JSON.stringify([orderLogEntry, ...existingLogs].slice(0, 500)));
  } catch (e) {}

  // Save raw stock movements to audit history (newest-first)
  try {
    const existingMovs = JSON.parse(safeGetItem(STOCK_MOVEMENTS_KEY, '[]'));
    safeSetItem(STOCK_MOVEMENTS_KEY, JSON.stringify([...movements, ...existingMovs].slice(0, 1000)));
  } catch (e) {}

  // Commit updated inventory & emit storage + inventory events
  saveStoredInventory(updatedItems);
  if (typeof updateInventoryCallback === 'function') {
    updateInventoryCallback(updatedItems);
  }

  // Emit dedicated recipe deduction event for live React sync across components
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('moliaan:recipe-deducted', {
        detail: {
          orderLog: orderLogEntry,
          deductedItems: deductedRecords,
          updatedItems
        }
      })
    );
  }

  return {
    success: true,
    orderLog: orderLogEntry,
    deductedItems: deductedRecords,
    shortages,
    updatedItems,
    newInventory: updatedItems
  };
};

/**
 * Reverses a previous stock deduction if an order or bill is cancelled / voided.
 */
export const reverseOrderStockDeduction = ({
  orderId,
  inventoryItems = [],
  updateInventoryCallback,
  user = 'Manager'
}) => {
  const currentInv = inventoryItems.length > 0 ? reconcileInventoryCatalog(inventoryItems).items : getStoredInventory();
  const existingMovs = JSON.parse(safeGetItem(STOCK_MOVEMENTS_KEY, '[]'));
  const relatedMovs = existingMovs.filter(m => String(m.referenceId) === String(orderId) && m.referenceType === 'SALE_ORDER' && !m.isReversed);

  if (relatedMovs.length === 0) {
    return { success: false, message: 'No active stock deduction found for this order to reverse.' };
  }

  const updatedItems = [...currentInv];
  const reversalMovements = [];
  const timestamp = new Date().toISOString();

  for (const mov of relatedMovs) {
    const idx = updatedItems.findIndex(i => String(i.id) === String(mov.ingredientId));
    if (idx >= 0) {
      const current = updatedItems[idx];
      const prevStock = Number(current.currentStock) || 0;
      const nextStock = roundDecimal(prevStock + Number(mov.quantityDeducted), 3);

      updatedItems[idx] = {
        ...current,
        currentStock: nextStock,
        status: nextStock > Number(current.minStock || 0) ? 'In Stock' : 'Low Stock'
      };

      const revMov = {
        id: `REV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        referenceType: 'SALE_REVERSAL',
        referenceId: orderId,
        ingredientId: current.id,
        name: current.name,
        quantityAdded: mov.quantityDeducted,
        previousStock: prevStock,
        newStock: nextStock,
        unit: current.unit,
        user,
        timestamp
      };
      reversalMovements.push(revMov);

      try {
        const ledgerKey = `moliaan_inventory_ledger_${current.id}`;
        const existing = JSON.parse(localStorage.getItem(ledgerKey) || '[]');
        const ledgerEntry = {
          id: `LED-${Date.now()}-${Math.floor(Math.random() * 100)}`,
          date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          type: 'Order Void Reversal',
          refNo: String(orderId),
          department: 'Kitchen / Restaurant',
          qty: `+${mov.quantityDeducted} ${current.unit}`,
          balance: `${nextStock} ${current.unit}`,
          performedBy: user
        };
        localStorage.setItem(ledgerKey, JSON.stringify([ledgerEntry, ...existing].slice(0, 100)));
      } catch (e) {}
    }
    mov.isReversed = true;
  }

  // Mark order deduction log reversed as well
  try {
    const existingLogs = getStoredDeductionLogs();
    const updatedLogs = existingLogs.map(log =>
      String(log.orderId) === String(orderId) || String(log.kotId) === String(orderId)
        ? { ...log, status: 'Reversed' }
        : log
    );
    safeSetItem(RECIPE_DEDUCTION_LOGS_KEY, JSON.stringify(updatedLogs));
  } catch (e) {}

  try {
    safeSetItem(STOCK_MOVEMENTS_KEY, JSON.stringify([...reversalMovements, ...existingMovs].slice(0, 1000)));
  } catch (e) {}

  saveStoredInventory(updatedItems);
  if (typeof updateInventoryCallback === 'function') {
    updateInventoryCallback(updatedItems);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('moliaan:recipe-deducted', { detail: { reversedOrderId: orderId, updatedItems } }));
  }

  return { success: true, reversedCount: relatedMovs.length };
};

/**
 * Logs food wastage (spoilage, spillage, return, staff meal, expired) and deducts from stock.
 */
export const recordWastageEntry = ({
  ingredientId,
  quantity,
  unit,
  reason, // 'spoilage' | 'spillage' | 'return' | 'staff_meal' | 'expired'
  enteredBy = 'Chef',
  notes = '',
  inventoryItems = [],
  updateInventoryCallback
}) => {
  const currentInv = inventoryItems.length > 0 ? inventoryItems : getStoredInventory();
  const updatedItems = [...currentInv];
  const idx = updatedItems.findIndex(i => String(i.id) === String(ingredientId));
  if (idx < 0) return { success: false, message: 'Item not found in inventory' };

  const current = updatedItems[idx];
  const convertedQty = convertQuantity(quantity, unit, current.unit);
  const prevStock = Number(current.currentStock) || 0;
  const nextStock = roundDecimal(Math.max(0, prevStock - convertedQty), 3);

  updatedItems[idx] = {
    ...current,
    currentStock: nextStock,
    status: nextStock <= 0 ? 'Out of Stock' : (nextStock <= Number(current.minStock || 0) ? 'Low Stock' : 'In Stock')
  };

  const costPerUnit = Number(current.cost || current.averageCost || 0);
  const wastageCost = roundDecimal(convertedQty * costPerUnit, 2);

  const wastageRecord = {
    id: `WST-${Date.now()}`,
    ingredientId: current.id,
    name: current.name,
    category: current.category,
    quantity: convertedQty,
    unit: current.unit,
    costPerUnit,
    totalLoss: wastageCost,
    reason: reason || 'spoilage',
    notes,
    enteredBy,
    date: new Date().toISOString()
  };

  saveStoredInventory(updatedItems);
  if (typeof updateInventoryCallback === 'function') {
    updateInventoryCallback(updatedItems);
  }

  try {
    const existing = JSON.parse(safeGetItem(WASTAGE_LOGS_KEY, '[]'));
    safeSetItem(WASTAGE_LOGS_KEY, JSON.stringify([wastageRecord, ...existing].slice(0, 500)));
  } catch (e) {}

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('moliaan:recipe-deducted', { detail: { wastageId: wastageRecord.id, updatedItems } }));
  }

  return { success: true, wastageRecord };
};

/**
 * Records a Production / Prep Batch (e.g. Makhani Gravy Base, 10 portions)
 */
export const recordProductionBatch = ({
  recipeId,
  plannedYield,
  actualYield,
  producedBy = 'Executive Chef',
  notes = '',
  allRecipes = [],
  inventoryItems = [],
  updateInventoryCallback
}) => {
  const activeRecipes = allRecipes.length > 0 ? allRecipes : getStoredRecipes(INITIAL_RECIPES);
  const currentInv = inventoryItems.length > 0 ? inventoryItems : getStoredInventory();

  const recipe = activeRecipes.find(r => String(r.id) === String(recipeId));
  if (!recipe) return { success: false, message: 'Recipe not found' };

  const requiredStock = expandRecipeToRawMaterials(recipe.id, actualYield, activeRecipes);

  const updatedItems = [...currentInv];
  const movements = [];
  const timestamp = new Date().toISOString();
  let totalBatchCost = 0;

  for (const req of requiredStock) {
    const idx = findCulinaryIndexForRawMaterial(updatedItems, req);
    if (idx >= 0) {
      const inv = updatedItems[idx];
      const convertedQty = convertQuantity(req.grossQuantity, req.unit, inv.unit);
      const prevStock = Number(inv.currentStock) || 0;
      const nextStock = roundDecimal(Math.max(0, prevStock - convertedQty), 3);

      updatedItems[idx] = {
        ...inv,
        currentStock: nextStock,
        status: nextStock <= 0 ? 'Out of Stock' : (nextStock <= Number(inv.minStock || 0) ? 'Low Stock' : 'In Stock')
      };

      const rowCost = roundDecimal(convertedQty * Number(inv.cost || 0), 2);
      totalBatchCost += rowCost;

      movements.push({
        id: `PROD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        referenceType: 'PRODUCTION_BATCH',
        referenceId: `BATCH-${Date.now()}`,
        ingredientId: inv.id,
        name: inv.name,
        quantityDeducted: convertedQty,
        previousStock: prevStock,
        newStock: nextStock,
        unit: inv.unit,
        user: producedBy,
        timestamp
      });
    }
  }

  try {
    const existingMovs = JSON.parse(safeGetItem(STOCK_MOVEMENTS_KEY, '[]'));
    safeSetItem(STOCK_MOVEMENTS_KEY, JSON.stringify([...movements, ...existingMovs].slice(0, 1000)));
  } catch (e) {}

  saveStoredInventory(updatedItems);
  if (typeof updateInventoryCallback === 'function') {
    updateInventoryCallback(updatedItems);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('moliaan:recipe-deducted', { detail: { productionRecipeId: recipe.id, updatedItems } }));
  }

  const yieldVariance = roundDecimal(actualYield - plannedYield, 2);
  const batchLog = {
    id: `BATCH-${Date.now()}`,
    recipeId: recipe.id,
    recipeName: recipe.dishName,
    plannedYield,
    actualYield,
    yieldUnit: recipe.yieldUnit || 'portion',
    yieldVariance,
    totalCost: roundDecimal(totalBatchCost, 2),
    costPerUnit: roundDecimal(totalBatchCost / (actualYield || 1), 2),
    producedBy,
    notes,
    date: timestamp
  };

  try {
    const existing = JSON.parse(safeGetItem(PRODUCTION_LOGS_KEY, '[]'));
    safeSetItem(PRODUCTION_LOGS_KEY, JSON.stringify([batchLog, ...existing].slice(0, 500)));
  } catch (e) {}

  return { success: true, batchLog };
};

/**
 * Calculates Theoretical vs Actual Inventory Usage and Variance
 */
export const calculateTheoreticalVsActual = ({
  inventoryItems = [],
  stockMovements = [],
  wastageLogs = []
}) => {
  const currentInv = inventoryItems.length > 0 ? inventoryItems : getStoredInventory();
  const movs = stockMovements.length > 0 ? stockMovements : JSON.parse(safeGetItem(STOCK_MOVEMENTS_KEY, '[]'));
  const wastes = wastageLogs.length > 0 ? wastageLogs : JSON.parse(safeGetItem(WASTAGE_LOGS_KEY, '[]'));

  const report = currentInv.map(item => {
    const salesDeductions = movs
      .filter(m => String(m.ingredientId) === String(item.id) && m.referenceType === 'SALE_ORDER' && !m.isReversed)
      .reduce((sum, m) => sum + Number(m.quantityDeducted || 0), 0);

    const wasteQuantity = wastes
      .filter(w => String(w.ingredientId) === String(item.id))
      .reduce((sum, w) => sum + Number(w.quantity || 0), 0);

    const theoreticalTotalUsage = roundDecimal(salesDeductions + wasteQuantity, 3);
    const costPerUnit = Number(item.cost || 0);
    const currentStock = Number(item.currentStock || 0);
    const stockValuation = roundDecimal(currentStock * costPerUnit, 2);

    return {
      id: item.id,
      name: item.name,
      category: item.category,
      unit: item.unit,
      costPerUnit,
      currentStock,
      stockValuation,
      salesConsumption: roundDecimal(salesDeductions, 3),
      wasteConsumption: roundDecimal(wasteQuantity, 3),
      theoreticalUsage: theoreticalTotalUsage,
      varianceValue: roundDecimal(wasteQuantity * costPerUnit, 2),
      status: item.status
    };
  });

  return report;
};

/**
 * Computes Reorder suggestions grouped by preferred vendor for raw materials falling below min stock.
 */
export const getReorderSuggestionsByVendor = (inventoryItems = []) => {
  const currentInv = inventoryItems.length > 0 ? inventoryItems : getStoredInventory();
  const lowItems = currentInv.filter(i => Number(i.currentStock || 0) <= Number(i.minStock || 0));
  const vendorMap = new Map();

  for (const item of lowItems) {
    const vendor = item.supplier || 'General Food Supplier';
    const list = vendorMap.get(vendor) || [];
    const reorderQty = Math.max(1, (Number(item.optimalStock || item.minStock * 2) - Number(item.currentStock || 0)));
    list.push({
      id: item.id,
      name: item.name,
      currentStock: item.currentStock,
      minStock: item.minStock,
      reorderQty: roundDecimal(reorderQty, 2),
      unit: item.unit,
      cost: item.cost,
      estimatedAmount: roundDecimal(reorderQty * Number(item.cost || 0), 2)
    });
    vendorMap.set(vendor, list);
  }

  const grouped = [];
  for (const [vendor, items] of vendorMap.entries()) {
    const totalEst = items.reduce((sum, it) => sum + it.estimatedAmount, 0);
    grouped.push({
      vendor,
      items,
      itemCount: items.length,
      totalEstimatedCost: roundDecimal(totalEst, 2)
    });
  }

  return grouped;
};
