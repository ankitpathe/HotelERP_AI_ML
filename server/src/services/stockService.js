/**
 * Atomic Recipe BOM Stock Deduction & Reversal Service
 */

const UNIT_TO_BASE = {
  kg: { group: 'weight', factor: 1000 },
  g: { group: 'weight', factor: 1 },
  gm: { group: 'weight', factor: 1 },
  gram: { group: 'weight', factor: 1 },
  grams: { group: 'weight', factor: 1 },
  l: { group: 'volume', factor: 1000 },
  ltr: { group: 'volume', factor: 1000 },
  litre: { group: 'volume', factor: 1000 },
  litres: { group: 'volume', factor: 1000 },
  ml: { group: 'volume', factor: 1 },
  pcs: { group: 'count', factor: 1 },
  pc: { group: 'count', factor: 1 },
  piece: { group: 'count', factor: 1 },
  pieces: { group: 'count', factor: 1 },
  pack: { group: 'count', factor: 1 },
  box: { group: 'count', factor: 1 },
  bottle: { group: 'count', factor: 1 },
};

export function convertUnit(qty, fromUnit = '', toUnit = '') {
  const numericQty = Number(qty) || 0;
  const f = String(fromUnit || '').trim().toLowerCase();
  const t = String(toUnit || '').trim().toLowerCase();
  if (!f || !t || f === t) return numericQty;

  const fromMeta = UNIT_TO_BASE[f];
  const toMeta = UNIT_TO_BASE[t];
  if (!fromMeta || !toMeta || fromMeta.group !== toMeta.group) {
    return numericQty;
  }
  return (numericQty * fromMeta.factor) / toMeta.factor;
}

function normalizeDishName(value = '') {
  return String(value || '')
    .toLowerCase()
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function findMatchingRecipe(item, recipes) {
  if (item.recipeId) {
    const byId = recipes.find((r) => r.id === item.recipeId);
    if (byId) return byId;
  }
  const code = String(item.code || '').trim();
  if (code) {
    const byCode = recipes.find((r) => String(r.linkedMenuItemCode || '').trim() === code);
    if (byCode) return byCode;
  }
  const norm = normalizeDishName(item.name);
  if (!norm) return null;
  return (
    recipes.find((r) => {
      if (normalizeDishName(r.dishName) === norm) return true;
      try {
        const aliases = JSON.parse(r.aliasesJson || '[]');
        return Array.isArray(aliases) && aliases.some((a) => normalizeDishName(a) === norm);
      } catch {
        return false;
      }
    }) || null
  );
}

/**
 * Deducts inventory ingredients inside an existing Prisma transaction for a KOT / Order.
 */
export async function deductRecipeStockTx(tx, { propertyId, orderItems = [], referenceId, performedBy = 'POS/KOT' }) {
  const recipes = await tx.recipe.findMany({
    where: { propertyId, status: 'active' },
  });
  if (!recipes.length || !orderItems.length) {
    return { deductedItems: [] };
  }

  const inventoryItems = await tx.inventoryItem.findMany({ where: { propertyId } });
  const invBySku = new Map(inventoryItems.map((i) => [String(i.sku).toUpperCase(), i]));
  const invByName = new Map(inventoryItems.map((i) => [String(i.name).toLowerCase().trim(), i]));

  const requiredDeductions = new Map();

  for (const orderItem of orderItems) {
    const recipe = findMatchingRecipe(orderItem, recipes);
    if (!recipe) continue;

    let portionMult = 1;
    try {
      const multipliers = JSON.parse(recipe.portionMultipliersJson || '{}');
      if (orderItem.portion && multipliers[orderItem.portion]) {
        portionMult = Number(multipliers[orderItem.portion]) || 1;
      }
    } catch {}

    const qty = Math.max(1, Number(orderItem.qty) || 1);
    const yieldQty = Math.max(0.01, Number(recipe.yieldQty) || 1);

    let ingredients = [];
    try {
      ingredients = JSON.parse(recipe.ingredientsJson || '[]');
    } catch {}

    for (const ing of ingredients) {
      if (!ing || ing.isSubRecipe) continue;
      const inv =
        (ing.sku && invBySku.get(String(ing.sku).toUpperCase())) ||
        (ing.name && invByName.get(String(ing.name).toLowerCase().trim()));
      if (!inv) continue;

      const rawNeed = ((Number(ing.qty) || 0) * qty * portionMult) / yieldQty;
      const needInInvUnit = convertUnit(rawNeed, ing.unit, inv.unit);
      if (needInInvUnit <= 0) continue;

      const prevNeed = requiredDeductions.get(inv.id)?.qty || 0;
      requiredDeductions.set(inv.id, { inv, qty: prevNeed + needInInvUnit });
    }
  }

  const deductedItems = [];
  for (const { inv, qty } of requiredDeductions.values()) {
    const roundedQty = Math.round(qty * 1000) / 1000;
    const nextStock = Math.max(0, Math.round((inv.currentStock - roundedQty) * 1000) / 1000);

    await tx.inventoryItem.update({
      where: { id: inv.id },
      data: { currentStock: nextStock },
    });

    await tx.stockMovement.create({
      data: {
        propertyId,
        inventoryItemId: inv.id,
        sku: inv.sku,
        itemName: inv.name,
        type: 'KOT_DEDUCTION',
        qty: -roundedQty,
        unit: inv.unit,
        previousStock: inv.currentStock,
        newStock: nextStock,
        referenceId: String(referenceId || ''),
        reason: `Auto-deduction for ${referenceId}`,
        performedBy,
      },
    });

    deductedItems.push({ sku: inv.sku, name: inv.name, deductedQty: roundedQty, unit: inv.unit, newStock: nextStock });
  }

  return { deductedItems };
}

/**
 * Reverses prior KOT_DEDUCTION movements when a KOT ticket is cancelled.
 */
export async function reverseRecipeStockTx(tx, { propertyId, referenceId, performedBy = 'Kitchen Supervisor' }) {
  const movements = await tx.stockMovement.findMany({
    where: {
      propertyId,
      referenceId: String(referenceId),
      type: 'KOT_DEDUCTION',
    },
  });

  const reversedItems = [];
  for (const mv of movements) {
    if (!mv.inventoryItemId) continue;
    const inv = await tx.inventoryItem.findUnique({ where: { id: mv.inventoryItemId } });
    if (!inv) continue;

    const restoreQty = Math.abs(mv.qty);
    const nextStock = Math.round((inv.currentStock + restoreQty) * 1000) / 1000;

    await tx.inventoryItem.update({
      where: { id: inv.id },
      data: { currentStock: nextStock },
    });

    await tx.stockMovement.create({
      data: {
        propertyId,
        inventoryItemId: inv.id,
        sku: inv.sku,
        itemName: inv.name,
        type: 'KOT_REVERSAL',
        qty: restoreQty,
        unit: inv.unit,
        previousStock: inv.currentStock,
        newStock: nextStock,
        referenceId: String(referenceId),
        reason: `Reversed cancelled ${referenceId}`,
        performedBy,
      },
    });

    reversedItems.push({ sku: inv.sku, name: inv.name, restoredQty: restoreQty, newStock: nextStock });
  }

  return { reversedItems };
}
