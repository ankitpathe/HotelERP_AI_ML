/**
 * Costing Engine Service
 * Implements F&B Costing methods, live margin calculations, and target food cost pricing.
 */

import { convertQuantity, roundDecimal } from './unitConversionService.js';
import { isCulinaryInventoryItem } from '../data/recipeSeed.js';

export const COST_METHODS = {
  WEIGHTED_AVERAGE: 'WEIGHTED_AVERAGE',
  LAST_PRICE: 'LAST_PRICE',
  FIFO: 'FIFO'
};

const findCulinaryInventoryItem = (row, inventoryItems = [], itemMap = null) => {
  const culinary = (inventoryItems || []).filter(isCulinaryInventoryItem);
  const byId = itemMap ? itemMap.get(String(row.ingredientId || row.id)) : culinary.find(i => String(i.id) === String(row.ingredientId || row.id));
  if (byId && isCulinaryInventoryItem(byId)) {
    // Guard against legacy ID shift where id matched a different food item
    if (!row.name || byId.name?.toLowerCase().includes(String(row.name).toLowerCase().split(' ')[0])) {
      return byId;
    }
  }
  const rowName = String(row.name || '').toLowerCase().trim();
  if (rowName) {
    const exact = culinary.find(i => String(i.name || '').toLowerCase().trim() === rowName);
    if (exact) return exact;
    const partial = culinary.find(i => {
      const n = String(i.name || '').toLowerCase().trim();
      return n.includes(rowName) || rowName.includes(n);
    });
    if (partial) return partial;
  }
  return byId && isCulinaryInventoryItem(byId) ? byId : null;
};

/**
 * Validates whether all ingredients have valid positive costs.
 * Returns array of warning/error messages.
 */
