/**
 * Stock Transaction & Auto-Deduction Service
 * Implements atomic stock deduction for POS/KOT orders, reversals, wastage logs,
 * production batches, and theoretical vs actual variance analytics.
 */

import { expandRecipeToRawMaterials, getStoredRecipes } from './recipeService.js';
import { convertQuantity, roundDecimal } from './unitConversionService.js';
import { INITIAL_RECIPES, MASTER_SPICE_ITEMS } from '../data/recipeSeed.js';

export const STOCK_MOVEMENTS_KEY = 'moliaan_stock_movements';
export const WASTAGE_LOGS_KEY = 'moliaan_wastage_logs';
export const PRODUCTION_LOGS_KEY = 'moliaan_production_batches';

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
 * Helper to get current inventory items safely from storage
 */
export const getStoredInventory = () => {
  try {
    const saved = safeGetItem('moliaan_inventory_items') || safeGetItem('moliaan_inventory_stock');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let hasHindi = false;
        const cleaned = parsed.map(item => {
          let name = item.name;
          if (/[\u0900-\u097F]/.test(name || '')) {
            name = name.replace(/\s*\([\u0900-\u097F\s\/\-]+\)/g, '').trim();
            hasHindi = true;
          }
          return { ...item, name };
        });

        // Ensure new kitchen spices are merged into existing catalog
        const existingIds = new Set(cleaned.map(i => Number(i.id)));
        const missing = MASTER_SPICE_ITEMS.filter(s => !existingIds.has(Number(s.id)));
        if (missing.length > 0 || hasHindi) {
          const merged = missing.length > 0 ? [...cleaned, ...missing] : cleaned;
          safeSetItem('moliaan_inventory_items', JSON.stringify(merged));
          safeSetItem('moliaan_inventory_stock', JSON.stringify(merged));
          return merged;
        }
        return cleaned;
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
    }
  } catch (e) {
    console.error('Failed to save inventory:', e);
  }
};

/**
 * Deducts raw materials for an order atomically from inventory.
 * If insufficient stock and allowOverride is false, rejects transaction with detailed shortage breakdown.
 */
