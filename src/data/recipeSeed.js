/**
 * Master Seed Data for Recipe Management & Kitchen Costing
 * Comprehensive Restaurant BOM with genuine kitchen raw materials, spices, dairy, and oils.
 * IDs 11-14 are reserved in StockInventoryModule for Housekeeping / Front Desk / Coffee Pods;
 * all expanded culinary items start at ID 101+ to prevent any ID collisions.
 */

const NON_CULINARY_KEYWORDS = [
  'bed linen',
  'bath towels',
  'toiletries',
  'chemicals',
  'paper & disposables',
  'amenities',
  'key cards',
  'keycard',
  'vouchers',
  'stationeries',
  'stationery',
  'electrical',
  'plumbing',
  'hvac',
  'hardware',
  'electronics',
  'linen',
  'housekeeping',
  'bedsheet',
  'rfid'
];

export const isCulinaryInventoryItem = (item) => {
  if (!item) return false;
  const dept = String(item.department || '').toLowerCase().trim();
  const cat = String(item.category || '').toLowerCase().trim();
  const name = String(item.name || '').toLowerCase().trim();

  if (dept.includes('housekeeping') || dept.includes('front') || dept.includes('maintenance')) {
    return false;
  }
  if (NON_CULINARY_KEYWORDS.some(kw => cat.includes(kw) || name.includes(kw))) {
    return false;
  }
  return true;
};