export const validateRecipeCostings = (recipeIngredients = [], inventoryItems = []) => {
  const errors = [];
  const culinaryItems = inventoryItems.filter(isCulinaryInventoryItem);
  const itemMap = new Map(culinaryItems.map(i => [String(i.id || i.sku), i]));

  for (const ring of recipeIngredients) {
    if (ring.isSubRecipe) continue;
    const invItem = findCulinaryInventoryItem(ring, culinaryItems, itemMap);
    if (!invItem) {
      errors.push(`Ingredient "${ring.name || ring.ingredientId}" is not found in master stock catalog.`);
      continue;
    }
    const cost = Number(invItem.cost || invItem.lastPurchasePrice || invItem.averageCost || 0);
    if (cost <= 0) {
      errors.push(`Ingredient "${invItem.name}" has zero or missing unit cost (₹${cost}). Please set purchase cost before activating recipe.`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Calculates effective unit cost of an inventory raw material based on selected costing method.
 */
export const getIngredientUnitCost = (inventoryItem, method = COST_METHODS.WEIGHTED_AVERAGE) => {
  if (!inventoryItem) return 0;

  switch (method) {
    case COST_METHODS.LAST_PRICE:
      return Number(inventoryItem.lastPurchasePrice || inventoryItem.cost || 0);
    case COST_METHODS.FIFO:
      if (Array.isArray(inventoryItem.stockBatches) && inventoryItem.stockBatches.length > 0) {
        return Number(inventoryItem.stockBatches[0].cost || inventoryItem.cost || 0);
      }
      return Number(inventoryItem.cost || 0);
    case COST_METHODS.WEIGHTED_AVERAGE:
    default:
      return Number(inventoryItem.averageCost || inventoryItem.cost || 0);
  }
};

/**
 * Computes cost for a single recipe ingredient row including wastage/yield loss.
 */
export const computeIngredientRowCost = (row, inventoryItem, subRecipeCost = 0, method = COST_METHODS.WEIGHTED_AVERAGE) => {
  const qty = Number(row.quantity) || 0;
  const wastage = Number(row.wastagePercent) || 0;
  // If ingredient has 10% trim wastage, we need qty / (1 - 0.10) raw material or effective multiplier (1 + wastage/100)
  const effectiveQty = roundDecimal(qty * (1 + (wastage / 100)), 4);

  let unitCost = 0;
  if (row.isSubRecipe) {
    // Sub-recipe cost per portion/unit passed in
    unitCost = subRecipeCost;
  } else if (inventoryItem) {
    const rawCostPerInvUnit = getIngredientUnitCost(inventoryItem, method);
    const convertedQty = convertQuantity(effectiveQty, row.unit, inventoryItem.unit);
    const totalRowCost = roundDecimal(convertedQty * rawCostPerInvUnit, 2);
    return {
      rawCostPerInvUnit,
      convertedQty,
      effectiveQty,
      totalCost: totalRowCost,
      unitCost: roundDecimal(totalRowCost / (qty || 1), 2)
    };
  }

  const totalCost = roundDecimal(effectiveQty * unitCost, 2);
  return {
    rawCostPerInvUnit: unitCost,
    convertedQty: effectiveQty,
    effectiveQty,
    totalCost,
    unitCost: roundDecimal(unitCost, 2)
  };
};

/**
 * Comprehensive Recipe Costing Breakdown
 * Computes batch cost, portion cost, recommended selling price, food cost %, and gross margin.
 */
export const calculateRecipeCostSummary = ({
  recipe,
  inventoryItems = [],
  allRecipes = [],
  method = COST_METHODS.WEIGHTED_AVERAGE,
  targetFoodCostPercent = 30, // Default 30% F&B food cost
  currentMenuPrice = 0
}) => {
  const culinaryItems = inventoryItems.filter(isCulinaryInventoryItem);
  const itemMap = new Map(culinaryItems.map(i => [String(i.id), i]));
  const recipeMap = new Map(allRecipes.map(r => [String(r.id), r]));

  let totalBatchCost = 0;
  const ingredientBreakdown = [];

  const ingredients = recipe.ingredients || [];
  for (const row of ingredients) {
    let rowCost = 0;
    let invItem = null;

    if (row.isSubRecipe) {
      const subRec = recipeMap.get(String(row.subRecipeId || row.ingredientId));
      let subPortionCost = 0;
      if (subRec) {
        // Compute sub-recipe portion cost (non-circular)
        const subCalc = calculateRecipeCostSummary({
          recipe: subRec,
          inventoryItems,
          allRecipes: allRecipes.filter(r => String(r.id) !== String(recipe.id)),
          method,
          targetFoodCostPercent
        });
        subPortionCost = subCalc.costPerPortion;
      }
      const calc = computeIngredientRowCost(row, null, subPortionCost, method);
      rowCost = calc.totalCost;
      ingredientBreakdown.push({
        ...row,
        name: row.name || subRec?.dishName || 'Sub-Recipe',
        itemCost: subPortionCost,
        totalCost: rowCost
      });
    } else {
      invItem = findCulinaryInventoryItem(row, culinaryItems, itemMap);
      const calc = computeIngredientRowCost(row, invItem, 0, method);
      rowCost = calc.totalCost;
      ingredientBreakdown.push({
        ...row,
        name: row.name || invItem?.name || 'Raw Material',
        itemCost: calc.rawCostPerInvUnit,
        convertedQty: calc.convertedQty,
        totalCost: rowCost
      });
    }

    totalBatchCost += rowCost;
  }

  totalBatchCost = roundDecimal(totalBatchCost, 2);
  const yieldCount = Math.max(1, Number(recipe.yield || recipe.standardPortionSize || 1));
  const costPerPortion = roundDecimal(totalBatchCost / yieldCount, 2);

  // Suggested selling price based on target food cost % (e.g. cost / 0.30)
  const targetFraction = Math.max(0.01, (Number(targetFoodCostPercent) || 30) / 100);
  const suggestedSellingPrice = roundDecimal(costPerPortion / targetFraction, 0);

  // Compare against actual menu selling price
  const sellingPrice = Number(currentMenuPrice || recipe.sellingPrice || 0);
  let actualFoodCostPercent = 0;
  let grossMargin = 0;
  let grossMarginPercent = 0;

  if (sellingPrice > 0) {
    actualFoodCostPercent = roundDecimal((costPerPortion / sellingPrice) * 100, 1);
    grossMargin = roundDecimal(sellingPrice - costPerPortion, 2);
    grossMarginPercent = roundDecimal((grossMargin / sellingPrice) * 100, 1);
  }

  // Margin flag: alert if actual food cost exceeds target
  const isOverCostThreshold = actualFoodCostPercent > targetFoodCostPercent;

  return {
    totalBatchCost,
    yieldCount,
    costPerPortion,
    suggestedSellingPrice,
    sellingPrice,
    actualFoodCostPercent,
    targetFoodCostPercent,
    grossMargin,
    grossMarginPercent,
    isOverCostThreshold,
    ingredientBreakdown
  };
};
