import express from 'express';
import { z } from 'zod';
import prisma from '../config/db.js';
import env from '../config/env.js';
import { requireAuth, requireRoles, USER_ROLES } from '../middleware/auth.js';
import { asyncHandler, validateBody } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { convertUnit } from '../services/stockService.js';
import { parseJson } from '../utils/json.js';

const router = express.Router();
router.use(requireAuth);
router.use(requireRoles(USER_ROLES.MANAGER, USER_ROLES.OWNER));

const trainSchema = z.object({
  n_estimators: z.coerce.number().int().min(20).max(500).optional().default(180),
  regenerate_demo_data: z.boolean().optional().default(false),
  num_days: z.coerce.number().int().min(60).max(730).optional().default(240),
});

async function callMlService(path, { method = 'GET', body } = {}) {
  const url = `${env.mlServiceUrl}${path}`;
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-ML-Service-Key': env.mlServiceApiKey,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
  } catch (err) {
    throw new AppError(
      `ML Service is unreachable (${env.mlServiceUrl}). Start ml-service (uvicorn app.main:app --port 8001).`,
      503
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new AppError(data?.detail || `ML Service error (${response.status})`, response.status);
  }
  return data;
}

function normalizeName(v = '') {
  return String(v || '')
    .toLowerCase()
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function estimateRawMaterials(itemSummary = [], recipes = [], inventoryItems = []) {
  const activeRecipes = recipes.filter((r) => r && r.status !== 'archived');
  const invBySku = new Map(inventoryItems.map((i) => [String(i.sku || '').toUpperCase(), i]));
  const invByName = new Map(inventoryItems.map((i) => [normalizeName(i.name), i]));

  const aggregated = new Map();
  let matchedDishes = 0;

  for (const pred of itemSummary) {
    const code = String(pred.food_item_id || '').trim();
    const normName = normalizeName(pred.food_item_name);

    const recipe = activeRecipes.find((r) => {
      if (code && String(r.linkedMenuItemCode || '').trim() === code) return true;
      if (normalizeName(r.dishName) === normName) return true;
      const aliases = Array.isArray(r.aliases) ? r.aliases : parseJson(r.aliasesJson, []);
      return Array.isArray(aliases) && aliases.some((a) => normalizeName(a) === normName);
    });

    if (!recipe) continue;
    matchedDishes += 1;

    const yieldQty = Math.max(0.01, Number(recipe.yieldQty) || 1);
    const ingredients = Array.isArray(recipe.ingredients)
      ? recipe.ingredients
      : parseJson(recipe.ingredientsJson, []);

    for (const ing of ingredients) {
      if (!ing || ing.isSubRecipe) continue;
      const sku = String(ing.sku || '').toUpperCase();
      const ingName = String(ing.name || '').trim();
      const inv = (sku && invBySku.get(sku)) || (ingName && invByName.get(normalizeName(ingName)));

      const ingQtyPerPortion = Number(ing.qty ?? ing.quantity ?? 0) / yieldQty;
      if (ingQtyPerPortion <= 0) continue;

      const targetUnit = inv?.unit || ing.unit || 'kg';
      const nextDayRaw = convertUnit(ingQtyPerPortion * (pred.next_day_qty || 0), ing.unit, targetUnit);
      const weekRaw = convertUnit(ingQtyPerPortion * (pred.total_7d_qty || 0), ing.unit, targetUnit);

      const key = inv?.id ? `INV:${inv.id}` : `RAW:${sku || normalizeName(ingName)}`;
      const existing = aggregated.get(key) || {
        sku: inv?.sku || sku || '-',
        ingredientName: inv?.name || ingName,
        unit: targetUnit,
        nextDayRequired: 0,
        sevenDayRequired: 0,
        currentStock: inv ? Number(inv.currentStock || 0) : null,
        reorderLevel: inv ? Number(inv.reorderLevel ?? inv.minStock ?? 0) : null,
      };

      existing.nextDayRequired += nextDayRaw;
      existing.sevenDayRequired += weekRaw;
      aggregated.set(key, existing);
    }
  }

  const materials = Array.from(aggregated.values())
    .map((m) => {
      const nextDay = Math.round(m.nextDayRequired * 1000) / 1000;
      const sevenDay = Math.round(m.sevenDayRequired * 1000) / 1000;
      const shortfall7d =
        m.currentStock !== null ? Math.max(0, Math.round((sevenDay - m.currentStock) * 1000) / 1000) : null;
      return {
        ...m,
        nextDayRequired: nextDay,
        sevenDayRequired: sevenDay,
        shortfall7d,
      };
    })
    .sort((a, b) => b.sevenDayRequired - a.sevenDayRequired);

  return { matchedDishes, totalDishes: itemSummary.length, materials };
}

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    const data = await callMlService('/health');
    res.json({ success: true, mlService: data });
  })
);

router.get(
  '/eda',
  asyncHandler(async (_req, res) => {
    const data = await callMlService('/api/v1/eda');
    res.json(data);
  })
);

router.get(
  '/model-info',
  asyncHandler(async (_req, res) => {
    const data = await callMlService('/api/v1/model-info');
    res.json(data);
  })
);

router.post(
  '/train',
  validateBody(trainSchema),
  asyncHandler(async (req, res) => {
    const data = await callMlService('/api/v1/train', {
      method: 'POST',
      body: req.validatedBody,
    });
    res.json(data);
  })
);

router.post(
  '/forecast',
  asyncHandler(async (req, res) => {
    const horizonDays = Math.min(14, Math.max(1, Number(req.body?.horizonDays || req.query?.horizonDays || 7)));
    const mlRes = await callMlService(`/api/v1/forecast?horizon_days=${horizonDays}`);

    const [dbRecipes, dbInventory] = await Promise.all([
      prisma.recipe.findMany({ where: { propertyId: req.propertyId, status: 'active' } }),
      prisma.inventoryItem.findMany({ where: { propertyId: req.propertyId } }),
    ]);

    // Merge optional client-side recipes/inventory fallback if Prisma only has minimal seed
    const clientRecipes = Array.isArray(req.body?.recipes) ? req.body.recipes : [];
    const clientInventory = Array.isArray(req.body?.inventoryItems) ? req.body.inventoryItems : [];
    const recipes = dbRecipes.length >= clientRecipes.length ? dbRecipes : clientRecipes;
    const inventoryItems = dbInventory.length >= clientInventory.length ? dbInventory : clientInventory;

    const rawMaterials = estimateRawMaterials(
      mlRes?.forecast?.item_summary || [],
      recipes,
      inventoryItems
    );

    res.json({
      success: true,
      forecast: mlRes.forecast,
      rawMaterials,
    });
  })
);

export default router;