// Master kitchen pantry & spice items (100% genuine culinary items, zero housekeeping/stationery)
export const MASTER_SPICE_ITEMS = [
  { id: 1, sku: 'VEG001', name: 'Fresh Tomato', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 24, currentStock: 18.5, minStock: 10.0, optimalStock: 50.0, status: 'In Stock', supplier: 'Fresh Mart Supply Co.' },
  { id: 2, sku: 'VEG002', name: 'Fresh Onion', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 28, currentStock: 15.0, minStock: 10.0, optimalStock: 40.0, status: 'In Stock', supplier: 'Kisan Mandi Hub' },
  { id: 3, sku: 'DAI001', name: 'Fresh Paneer', department: 'Kitchen / F&B', category: 'Dairy', unit: 'Kg', cost: 320, currentStock: 6.5, minStock: 5.0, optimalStock: 20.0, status: 'In Stock', supplier: 'Amul Dairy Depot' },
  { id: 4, sku: 'OIL001', name: 'Refined Cooking Oil', department: 'Kitchen / F&B', category: 'Oil & Ghee', unit: 'Ltr', cost: 145, currentStock: 22.0, minStock: 10.0, optimalStock: 60.0, status: 'In Stock', supplier: 'Fortune Distributors' },
  { id: 5, sku: 'GRN001', name: 'Basmati Rice', department: 'Kitchen / F&B', category: 'Grains', unit: 'Kg', cost: 85, currentStock: 45.0, minStock: 20.0, optimalStock: 100.0, status: 'In Stock', supplier: 'Royal Grain Mills' },
  { id: 6, sku: 'SPI001', name: 'Cumin Seeds (Jeera)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 420, currentStock: 3.5, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'MDH Spices Agency' },
  { id: 7, sku: 'NON001', name: 'Fresh Chicken', department: 'Kitchen / F&B', category: 'Non-Veg', unit: 'Kg', cost: 210, currentStock: 8.0, minStock: 5.0, optimalStock: 25.0, status: 'In Stock', supplier: 'Premium Poultry Farm' },
  { id: 8, sku: 'SPI002', name: 'Kadai Masala Powder', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 380, currentStock: 5.0, minStock: 3.0, optimalStock: 20.0, status: 'In Stock', supplier: 'MDH Spices Agency' },
  { id: 9, sku: 'DAI002', name: 'Full Cream Milk', department: 'Kitchen / F&B', category: 'Dairy', unit: 'Ltr', cost: 60, currentStock: 20.0, minStock: 10.0, optimalStock: 50.0, status: 'In Stock', supplier: 'Mother Dairy Local' },
  { id: 10, sku: 'BAK001', name: 'Bread Loaf', department: 'Kitchen / F&B', category: 'Bakery', unit: 'Pieces / Nos', cost: 45, currentStock: 12.0, minStock: 10.0, optimalStock: 40.0, status: 'In Stock', supplier: 'Golden Crust Bakery' },

  // Spices & Pantry Items (IDs 15-31 preserved; displaced 11-14 moved to 101-104)
  { id: 15, sku: 'SPI005', name: 'Turmeric Powder (Haldi)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 260, currentStock: 5.0, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'Everest Spices Depot' },
  { id: 16, sku: 'SPI006', name: 'Coriander Powder (Dhaniya)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 280, currentStock: 4.8, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'Everest Spices Depot' },
  { id: 17, sku: 'SPI007', name: 'Shahi Garam Masala', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 680, currentStock: 3.5, minStock: 1.5, optimalStock: 10.0, status: 'In Stock', supplier: 'Catch Spices Agency' },
  { id: 18, sku: 'SPI008', name: 'Kasuri Methi', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 450, currentStock: 2.0, minStock: 0.8, optimalStock: 6.0, status: 'In Stock', supplier: 'MDH Spices Agency' },
  { id: 19, sku: 'GRO001', name: 'Iodized Table Salt', department: 'Kitchen / F&B', category: 'Grocery', unit: 'Kg', cost: 24, currentStock: 25.0, minStock: 10.0, optimalStock: 60.0, status: 'In Stock', supplier: 'Tata Consumer Depot' },
  { id: 20, sku: 'SPI009', name: 'Green Cardamom (Elaichi)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 2800, currentStock: 1.2, minStock: 0.5, optimalStock: 4.0, status: 'In Stock', supplier: 'Kerala Spices Hub' },
  { id: 21, sku: 'SPI010', name: 'Whole Cloves (Laung)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 1100, currentStock: 1.5, minStock: 0.5, optimalStock: 5.0, status: 'In Stock', supplier: 'Kerala Spices Hub' },
  { id: 22, sku: 'SPI011', name: 'Cinnamon Sticks (Dalchini)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 750, currentStock: 1.8, minStock: 0.5, optimalStock: 5.0, status: 'In Stock', supplier: 'Kerala Spices Hub' },
  { id: 23, sku: 'SPI012', name: 'Bay Leaf (Tej Patta)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 320, currentStock: 2.5, minStock: 1.0, optimalStock: 8.0, status: 'In Stock', supplier: 'MDH Spices Agency' },
  { id: 24, sku: 'GRN002', name: 'Toor Dal (Yellow Lentils)', department: 'Kitchen / F&B', category: 'Grains & Pulses', unit: 'Kg', cost: 165, currentStock: 28.0, minStock: 12.0, optimalStock: 60.0, status: 'In Stock', supplier: 'Royal Grain Mills' },
  { id: 25, sku: 'SPI013', name: 'Asafoetida Powder (Hing)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 3200, currentStock: 0.8, minStock: 0.3, optimalStock: 2.0, status: 'In Stock', supplier: 'Laljee Godhoo Spices' },
  { id: 26, sku: 'SPI014', name: 'Mustard Seeds (Rai)', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 140, currentStock: 3.5, minStock: 1.0, optimalStock: 10.0, status: 'In Stock', supplier: 'MDH Spices Agency' },
  { id: 27, sku: 'GRN003', name: 'Flattened Rice (Poha)', department: 'Kitchen / F&B', category: 'Grains & Pulses', unit: 'Kg', cost: 48, currentStock: 25.0, minStock: 10.0, optimalStock: 50.0, status: 'In Stock', supplier: 'Royal Grain Mills' },
  { id: 28, sku: 'GRN004', name: 'Peanuts (Moongphali)', department: 'Kitchen / F&B', category: 'Grains & Pulses', unit: 'Kg', cost: 140, currentStock: 8.0, minStock: 3.0, optimalStock: 20.0, status: 'In Stock', supplier: 'Royal Grain Mills' },
  { id: 29, sku: 'VEG003', name: 'Fresh Green Chilli', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 60, currentStock: 4.0, minStock: 1.5, optimalStock: 10.0, status: 'In Stock', supplier: 'Fresh Mart Supply Co.' },
  { id: 30, sku: 'VEG004', name: 'Fresh Coriander Leaves', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 50, currentStock: 3.0, minStock: 1.0, optimalStock: 8.0, status: 'In Stock', supplier: 'Fresh Mart Supply Co.' },
  { id: 31, sku: 'SNK001', name: 'Ratlami Sev (Nylon Sev)', department: 'Kitchen / F&B', category: 'Snacks & Toppings', unit: 'Kg', cost: 180, currentStock: 6.0, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'Indore Namkeen Depot' },

  // Displaced IDs 11-14 moved safely to 101-104 + Full Continental / Chinese / Breakfast / Beverage Kitchen Pantry
  { id: 101, sku: 'DAI003', name: 'Amul Butter', department: 'Kitchen / F&B', category: 'Dairy', unit: 'Kg', cost: 520, currentStock: 8.5, minStock: 3.0, optimalStock: 25.0, status: 'In Stock', supplier: 'Amul Dairy Depot' },
  { id: 102, sku: 'DAI004', name: 'Fresh Dairy Cream', department: 'Kitchen / F&B', category: 'Dairy', unit: 'Kg', cost: 240, currentStock: 5.0, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'Amul Dairy Depot' },
  { id: 103, sku: 'SPI003', name: 'Ginger Garlic Paste', department: 'Kitchen / F&B', category: 'Spices & Pastes', unit: 'Kg', cost: 160, currentStock: 6.0, minStock: 2.5, optimalStock: 20.0, status: 'In Stock', supplier: 'Dabur Food Mart' },
  { id: 104, sku: 'SPI004', name: 'Kashmiri Red Chilli Powder', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 480, currentStock: 4.2, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'MDH Spices Agency' },
  { id: 105, sku: 'GRN005', name: 'Penne / Fusilli Pasta', department: 'Kitchen / F&B', category: 'Grains', unit: 'Kg', cost: 130, currentStock: 14.0, minStock: 5.0, optimalStock: 30.0, status: 'In Stock', supplier: 'Metro Cash & Carry' },
  { id: 106, sku: 'OIL002', name: 'Extra Virgin Olive Oil', department: 'Kitchen / F&B', category: 'Oil & Ghee', unit: 'Ltr', cost: 680, currentStock: 6.0, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'Metro Cash & Carry' },
  { id: 107, sku: 'SAU001', name: 'Tomato Puree / Sauce Base', department: 'Kitchen / F&B', category: 'Sauces & Condiments', unit: 'Kg', cost: 95, currentStock: 10.0, minStock: 4.0, optimalStock: 25.0, status: 'In Stock', supplier: 'Kissan Food Service' },
  { id: 108, sku: 'SPI015', name: 'Garlic & Herbs Seasoning', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 420, currentStock: 3.0, minStock: 1.0, optimalStock: 8.0, status: 'In Stock', supplier: 'Keya Culinary Foods' },
  { id: 109, sku: 'SPI016', name: 'Oregano & Chilli Flakes', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 540, currentStock: 2.5, minStock: 1.0, optimalStock: 6.0, status: 'In Stock', supplier: 'Keya Culinary Foods' },
  { id: 110, sku: 'DAI005', name: 'Processed / Mozzarella Cheese', department: 'Kitchen / F&B', category: 'Dairy', unit: 'Kg', cost: 460, currentStock: 7.0, minStock: 3.0, optimalStock: 18.0, status: 'In Stock', supplier: 'Amul Dairy Depot' },
  { id: 111, sku: 'VEG005', name: 'Bell Peppers / Capsicum', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 75, currentStock: 8.0, minStock: 3.0, optimalStock: 20.0, status: 'In Stock', supplier: 'Fresh Mart Supply Co.' },
  { id: 112, sku: 'VEG006', name: 'Fresh Potato', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 30, currentStock: 35.0, minStock: 15.0, optimalStock: 80.0, status: 'In Stock', supplier: 'Kisan Mandi Hub' },
  { id: 113, sku: 'GRN006', name: 'Whole Wheat Flour (Atta)', department: 'Kitchen / F&B', category: 'Grains', unit: 'Kg', cost: 42, currentStock: 40.0, minStock: 15.0, optimalStock: 100.0, status: 'In Stock', supplier: 'Royal Grain Mills' },
  { id: 114, sku: 'GRN007', name: 'Refined Flour (Maida)', department: 'Kitchen / F&B', category: 'Grains', unit: 'Kg', cost: 40, currentStock: 30.0, minStock: 10.0, optimalStock: 75.0, status: 'In Stock', supplier: 'Royal Grain Mills' },
  { id: 115, sku: 'GRN008', name: 'Urad Dal (Black Lentils)', department: 'Kitchen / F&B', category: 'Grains & Pulses', unit: 'Kg', cost: 155, currentStock: 18.0, minStock: 6.0, optimalStock: 40.0, status: 'In Stock', supplier: 'Royal Grain Mills' },
  { id: 116, sku: 'GRN009', name: 'Dosa / Idli Rice Batter', department: 'Kitchen / F&B', category: 'Grains & Pulses', unit: 'Kg', cost: 70, currentStock: 15.0, minStock: 6.0, optimalStock: 35.0, status: 'In Stock', supplier: 'Fresh Kitchen Prep' },
  { id: 117, sku: 'BEV002', name: 'Assam CTC Tea Leaves', department: 'Kitchen / F&B', category: 'Beverages & Syrups', unit: 'Kg', cost: 420, currentStock: 4.5, minStock: 1.5, optimalStock: 12.0, status: 'In Stock', supplier: 'Tata Consumer Depot' },
  { id: 118, sku: 'BEV003', name: 'Filter Coffee Powder', department: 'Kitchen / F&B', category: 'Beverages & Syrups', unit: 'Kg', cost: 580, currentStock: 3.5, minStock: 1.0, optimalStock: 10.0, status: 'In Stock', supplier: 'Blue Tokai Roasters' },
  { id: 119, sku: 'GRO002', name: 'Refined Sugar', department: 'Kitchen / F&B', category: 'Grocery', unit: 'Kg', cost: 46, currentStock: 25.0, minStock: 10.0, optimalStock: 60.0, status: 'In Stock', supplier: 'General Wholesale Store' },
  { id: 120, sku: 'DAI006', name: 'Fresh Curd / Yogurt', department: 'Kitchen / F&B', category: 'Dairy', unit: 'Kg', cost: 80, currentStock: 10.0, minStock: 4.0, optimalStock: 25.0, status: 'In Stock', supplier: 'Mother Dairy Local' },
  { id: 121, sku: 'SAU002', name: 'Dark Soy Sauce', department: 'Kitchen / F&B', category: 'Sauces & Condiments', unit: 'Ltr', cost: 140, currentStock: 5.0, minStock: 2.0, optimalStock: 12.0, status: 'In Stock', supplier: 'Chings Food Service' },
  { id: 122, sku: 'SAU003', name: 'Red Chilli & Schezwan Sauce', department: 'Kitchen / F&B', category: 'Sauces & Condiments', unit: 'Kg', cost: 160, currentStock: 4.5, minStock: 2.0, optimalStock: 12.0, status: 'In Stock', supplier: 'Chings Food Service' },
  { id: 123, sku: 'VEG007', name: 'Mixed Vegetables (Cabbage/Carrot/Beans)', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 55, currentStock: 14.0, minStock: 5.0, optimalStock: 35.0, status: 'In Stock', supplier: 'Fresh Mart Supply Co.' },
  { id: 124, sku: 'BAK002', name: 'Burger Buns', department: 'Kitchen / F&B', category: 'Bakery', unit: 'Pieces / Nos', cost: 12, currentStock: 60.0, minStock: 20.0, optimalStock: 120.0, status: 'In Stock', supplier: 'Golden Crust Bakery' },
  { id: 125, sku: 'GRN010', name: 'Hakka Noodles (Dry)', department: 'Kitchen / F&B', category: 'Grains', unit: 'Kg', cost: 110, currentStock: 12.0, minStock: 4.0, optimalStock: 30.0, status: 'In Stock', supplier: 'Chings Food Service' },
  { id: 126, sku: 'DAI007', name: 'Khoya / Mawa & Milk Solids', department: 'Kitchen / F&B', category: 'Dairy', unit: 'Kg', cost: 340, currentStock: 6.0, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'Amul Dairy Depot' },
  { id: 127, sku: 'OIL003', name: 'Pure Desi Ghee', department: 'Kitchen / F&B', category: 'Oil & Ghee', unit: 'Ltr', cost: 620, currentStock: 8.0, minStock: 3.0, optimalStock: 20.0, status: 'In Stock', supplier: 'Amul Dairy Depot' },
  { id: 128, sku: 'SPI017', name: 'Black Pepper Powder', department: 'Kitchen / F&B', category: 'Spices', unit: 'Kg', cost: 720, currentStock: 2.5, minStock: 1.0, optimalStock: 8.0, status: 'In Stock', supplier: 'Everest Spices Depot' },
  { id: 129, sku: 'VEG008', name: 'Fresh Ginger', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 120, currentStock: 5.0, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'Fresh Mart Supply Co.' },
  { id: 130, sku: 'VEG009', name: 'Fresh Garlic', department: 'Kitchen / F&B', category: 'Vegetables', unit: 'Kg', cost: 140, currentStock: 5.0, minStock: 2.0, optimalStock: 15.0, status: 'In Stock', supplier: 'Fresh Mart Supply Co.' }
];

export const INITIAL_RECIPES = [
  // 1. SUB-RECIPE: Makhani Gravy Base (5 portions)
  {
    id: 'REC-SUB-001',
    dishName: 'Makhani Gravy Base',
    category: 'Sub-Recipe',
    isSubRecipe: true,
    version: 3,
    status: 'active',
    standardPortionSize: '5 Portions (1.2 kg)',
    yield: 5,
    yieldUnit: 'portion',
    preparationNotes: 'Slow simmer fresh tomatoes, onions, ginger-garlic paste and whole aromatic spices (cardamom, cinnamon, cloves, bay leaf), blend smooth and finish with butter and Kashmiri mirch.',
    targetFoodCostPercent: 28,
    sellingPrice: 0,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { ingredientId: 1, name: 'Fresh Tomato', quantity: 1.0, unit: 'kg', wastagePercent: 4.0, isSubRecipe: false },
      { ingredientId: 2, name: 'Fresh Onion', quantity: 0.4, unit: 'kg', wastagePercent: 6.0, isSubRecipe: false },
      { ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.050, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 101, name: 'Amul Butter', quantity: 0.060, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.040, unit: 'ltr', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.020, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.006, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 16, name: 'Coriander Powder (Dhaniya)', quantity: 0.015, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.010, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 20, name: 'Green Cardamom (Elaichi)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 21, name: 'Whole Cloves (Laung)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 22, name: 'Cinnamon Sticks (Dalchini)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 23, name: 'Bay Leaf (Tej Patta)', quantity: 0.004, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.020, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false }
    ]
  },

  // 2. Pasta (Menu Code: 204)
  {
    id: 'REC-204',
    dishName: 'Pasta',
    linkedMenuItemCode: '204',
    aliases: ['Pasta', 'White Sauce Pasta', 'Red Sauce Pasta', 'Penne Pasta', 'Pasta Alfredo', 'Arrabbiata Pasta'],
    category: 'Chinese',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Bowl / 320g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Al dente penne pasta tossed in extra virgin olive oil, butter, garlic & herbs, sautéed onion and bell peppers, tomato sauce base, fresh dairy cream, mozzarella cheese, oregano & chilli flakes.',
    targetFoodCostPercent: 32,
    sellingPrice: 180,
    createdBy: 'Continental Sous Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 105, name: 'Penne / Fusilli Pasta', quantity: 0.120, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 106, name: 'Extra Virgin Olive Oil', quantity: 0.010, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.012, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 102, name: 'Fresh Dairy Cream', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 107, name: 'Tomato Puree / Sauce Base', quantity: 0.060, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 110, name: 'Processed / Mozzarella Cheese', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.030, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 111, name: 'Bell Peppers / Capsicum', quantity: 0.030, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 108, name: 'Garlic & Herbs Seasoning', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 109, name: 'Oregano & Chilli Flakes', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 128, name: 'Black Pepper Powder', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 3. Masala Dosa (Menu Code: 001)
  {
    id: 'REC-001',
    dishName: 'Masala Dosa',
    linkedMenuItemCode: '001',
    aliases: ['Masala Dosa', 'Masala Dosa Crispy'],
    category: 'Breakfast',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Crisp Dosa + Sambar',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Spread fermented dosa batter thin on hot tawa with butter, stuff with tempered spiced potato bhaji, serve with sambar.',
    targetFoodCostPercent: 28,
    sellingPrice: 120,
    createdBy: 'South Indian Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 116, name: 'Dosa / Idli Rice Batter', quantity: 0.180, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 112, name: 'Fresh Potato', quantity: 0.120, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.040, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.012, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 24, name: 'Toor Dal (Yellow Lentils)', quantity: 0.030, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 26, name: 'Mustard Seeds (Rai)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 29, name: 'Fresh Green Chilli', quantity: 0.005, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 4. Idli Sambar (Menu Code: 002)
  {
    id: 'REC-002',
    dishName: 'Idli Sambar',
    linkedMenuItemCode: '002',
    aliases: ['Idli Sambar', 'Idli Sambar (2 Pcs)', 'Idli Sambar Steamed'],
    category: 'Breakfast',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '2 Steamed Idlis + Sambar',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Steam fluffy rice-lentil idlis and serve with tempered yellow toor dal vegetable sambar.',
    targetFoodCostPercent: 28,
    sellingPrice: 90,
    createdBy: 'South Indian Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 116, name: 'Dosa / Idli Rice Batter', quantity: 0.160, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 24, name: 'Toor Dal (Yellow Lentils)', quantity: 0.040, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.030, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.025, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.010, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 26, name: 'Mustard Seeds (Rai)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 25, name: 'Asafoetida Powder (Hing)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 5. Indori Poha (Menu Code: 003)
  {
    id: 'REC-003',
    dishName: 'Indori Poha',
    linkedMenuItemCode: '003',
    aliases: ['Poha', 'Indori Poha', 'POHA003', 'POHA'],
    category: 'Breakfast',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Plate / 220g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Rinse flattened rice gently. Temper mustard seeds, cumin, peanuts, green chillies and onions with turmeric and salt, toss on steam and garnish with coriander and Ratlami sev.',
    targetFoodCostPercent: 25,
    sellingPrice: 70,
    createdBy: 'Breakfast Sous Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 27, name: 'Flattened Rice (Poha)', quantity: 0.120, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 26, name: 'Mustard Seeds (Rai)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.040, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 28, name: 'Peanuts (Moongphali)', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 29, name: 'Fresh Green Chilli', quantity: 0.005, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 30, name: 'Fresh Coriander Leaves', quantity: 0.005, unit: 'kg', wastagePercent: 10.0 },
      { isSubRecipe: false, ingredientId: 31, name: 'Ratlami Sev (Nylon Sev)', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 6. Aloo Paratha (Menu Code: 004)
  {
    id: 'REC-004',
    dishName: 'Aloo Paratha',
    linkedMenuItemCode: '004',
    aliases: ['Aloo Paratha', 'Aloo Pyaz Paratha'],
    category: 'Breakfast',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Stuffed Paratha + Curd',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Whole wheat dough stuffed with spiced mashed potato, onion, green chilli, coriander and roasted on tawa with Amul butter; served with fresh curd.',
    targetFoodCostPercent: 30,
    sellingPrice: 90,
    createdBy: 'Tandoor Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 113, name: 'Whole Wheat Flour (Atta)', quantity: 0.130, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 112, name: 'Fresh Potato', quantity: 0.120, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.030, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 120, name: 'Fresh Curd / Yogurt', quantity: 0.060, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 29, name: 'Fresh Green Chilli', quantity: 0.005, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 30, name: 'Fresh Coriander Leaves', quantity: 0.008, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 7. Tea (Menu Code: 005)
  {
    id: 'REC-005',
    dishName: 'Tea',
    linkedMenuItemCode: '005',
    aliases: ['Tea', 'Masala Cutting Chai', 'Masala Chai', 'Chai'],
    category: 'Beverages',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Cup / 150ml',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Simmer Assam CTC tea leaves with crushed fresh ginger and green cardamom, finish with full cream milk and sugar.',
    targetFoodCostPercent: 35,
    sellingPrice: 20,
    createdBy: 'Pantry Steward',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 9, name: 'Full Cream Milk', quantity: 0.070, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 117, name: 'Assam CTC Tea Leaves', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 119, name: 'Refined Sugar', quantity: 0.010, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 129, name: 'Fresh Ginger', quantity: 0.004, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 20, name: 'Green Cardamom (Elaichi)', quantity: 0.0005, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 8. Coffee (Menu Code: 006)
  {
    id: 'REC-006',
    dishName: 'Coffee',
    linkedMenuItemCode: '006',
    aliases: ['Coffee', 'South Indian Filter Coffee', 'Filter Coffee', 'Cold Coffee', 'Cold Coffee Frappe'],
    category: 'Beverages',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Cup / 180ml',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Brew fresh filter coffee decoction and froth with hot full cream milk, sugar, and a touch of dairy cream.',
    targetFoodCostPercent: 35,
    sellingPrice: 40,
    createdBy: 'Pantry Steward',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 9, name: 'Full Cream Milk', quantity: 0.140, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 118, name: 'Filter Coffee Powder', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 119, name: 'Refined Sugar', quantity: 0.012, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 102, name: 'Fresh Dairy Cream', quantity: 0.010, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 9. Veg Thali (Menu Code: 100)
  {
    id: 'REC-100',
    dishName: 'Veg Thali',
    linkedMenuItemCode: '100',
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Complete Platter',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Complete Indian platter with Paneer Makhani, Dal Tadka, Mix Veg, Jeera Basmati Rice, and 2 Butter Rotis.',
    targetFoodCostPercent: 32,
    sellingPrice: 260,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: true, subRecipeId: 'REC-SUB-001', name: 'Makhani Gravy Base', quantity: 0.5, unit: 'portion', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 3, name: 'Fresh Paneer', quantity: 0.080, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 24, name: 'Toor Dal (Yellow Lentils)', quantity: 0.050, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 5, name: 'Basmati Rice', quantity: 0.100, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 113, name: 'Whole Wheat Flour (Atta)', quantity: 0.100, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 123, name: 'Mixed Vegetables (Cabbage/Carrot/Beans)', quantity: 0.080, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 10. Paneer Butter Masala (Menu Code: 101)
  {
    id: 'REC-101',
    dishName: 'Paneer Butter Masala',
    linkedMenuItemCode: '101',
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Bowl / 400g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Sauté fresh paneer in Amul butter with ginger garlic paste, add Makhani gravy base, simmer with Kashmiri chilli, garam masala, crushed kasuri methi and fresh dairy cream swirl.',
    targetFoodCostPercent: 32,
    sellingPrice: 220,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: true, subRecipeId: 'REC-SUB-001', name: 'Makhani Gravy Base', quantity: 1.0, unit: 'portion', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 3, name: 'Fresh Paneer', quantity: 0.160, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.025, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 102, name: 'Fresh Dairy Cream', quantity: 0.025, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.010, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 18, name: 'Kasuri Methi', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.010, unit: 'ltr', wastagePercent: 0.0 }
    ]
  },

  // 11. Dal Tadka (Menu Code: 102)
  {
    id: 'REC-102',
    dishName: 'Dal Tadka',
    linkedMenuItemCode: '102',
    aliases: ['Dal Tadka', 'Dal Tadka Double Fry'],
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Bowl / 350g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Pressure-cook yellow toor dal with turmeric and salt. Double temper in Amul butter with jeera, mustard seeds, hing, ginger-garlic, onion, tomato, and Kashmiri red chilli.',
    targetFoodCostPercent: 28,
    sellingPrice: 170,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 24, name: 'Toor Dal (Yellow Lentils)', quantity: 0.080, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.050, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.040, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.010, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 26, name: 'Mustard Seeds (Rai)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 25, name: 'Asafoetida Powder (Hing)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 12. Jeera Rice (Menu Code: 103)
  {
    id: 'REC-103',
    dishName: 'Jeera Rice',
    linkedMenuItemCode: '103',
    aliases: ['Jeera Rice', 'Jeera Rice Steamed'],
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Plate / 300g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Long-grain Basmati rice tempered with whole cumin seeds (jeera), bay leaf, cloves and Amul butter.',
    targetFoodCostPercent: 25,
    sellingPrice: 140,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 5, name: 'Basmati Rice', quantity: 0.150, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 23, name: 'Bay Leaf (Tej Patta)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 21, name: 'Whole Cloves (Laung)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 13. Chicken Curry / Chicken Masala (Menu Code: 104)
  {
    id: 'REC-104',
    dishName: 'Chicken Curry',
    linkedMenuItemCode: '104',
    aliases: ['Chicken Curry', 'Chicken Masala', 'Chicken Curry Home Style'],
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Handi / 450g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Marinate chicken pieces with ginger garlic paste, turmeric, and salt. Sear in oil and butter, slow cook with onion-tomato masala base and aromatic whole spices.',
    targetFoodCostPercent: 35,
    sellingPrice: 280,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 7, name: 'Fresh Chicken', quantity: 0.300, unit: 'kg', wastagePercent: 3.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.080, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.060, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.025, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 8, name: 'Kadai Masala Powder', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 16, name: 'Coriander Powder (Dhaniya)', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 18, name: 'Kasuri Methi', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 20, name: 'Green Cardamom (Elaichi)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 21, name: 'Whole Cloves (Laung)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 22, name: 'Cinnamon Sticks (Dalchini)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 23, name: 'Bay Leaf (Tej Patta)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 14. Chicken Biryani / Dum Murgh (Menu Code: 105)
  {
    id: 'REC-105',
    dishName: 'Chicken Biryani',
    linkedMenuItemCode: '105',
    aliases: ['Chicken Biryani', 'Dum Murgh Biryani', 'Dum Murgh', 'Hyderabadi Dum Biryani (Chicken)'],
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Handi / 500g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Marinate chicken in curd, ginger garlic paste, garam masala and fried onions; layer with fragrant Basmati rice, pure desi ghee and whole spices on dum.',
    targetFoodCostPercent: 34,
    sellingPrice: 300,
    createdBy: 'Biryani Master Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 7, name: 'Fresh Chicken', quantity: 0.250, unit: 'kg', wastagePercent: 3.0 },
      { isSubRecipe: false, ingredientId: 5, name: 'Basmati Rice', quantity: 0.180, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.080, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.050, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 120, name: 'Fresh Curd / Yogurt', quantity: 0.050, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 127, name: 'Pure Desi Ghee', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 20, name: 'Green Cardamom (Elaichi)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 21, name: 'Whole Cloves (Laung)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 22, name: 'Cinnamon Sticks (Dalchini)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 23, name: 'Bay Leaf (Tej Patta)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.007, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 15. Dal Makhani
  {
    id: 'REC-106',
    dishName: 'Dal Makhani',
    linkedMenuItemCode: '102M',
    aliases: ['Dal Makhani', 'Dal Makhani Bukhara', 'Dal Makhani Slow Simmered'],
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Bowl / 350g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Slow-simmer black urad lentils with tomato puree, ginger-garlic paste, Kashmiri mirch, kasuri methi, Amul butter and fresh dairy cream.',
    targetFoodCostPercent: 28,
    sellingPrice: 190,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 115, name: 'Urad Dal (Black Lentils)', quantity: 0.090, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.080, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 107, name: 'Tomato Puree / Sauce Base', quantity: 0.050, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.030, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 102, name: 'Fresh Dairy Cream', quantity: 0.030, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 18, name: 'Kasuri Methi', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 16. Butter Naan (Menu Code: 107)
  {
    id: 'REC-107',
    dishName: 'Butter Naan',
    linkedMenuItemCode: '107',
    aliases: ['Butter Naan', 'Butter Garlic Naan', 'Garlic Butter Naan', 'Garlic Naan'],
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Tandoor Naan',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Leavened refined flour dough stretched and baked in clay tandoor, brushed generously with melted Amul butter and coriander.',
    targetFoodCostPercent: 30,
    sellingPrice: 50,
    createdBy: 'Tandoor Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 114, name: 'Refined Flour (Maida)', quantity: 0.110, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 120, name: 'Fresh Curd / Yogurt', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 9, name: 'Full Cream Milk', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 130, name: 'Fresh Garlic', quantity: 0.004, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 119, name: 'Refined Sugar', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 17. Tandoori Roti (Menu Code: 108)
  {
    id: 'REC-108',
    dishName: 'Tandoori Roti',
    linkedMenuItemCode: '108',
    aliases: ['Tandoori Roti', 'Butter Tandoori Roti'],
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Tandoori Roti',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Crisp whole wheat roti slapped onto hot clay tandoor wall and glazed with butter.',
    targetFoodCostPercent: 28,
    sellingPrice: 25,
    createdBy: 'Tandoor Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 113, name: 'Whole Wheat Flour (Atta)', quantity: 0.090, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 18. Kadai Paneer (Menu Code: 109)
  {
    id: 'REC-109',
    dishName: 'Kadai Paneer',
    linkedMenuItemCode: '109',
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Kadai / 400g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Cubes of fresh paneer tossed with diced capsicum, onion, tomato, freshly pounded kadai masala, Kashmiri chilli and kasuri methi.',
    targetFoodCostPercent: 35,
    sellingPrice: 240,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 3, name: 'Fresh Paneer', quantity: 0.180, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.080, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.100, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 111, name: 'Bell Peppers / Capsicum', quantity: 0.060, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 8, name: 'Kadai Masala Powder', quantity: 0.012, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 16, name: 'Coriander Powder (Dhaniya)', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 18, name: 'Kasuri Methi', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 19. Mix Veg (Menu Code: 110)
  {
    id: 'REC-110',
    dishName: 'Mix Veg',
    linkedMenuItemCode: '110',
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Bowl / 350g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Seasonal vegetables and paneer cubes sautéed in spiced onion-tomato masala with turmeric, coriander powder and garam masala.',
    targetFoodCostPercent: 28,
    sellingPrice: 190,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 123, name: 'Mixed Vegetables (Cabbage/Carrot/Beans)', quantity: 0.220, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 3, name: 'Fresh Paneer', quantity: 0.050, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.050, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.060, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.012, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 16, name: 'Coriander Powder (Dhaniya)', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 20. Veg Biryani (Menu Code: 111)
  {
    id: 'REC-111',
    dishName: 'Veg Biryani',
    linkedMenuItemCode: '111',
    aliases: ['Veg Biryani', 'Veg Dum Biryani', 'Subz Dum Biryani Handi'],
    category: 'Main Course',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Handi / 450g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Aromatic Basmati rice dum-cooked with spiced mixed vegetables, paneer, curd, whole spices and pure desi ghee.',
    targetFoodCostPercent: 30,
    sellingPrice: 220,
    createdBy: 'Biryani Master Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 5, name: 'Basmati Rice', quantity: 0.180, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 123, name: 'Mixed Vegetables (Cabbage/Carrot/Beans)', quantity: 0.150, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 3, name: 'Fresh Paneer', quantity: 0.050, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.070, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 120, name: 'Fresh Curd / Yogurt', quantity: 0.040, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 127, name: 'Pure Desi Ghee', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 20, name: 'Green Cardamom (Elaichi)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 23, name: 'Bay Leaf (Tej Patta)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 21. French Fries (Menu Code: 201)
  {
    id: 'REC-201',
    dishName: 'French Fries',
    linkedMenuItemCode: '201',
    category: 'Chinese',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Basket / 200g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Crispy double-fried potato batons tossed with salt and oregano-chilli seasoning.',
    targetFoodCostPercent: 25,
    sellingPrice: 110,
    createdBy: 'Fast Food Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 112, name: 'Fresh Potato', quantity: 0.250, unit: 'kg', wastagePercent: 8.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.045, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 109, name: 'Oregano & Chilli Flakes', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 22. Veg Burger (Menu Code: 202)
  {
    id: 'REC-202',
    dishName: 'Veg Burger',
    linkedMenuItemCode: '202',
    category: 'Chinese',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Burger',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Crispy herb-potato vegetable patty layered with mozzarella cheese, fresh tomato, onion rings and pepper inside toasted burger bun.',
    targetFoodCostPercent: 30,
    sellingPrice: 120,
    createdBy: 'Fast Food Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 124, name: 'Burger Buns', quantity: 1.0, unit: 'pc', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 112, name: 'Fresh Potato', quantity: 0.100, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 123, name: 'Mixed Vegetables (Cabbage/Carrot/Beans)', quantity: 0.060, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 110, name: 'Processed / Mozzarella Cheese', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.030, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.025, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 128, name: 'Black Pepper Powder', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 23. Chicken Burger (Menu Code: 203)
  {
    id: 'REC-203',
    dishName: 'Chicken Burger',
    linkedMenuItemCode: '203',
    category: 'Chinese',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Burger',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Juicy spiced chicken patty grilled with cheese, tomato, onion, oregano and black pepper in toasted bun.',
    targetFoodCostPercent: 34,
    sellingPrice: 160,
    createdBy: 'Fast Food Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 124, name: 'Burger Buns', quantity: 1.0, unit: 'pc', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 7, name: 'Fresh Chicken', quantity: 0.130, unit: 'kg', wastagePercent: 3.0 },
      { isSubRecipe: false, ingredientId: 110, name: 'Processed / Mozzarella Cheese', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.030, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.025, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.025, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 128, name: 'Black Pepper Powder', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 109, name: 'Oregano & Chilli Flakes', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 24. Manchurian (Menu Code: 205)
  {
    id: 'REC-205',
    dishName: 'Manchurian',
    linkedMenuItemCode: '205',
    aliases: ['Manchurian', 'Veg Manchurian Dry', 'Veg Manchurian Gravy', 'Gobi Manchurian'],
    category: 'Chinese',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Bowl / 320g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Crispy vegetable dumplings tossed in fiery wok sauce with garlic, ginger, capsicum, onion, dark soy sauce and chilli sauce.',
    targetFoodCostPercent: 28,
    sellingPrice: 190,
    createdBy: 'Indo-Chinese Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 123, name: 'Mixed Vegetables (Cabbage/Carrot/Beans)', quantity: 0.200, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 114, name: 'Refined Flour (Maida)', quantity: 0.045, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.050, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 111, name: 'Bell Peppers / Capsicum', quantity: 0.040, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 130, name: 'Fresh Garlic', quantity: 0.012, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 129, name: 'Fresh Ginger', quantity: 0.008, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 121, name: 'Dark Soy Sauce', quantity: 0.020, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 122, name: 'Red Chilli & Schezwan Sauce', quantity: 0.025, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.035, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 128, name: 'Black Pepper Powder', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 25. Paneer Tikka (Menu Code: 206)
  {
    id: 'REC-206',
    dishName: 'Paneer Tikka',
    linkedMenuItemCode: '206',
    aliases: ['Paneer Tikka', 'Paneer Tikka Angara'],
    category: 'Tandoor',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '6 Pcs Skewer',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Marinate paneer cubes, capsicum and onion petals in hung curd, ginger-garlic, Kashmiri chilli, turmeric, garam masala and kasuri methi; char-grill in tandoor with butter.',
    targetFoodCostPercent: 35,
    sellingPrice: 230,
    createdBy: 'Tandoor Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 3, name: 'Fresh Paneer', quantity: 0.190, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 120, name: 'Fresh Curd / Yogurt', quantity: 0.060, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 111, name: 'Bell Peppers / Capsicum', quantity: 0.050, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.050, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 103, name: 'Ginger Garlic Paste', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 101, name: 'Amul Butter', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 104, name: 'Kashmiri Red Chilli Powder', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 18, name: 'Kasuri Methi', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 26. Veg Hakka Noodles
  {
    id: 'REC-207',
    dishName: 'Veg Hakka Noodles',
    linkedMenuItemCode: '207',
    aliases: ['Veg Hakka Noodles', 'Hakka Noodles'],
    category: 'Chinese',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '1 Bowl / 340g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Wok-tossed noodles with julienned cabbage, carrots, capsicum, onion, garlic, dark soy sauce and white/black pepper.',
    targetFoodCostPercent: 28,
    sellingPrice: 160,
    createdBy: 'Indo-Chinese Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 125, name: 'Hakka Noodles (Dry)', quantity: 0.150, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 123, name: 'Mixed Vegetables (Cabbage/Carrot/Beans)', quantity: 0.120, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 111, name: 'Bell Peppers / Capsicum', quantity: 0.040, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.040, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 130, name: 'Fresh Garlic', quantity: 0.010, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 121, name: 'Dark Soy Sauce', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 122, name: 'Red Chilli & Schezwan Sauce', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.025, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 128, name: 'Black Pepper Powder', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 27. Gulab Jamun (Menu Code: 301)
  {
    id: 'REC-301',
    dishName: 'Gulab Jamun',
    linkedMenuItemCode: '301',
    aliases: ['Gulab Jamun', 'Hot Gulab Jamun (2 Pcs)', 'Gulab Jamun with Rabdi'],
    category: 'Desserts',
    isSubRecipe: false,
    version: 3,
    status: 'active',
    standardPortionSize: '2 Pieces / 100g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Soft khoya-maida dumplings deep-fried in pure desi ghee until golden-brown and soaked in warm cardamom sugar syrup.',
    targetFoodCostPercent: 45,
    sellingPrice: 40,
    createdBy: 'Halwai / Pastry Chef',
    updatedAt: '2026-11-25T10:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 126, name: 'Khoya / Mawa & Milk Solids', quantity: 0.035, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 114, name: 'Refined Flour (Maida)', quantity: 0.010, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 119, name: 'Refined Sugar', quantity: 0.035, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 127, name: 'Pure Desi Ghee', quantity: 0.008, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 20, name: 'Green Cardamom (Elaichi)', quantity: 0.0005, unit: 'kg', wastagePercent: 0.0 }
    ]
  }
];
