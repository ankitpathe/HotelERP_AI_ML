/**
 * Recipe Management Core Service
 * Manages recipes, sub-recipes, scaling, circular dependency detection, and version history.
 * Primary storage key: moliaan_recipe_bom_v1
 */

import { roundDecimal } from './unitConversionService.js';

export const RECIPE_STORAGE_KEY = 'moliaan_recipe_bom_v1';
export const LEGACY_RECIPE_STORAGE_KEY = 'moliaan_recipes';
export const RECIPE_AUDIT_LOG_KEY = 'moliaan_recipe_audit_log';

const LEGACY_ID_REMAP = new Map([
  ['11:amul butter', 101],
  ['12:fresh dairy cream', 102],
  ['13:ginger garlic paste', 103],
  ['14:kashmiri red chilli powder', 104]
]);

const NON_FOOD_ING_PATTERNS = [
  'toiletries',
  'keycard',
  'rfid',
  'bedsheet',
  'bed linen',
  'bath towel',
  'stationeries'
];

const isNonFoodIngredient = (ing) => {
  if (!ing) return true;
  if (ing.isSubRecipe) return false;
  const name = String(ing.name || '').toLowerCase();
  return NON_FOOD_ING_PATTERNS.some(pat => name.includes(pat));
};

const normalizeDishKey = (value = '') =>
  String(value || '')
    .toLowerCase()
    .replace(/[\u0900-\u097F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const stripDishParentheticals = (value = '') =>
  normalizeDishKey(value)
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Matches a POS order item against standardized recipes using normalized name,
 * aliases, stripped parenthetical names, menu code, and safe substring fallback.
 */
export const findMatchingRecipeForPosItem = (item = {}, allRecipes = []) => {
  const active = (allRecipes || []).filter(r => r && r.status !== 'archived');
  if (active.length === 0) return null;

  // Prefer main dish recipes before sub-recipes when matching POS items
  const ordered = [
    ...active.filter(r => !r.isSubRecipe),
    ...active.filter(r => r.isSubRecipe)
  ];

  // 0. Direct recipeId match (e.g. BOM simulator)
  if (item.recipeId) {
    const byId = active.find(r => String(r.id) === String(item.recipeId));
    if (byId) return byId;
  }

  const itemName = normalizeDishKey(item.name);
  const itemNameStripped = stripDishParentheticals(item.name);
  const itemCode = String(item.code || '').trim();
  const itemCodeNorm = itemCode.replace(/^0+/, '');

  // 1. Exact dishName or alias match (case-insensitive / normalized)
  if (itemName) {
    const exactMatch = ordered.find(r => {
      if (normalizeDishKey(r.dishName) === itemName) return true;
      if (Array.isArray(r.aliases) && r.aliases.some(a => normalizeDishKey(a) === itemName)) {
        return true;
      }
      return false;
    });
    if (exactMatch) return exactMatch;
  }

  // 2. Match after stripping parentheticals e.g. "Idli Sambar (2 Pcs)" -> "idli sambar"
  if (itemNameStripped) {
    const strippedMatch = ordered.find(r => {
      if (stripDishParentheticals(r.dishName) === itemNameStripped) return true;
      if (Array.isArray(r.aliases) && r.aliases.some(a => stripDishParentheticals(a) === itemNameStripped)) {
        return true;
      }
      return false;
    });
    if (strippedMatch) return strippedMatch;
  }

  // 3. Partial / contains match on dish names & aliases (prefer longest match)
  if (itemNameStripped.length >= 3) {
    let bestPartial = null;
    let bestScore = 0;
    for (const r of ordered) {
      const candidates = [r.dishName, ...(Array.isArray(r.aliases) ? r.aliases : [])]
        .map(stripDishParentheticals)
        .filter(c => c.length >= 3);
      for (const c of candidates) {
        if (c.includes(itemNameStripped) || itemNameStripped.includes(c)) {
          const score = Math.min(c.length, itemNameStripped.length);
          if (score > bestScore) {
            bestScore = score;
            bestPartial = r;
          }
        }
      }
    }
    if (bestPartial) return bestPartial;
  }

  // 4. Fallback to linkedMenuItemCode match
  if (itemCode) {
    const byCode = ordered.find(r => {
      if (!r.linkedMenuItemCode) return false;
      const rCode = String(r.linkedMenuItemCode).trim();
      const rCodeNorm = rCode.replace(/^0+/, '');
      return rCode === itemCode || (itemCodeNorm && rCodeNorm === itemCodeNorm);
    });
    if (byCode) return byCode;
  }

  return null;
};

/**
 * Checks for circular references when a recipe includes a sub-recipe.
 * Returns true if adding subRecipeId to targetRecipeId would create a cycle.
 */
export const hasCircularDependency = (targetRecipeId, subRecipeId, allRecipes = []) => {
  if (String(targetRecipeId) === String(subRecipeId)) return true;

  const recipeMap = new Map(allRecipes.map(r => [String(r.id), r]));
  const visited = new Set();

  const checkCycle = (currentId) => {
    if (String(currentId) === String(targetRecipeId)) return true;
    if (visited.has(String(currentId))) return false;
    visited.add(String(currentId));

    const recipe = recipeMap.get(String(currentId));
    if (!recipe || !Array.isArray(recipe.ingredients)) return false;

    for (const ing of recipe.ingredients) {
      if (ing.isSubRecipe && ing.subRecipeId) {
        if (checkCycle(ing.subRecipeId)) return true;
      }
    }
    return false;
  };

  return checkCycle(subRecipeId);
};

/**
 * Recursively expands a recipe into a flat list of master raw materials (for auto-deduction).
 * Multiplies by quantity of portion/dishes sold.
 */
export const expandRecipeToRawMaterials = (recipeId, portionCount = 1, allRecipes = [], visited = new Set()) => {
  const recipeMap = new Map(allRecipes.map(r => [String(r.id), r]));
  const recipe = recipeMap.get(String(recipeId));
  if (!recipe) return [];

  if (visited.has(String(recipeId))) {
    console.warn(`[RecipeService] Circular dependency detected at recipe ${recipeId}, skipping to prevent infinite recursion.`);
    return [];
  }
  const nextVisited = new Set(visited).add(String(recipeId));

  const standardYield = Math.max(1, Number(recipe.yield || 1));
  const scaleRatio = portionCount / standardYield;

  const rawMaterials = [];

  for (const ing of recipe.ingredients || []) {
    if (ing.isSubRecipe && ing.subRecipeId) {
      const subPortions = (Number(ing.quantity) || 1) * scaleRatio;
      const subItems = expandRecipeToRawMaterials(ing.subRecipeId, subPortions, allRecipes, nextVisited);
      rawMaterials.push(...subItems);
    } else if (!isNonFoodIngredient(ing)) {
      const baseQty = Number(ing.quantity) || 0;
      const wastage = Number(ing.wastagePercent) || 0;
      const netQty = baseQty * scaleRatio;
      const grossQty = roundDecimal(netQty * (1 + (wastage / 100)), 4);

      rawMaterials.push({
        ingredientId: ing.ingredientId,
        name: ing.name,
        quantity: roundDecimal(netQty, 4),
        grossQuantity: grossQty,
        unit: ing.unit,
        wastagePercent: wastage,
        recipeName: recipe.dishName
      });
    }
  }

  return rawMaterials;
};

/**
 * Scales a recipe's ingredient list dynamically to a target portion size.
 */
export const scaleRecipeIngredients = (ingredients = [], baseYield = 1, targetYield = 1) => {
  const yieldRatio = Number(targetYield) / Math.max(1, Number(baseYield));
  return ingredients.map(ing => ({
    ...ing,
    quantity: roundDecimal((Number(ing.quantity) || 0) * yieldRatio, 3)
  }));
};

const sanitizeRecipeList = (list = [], seedMap = new Map()) => {
  let mutated = false;
  const sanitized = [];

  for (const r of list) {
    if (!r) continue;
    const seedMatch = seedMap.get(String(r.id));

    // Upgrade outdated seed recipes (< v3) or seed recipes referencing legacy IDs 11-14 or non-food items
    const hasOutdatedSeed =
      seedMatch &&
      (Number(r.version || 1) < Number(seedMatch.version || 3) ||
        (r.ingredients || []).some(
          ing =>
            isNonFoodIngredient(ing) ||
            (!ing.isSubRecipe && [11, 12, 13, 14].includes(Number(ing.ingredientId)))
        ));

    if (hasOutdatedSeed) {
      mutated = true;
      sanitized.push(seedMatch);
      continue;
    }

    let dishName = r.dishName || '';
    if (/[\u0900-\u097F]/.test(dishName)) {
      dishName = dishName.replace(/\s*\([\u0900-\u097F\s\/\-]+\)/g, '').trim();
      mutated = true;
    }

    const cleanedIngredients = [];
    for (const ing of r.ingredients || []) {
      if (isNonFoodIngredient(ing)) {
        mutated = true;
        continue;
      }
      let nextIng = { ...ing };
      if (/[\u0900-\u097F]/.test(nextIng.name || '')) {
        nextIng.name = nextIng.name.replace(/\s*\([\u0900-\u097F\s\/\-]+\)/g, '').trim();
        mutated = true;
      }
      if (!nextIng.isSubRecipe) {
        const remapKey = `${Number(nextIng.ingredientId)}:${String(nextIng.name || '').toLowerCase().trim()}`;
        if (LEGACY_ID_REMAP.has(remapKey)) {
          nextIng.ingredientId = LEGACY_ID_REMAP.get(remapKey);
          mutated = true;
        }
      }
      cleanedIngredients.push(nextIng);
    }

    sanitized.push({ ...r, dishName, ingredients: cleanedIngredients });
  }

  return { sanitized, mutated };
};

/**
 * Load all active recipes from localStorage (`moliaan_recipe_bom_v1`),
 * automatically upgrading outdated seed recipes and stripping any non-food items.
 */
export const getStoredRecipes = (seedRecipes = []) => {
  const seedMap = new Map((seedRecipes || []).map(r => [String(r.id), r]));

  try {
    if (typeof localStorage === 'undefined') return seedRecipes;

    const rawBom = localStorage.getItem(RECIPE_STORAGE_KEY);
    const rawLegacy = !rawBom ? localStorage.getItem(LEGACY_RECIPE_STORAGE_KEY) : null;
    const raw = rawBom || rawLegacy;

    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const { sanitized, mutated } = sanitizeRecipeList(parsed, seedMap);

        const existingIds = new Set(sanitized.map(r => String(r.id)));
        const missingFromSeed = (seedRecipes || []).filter(r => !existingIds.has(String(r.id)));
        const merged = missingFromSeed.length > 0 ? [...sanitized, ...missingFromSeed] : sanitized;

        if (!rawBom || mutated || missingFromSeed.length > 0) {
          localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(merged));
          localStorage.setItem(LEGACY_RECIPE_STORAGE_KEY, JSON.stringify(merged));
        }
        return merged;
      }
    }
  } catch (err) {
    console.error('Failed to load recipes from localStorage:', err);
  }

  if (seedRecipes.length > 0) {
    try {
      localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(seedRecipes));
      localStorage.setItem(LEGACY_RECIPE_STORAGE_KEY, JSON.stringify(seedRecipes));
    } catch (e) {}
    return seedRecipes;
  }
  return [];
};

/**
 * Saves recipes to localStorage (`moliaan_recipe_bom_v1`) and logs audit record
 */
export const saveStoredRecipes = (recipes = [], user = 'System Admin', action = 'UPDATE') => {
  try {
    localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(recipes));
    localStorage.setItem(LEGACY_RECIPE_STORAGE_KEY, JSON.stringify(recipes));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
    }
    logRecipeAudit(action, `${action} performed on recipes catalog`, user);
  } catch (err) {
    console.error('Failed to save recipes to localStorage:', err);
  }
};

/**
 * Writes to persistent recipe audit log
 */
export const logRecipeAudit = (action, details, user = 'Chef') => {
  try {
    const existing = JSON.parse(localStorage.getItem(RECIPE_AUDIT_LOG_KEY) || '[]');
    const entry = {
      id: `AUDIT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      action,
      details,
      user,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem(RECIPE_AUDIT_LOG_KEY, JSON.stringify([entry, ...existing].slice(0, 500)));
  } catch (e) {}
};