export const deductStockForOrder = ({
  orderId,
  kotId = null,
  orderItems = [], // [{ code, name, qty, portion: 'Full' | 'Half' }]
  allRecipes = [],
  inventoryItems = [],
  updateInventoryCallback, // function(newItems)
  user = 'Kitchen System',
  allowOverride = true,
  overrideReason = ''
}) => {
  const activeRecipes = allRecipes.length > 0 ? allRecipes : getStoredRecipes(INITIAL_RECIPES);
  const currentInv = inventoryItems.length > 0 ? inventoryItems : getStoredInventory();

  // 1. Expand all ordered items into total raw material requirements
  const requiredStockMap = new Map(); // itemId -> { name, grossQuantity, unit }

  for (const item of orderItems) {
    // Portion modifier: Half portion uses 0.55x ingredients, Full uses 1.0x
    const portionMultiplier = String(item.portion || '').toLowerCase() === 'half' ? 0.55 : 1.0;
    const effectiveDishes = (Number(item.qty) || 1) * portionMultiplier;

    // Find linked recipe by dish code or dish name (with robust alias & code normalization)
    const itemCodeNorm = String(item.code || '').replace(/^0+/, '');
    const itemNameLower = (item.name || '').toLowerCase().trim();

    const recipe = activeRecipes.find(r => {
      const rCodeNorm = String(r.linkedMenuItemCode || '').replace(/^0+/, '');
      const rNameLower = (r.dishName || '').toLowerCase().trim();

      if (r.linkedMenuItemCode && String(r.linkedMenuItemCode) === String(item.code)) return true;
      if (itemCodeNorm && rCodeNorm && itemCodeNorm === rCodeNorm) return true;
      if (rNameLower === itemNameLower) return true;
      if (Array.isArray(r.aliases) && r.aliases.some(a => a.toLowerCase().trim() === itemNameLower || a === String(item.code))) return true;
      if (itemNameLower.length >= 4 && (rNameLower.includes(itemNameLower) || itemNameLower.includes(rNameLower))) return true;
      if (r.id && String(r.id) === String(item.recipeId)) return true;
      return false;
    });

    if (!recipe) {
      // Dish doesn't have an active recipe yet
      continue;
    }

    const rawMaterials = expandRecipeToRawMaterials(recipe.id, effectiveDishes, activeRecipes);
    for (const rm of rawMaterials) {
      const existing = requiredStockMap.get(String(rm.ingredientId)) || {
        ingredientId: rm.ingredientId,
        name: rm.name,
        grossQuantity: 0,
        unit: rm.unit
      };
      existing.grossQuantity += rm.grossQuantity;
      requiredStockMap.set(String(rm.ingredientId), existing);
    }
  }

  // If no recipe raw materials required, return success directly
  if (requiredStockMap.size === 0) {
    return { success: true, deductedItems: [], shortages: [] };
  }

  // 2. Validate current stock vs required quantities
  const shortages = [];
  const itemMap = new Map(currentInv.map(i => [String(i.id), { ...i }]));

  for (const [ingId, req] of requiredStockMap.entries()) {
    const inv = itemMap.get(String(ingId));
    if (!inv) {
      shortages.push({
        ingredientId: ingId,
        name: req.name,
        required: req.grossQuantity,
        unit: req.unit,
        current: 0,
        missing: req.grossQuantity
      });
      continue;
    }

    // Convert required qty into inventory stock unit
    const convertedReq = convertQuantity(req.grossQuantity, req.unit, inv.unit);
    const available = Number(inv.currentStock) || 0;

    if (convertedReq > available) {
      shortages.push({
        ingredientId: ingId,
        name: inv.name,
        required: convertedReq,
        unit: inv.unit,
        current: available,
        missing: roundDecimal(convertedReq - available, 3)
      });
    }
  }

  // If there are shortages and manager override is not granted, block transaction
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

  for (const [ingId, req] of requiredStockMap.entries()) {
    const itemIndex = updatedItems.findIndex(i => String(i.id) === String(ingId));
    if (itemIndex >= 0) {
      const current = updatedItems[itemIndex];
      const convertedReq = convertQuantity(req.grossQuantity, req.unit, current.unit);
      const prevStock = Number(current.currentStock) || 0;
      const nextStock = roundDecimal(Math.max(0, prevStock - convertedReq), 3);

      updatedItems[itemIndex] = {
        ...current,
        currentStock: nextStock,
        status: nextStock <= 0 ? 'Out of Stock' : (nextStock <= Number(current.minStock || 0) ? 'Low Stock' : 'In Stock')
      };

      const movement = {
        id: `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        referenceType: 'SALE_ORDER',
        referenceId: orderId || kotId || 'POS-ORDER',
        ingredientId: current.id,
        name: current.name,
        quantityDeducted: convertedReq,
        previousStock: prevStock,
        newStock: nextStock,
        unit: current.unit,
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

  // Commit updated inventory
  saveStoredInventory(updatedItems);
  if (typeof updateInventoryCallback === 'function') {
    updateInventoryCallback(updatedItems);
  }

  // Save stock movements to audit history
  try {
    const existingMovs = JSON.parse(safeGetItem(STOCK_MOVEMENTS_KEY, '[]'));
    safeSetItem(STOCK_MOVEMENTS_KEY, JSON.stringify([...movements, ...existingMovs].slice(0, 1000)));
  } catch (e) {}

  return {
    success: true,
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
  const currentInv = inventoryItems.length > 0 ? inventoryItems : getStoredInventory();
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

      // Add reversal record to individual ledger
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

  saveStoredInventory(updatedItems);
  if (typeof updateInventoryCallback === 'function') {
    updateInventoryCallback(updatedItems);
  }

  try {
    safeSetItem(STOCK_MOVEMENTS_KEY, JSON.stringify([...reversalMovements, ...existingMovs].slice(0, 1000)));
  } catch (e) {}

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

  return { success: true, wastageRecord };
};

/**
 * Records a Production / Prep Batch (e.g. Makhani Gravy Base, 10 portions)
 * Compares standard ingredients consumed vs actual ingredients, calculates variance.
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

  // Expand standard consumption
  const requiredStock = expandRecipeToRawMaterials(recipe.id, actualYield, activeRecipes);

  // Deduct ingredients used in production batch
  const updatedItems = [...currentInv];
  const movements = [];
  const timestamp = new Date().toISOString();
  let totalBatchCost = 0;

  for (const req of requiredStock) {
    const idx = updatedItems.findIndex(i => String(i.id) === String(req.ingredientId));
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

  saveStoredInventory(updatedItems);
  if (typeof updateInventoryCallback === 'function') {
    updateInventoryCallback(updatedItems);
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
    // Theoretical consumption from sales orders
    const salesDeductions = movs
      .filter(m => String(m.ingredientId) === String(item.id) && m.referenceType === 'SALE_ORDER' && !m.isReversed)
      .reduce((sum, m) => sum + Number(m.quantityDeducted || 0), 0);

    // Wastage logged
    const wasteQuantity = wastes
      .filter(w => String(w.ingredientId) === String(item.id))
      .reduce((sum, w) => sum + Number(w.quantity || 0), 0);

    const theoreticalTotalUsage = roundDecimal(salesDeductions + wasteQuantity, 3);
    const costPerUnit = Number(item.cost || 0);

    // Current stock & valuation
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
