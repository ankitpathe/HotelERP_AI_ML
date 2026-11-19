/**
 * Unit Conversion Service
 * Handles accurate culinary and inventory unit conversions with 3+ decimal precision.
 */

// Supported base unit categories
export const UNIT_TYPES = {
  WEIGHT: 'WEIGHT',
  VOLUME: 'VOLUME',
  COUNT: 'COUNT'
};

export const UNIT_DEFINITIONS = {
  // Weight units (Base: kg)
  kg: { name: 'Kilogram', type: UNIT_TYPES.WEIGHT, toBase: 1, symbol: 'kg' },
  g: { name: 'Gram', type: UNIT_TYPES.WEIGHT, toBase: 0.001, symbol: 'g' },
  mg: { name: 'Milligram', type: UNIT_TYPES.WEIGHT, toBase: 0.000001, symbol: 'mg' },

  // Volume units (Base: ltr)
  ltr: { name: 'Litre', type: UNIT_TYPES.VOLUME, toBase: 1, symbol: 'Ltr' },
  l: { name: 'Litre', type: UNIT_TYPES.VOLUME, toBase: 1, symbol: 'Ltr' },
  ml: { name: 'Millilitre', type: UNIT_TYPES.VOLUME, toBase: 0.001, symbol: 'ml' },

  // Count / Piece units (Base: piece)
  pc: { name: 'Piece', type: UNIT_TYPES.COUNT, toBase: 1, symbol: 'pc' },
  piece: { name: 'Piece', type: UNIT_TYPES.COUNT, toBase: 1, symbol: 'pc' },
  pcs: { name: 'Pieces', type: UNIT_TYPES.COUNT, toBase: 1, symbol: 'pcs' },
  box: { name: 'Box', type: UNIT_TYPES.COUNT, toBase: 1, symbol: 'box' },
  packet: { name: 'Packet', type: UNIT_TYPES.COUNT, toBase: 1, symbol: 'pkt' },
  bottle: { name: 'Bottle', type: UNIT_TYPES.COUNT, toBase: 1, symbol: 'btl' },
  can: { name: 'Can', type: UNIT_TYPES.COUNT, toBase: 1, symbol: 'can' },
  dozen: { name: 'Dozen', type: UNIT_TYPES.COUNT, toBase: 12, symbol: 'doz' },
  portion: { name: 'Portion', type: UNIT_TYPES.COUNT, toBase: 1, symbol: 'portion' }
};

/**
 * Normalizes unit string to standard key (case-insensitive)
 */
export const normalizeUnit = (unit = '') => {
  const clean = String(unit).trim().toLowerCase();
  if (clean === 'kg' || clean === 'kgs' || clean === 'kilogram' || clean === 'kilograms') return 'kg';
  if (clean === 'g' || clean === 'gm' || clean === 'gms' || clean === 'gram' || clean === 'grams') return 'g';
  if (clean === 'mg' || clean === 'milligram') return 'mg';
  if (clean === 'l' || clean === 'ltr' || clean === 'litre' || clean === 'litres' || clean === 'liter') return 'ltr';
  if (clean === 'ml' || clean === 'millilitre' || clean === 'milliliter') return 'ml';
  if (clean.includes('piece') || clean.includes('nos') || clean === 'no' || clean === 'pc' || clean === 'pcs' || clean === 'unit') return 'pc';
  if (clean.includes('box')) return 'box';
  if (clean.includes('pack') || clean.includes('pkt')) return 'packet';
  if (clean.includes('bottle')) return 'bottle';
  if (clean.includes('can')) return 'can';
  if (clean === 'doz' || clean === 'dozen') return 'dozen';
  if (clean === 'portion' || clean === 'portions') return 'portion';
  return clean;
};

/**
 * Converts quantity from source unit to target unit.
 * Supports custom conversion factors (e.g. 1 can = 400g).
 */
export const convertQuantity = (quantity, fromUnit, toUnit, customFactor = null) => {
  const qty = Number(quantity) || 0;
  const src = normalizeUnit(fromUnit);
  const dst = normalizeUnit(toUnit);

  if (src === dst) return roundDecimal(qty, 4);

  // If custom conversion factor is provided (e.g. 1 purchaseUnit = X baseUnits)
  if (customFactor && Number(customFactor) > 0) {
    return roundDecimal(qty * Number(customFactor), 4);
  }

  const srcDef = UNIT_DEFINITIONS[src];
  const dstDef = UNIT_DEFINITIONS[dst];

  if (!srcDef || !dstDef) {
    return roundDecimal(qty, 4);
  }

  if (srcDef.type !== dstDef.type) {
    return roundDecimal(qty, 4);
  }

  // Convert to base unit then to destination
  const inBase = qty * srcDef.toBase;
  const inTarget = inBase / dstDef.toBase;

  return roundDecimal(inTarget, 4);
};

/**
 * Helper to round to specified decimal places (default 3)
 */
export const roundDecimal = (value, decimals = 3) => {
  const factor = Math.pow(10, decimals);
  return Math.round((Number(value) || 0) * factor) / factor;
};
