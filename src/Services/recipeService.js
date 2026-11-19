/**
 * Recipe Management Core Service
 * Manages recipes, sub-recipes, scaling, circular dependency detection, and version history.
 */

import { roundDecimal } from './unitConversionService.js';

export const RECIPE_STORAGE_KEY = 'moliaan_recipes';
export const RECIPE_AUDIT_LOG_KEY = 'moliaan_recipe_audit_log';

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
      // Recursively expand sub-recipe
      const subPortions = (Number(ing.quantity) || 1) * scaleRatio;
      const subItems = expandRecipeToRawMaterials(ing.subRecipeId, subPortions, allRecipes, nextVisited);
      rawMaterials.push(...subItems);
    } else {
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

/**
 * Load all active recipes from localStorage (with fallback to seed)
 */
export const getStoredRecipes = (seedRecipes = []) => {
  try {
    if (typeof localStorage === 'undefined') return seedRecipes;
    const raw = localStorage.getItem(RECIPE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Strip any legacy Hindi characters to keep clean casual English
        let hasHindi = false;
        const cleaned = parsed.map(r => {
          let dishName = r.dishName;
          if (/[\u0900-\u097F]/.test(dishName)) {
            dishName = dishName.replace(/\s*\([\u0900-\u097F\s\/\-]+\)/g, '').trim();
            hasHindi = true;
          }
          const ings = (r.ingredients || []).map(ing => {
            if (/[\u0900-\u097F]/.test(ing.name || '')) {
              hasHindi = true;
              return { ...ing, name: ing.name.replace(/\s*\([\u0900-\u097F\s\/\-]+\)/g, '').trim() };
            }
            return ing;
          });
          return { ...r, dishName, ingredients: ings };
        });

        // If stored recipes are v1 (without comprehensive spices), upgrade to v2 with full spice breakdown
        const isOutdated = cleaned.some(r => Number(r.version || 1) < 2 || (r.ingredients && r.ingredients.length < 6));
        if (isOutdated && seedRecipes.length > 0) {
          localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(seedRecipes));
          return seedRecipes;
        }

        // Merge any new seed recipes (e.g. Chicken Masala) if missing from stored list
        const existingIds = new Set(cleaned.map(r => String(r.id)));
        const missingFromSeed = seedRecipes.filter(r => !existingIds.has(String(r.id)));
        if (missingFromSeed.length > 0) {
          const merged = [...cleaned, ...missingFromSeed];
          localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(merged));
          return merged;
        }

        if (hasHindi) {
          localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(cleaned));
        }
        return cleaned;
      }
    }
  } catch (err) {
    console.error('Failed to load recipes from localStorage:', err);
  }
  if (seedRecipes.length > 0) {
    try {
      localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(seedRecipes));
    } catch (e) {}
    return seedRecipes;
  }
  return [];
};

/**
 * Saves recipes to localStorage and logs audit record
 */
export const saveStoredRecipes = (recipes = [], user = 'System Admin', action = 'UPDATE') => {
  try {
    localStorage.setItem(RECIPE_STORAGE_KEY, JSON.stringify(recipes));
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
