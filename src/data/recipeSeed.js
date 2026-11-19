/**
 * Master Seed Data for Recipe Management & Kitchen Costing
 * Comprehensive Indian Restaurant BOM with every single spice, dairy, and culinary seasoning.
 * 100% Clean English naming (No Hindi / bilingual script clutter).
 */

// Master pantry items reference including all Indian spices
export const MASTER_SPICE_ITEMS = [
  { id: 1, sku: 'VEG001', name: 'Fresh Tomato', category: 'Vegetables', unit: 'Kg', cost: 24, currentStock: 18.5, minStock: 10.0, optimalStock: 50.0, supplier: 'Fresh Mart Supply Co.' },
  { id: 2, sku: 'VEG002', name: 'Fresh Onion', category: 'Vegetables', unit: 'Kg', cost: 28, currentStock: 15.0, minStock: 10.0, optimalStock: 40.0, supplier: 'Kisan Mandi Hub' },
  { id: 3, sku: 'DAI001', name: 'Fresh Paneer', category: 'Dairy', unit: 'Kg', cost: 320, currentStock: 6.5, minStock: 5.0, optimalStock: 20.0, supplier: 'Amul Dairy Depot' },
  { id: 4, sku: 'OIL001', name: 'Refined Cooking Oil', category: 'Oil & Ghee', unit: 'Ltr', cost: 145, currentStock: 22.0, minStock: 10.0, optimalStock: 60.0, supplier: 'Fortune Distributors' },
  { id: 5, sku: 'GRN001', name: 'Basmati Rice', category: 'Grains', unit: 'Kg', cost: 85, currentStock: 45.0, minStock: 20.0, optimalStock: 100.0, supplier: 'Royal Grain Mills' },
  { id: 6, sku: 'SPI001', name: 'Cumin Seeds (Jeera)', category: 'Spices', unit: 'Kg', cost: 420, currentStock: 3.5, minStock: 2.0, optimalStock: 15.0, supplier: 'MDH Spices Agency' },
  { id: 7, sku: 'NON001', name: 'Fresh Chicken', category: 'Non-Veg', unit: 'Kg', cost: 210, currentStock: 8.0, minStock: 5.0, optimalStock: 25.0, supplier: 'Premium Poultry Farm' },
  { id: 8, sku: 'SPI002', name: 'Kadai Masala Powder', category: 'Spices', unit: 'Kg', cost: 380, currentStock: 5.0, minStock: 3.0, optimalStock: 20.0, supplier: 'MDH Spices Agency' },
  { id: 9, sku: 'DAI002', name: 'Full Cream Milk', category: 'Dairy', unit: 'Ltr', cost: 60, currentStock: 20.0, minStock: 10.0, optimalStock: 50.0, supplier: 'Mother Dairy Local' },
  { id: 10, sku: 'BAK001', name: 'Bread Loaf', category: 'Bakery', unit: 'Pieces / Nos', cost: 45, currentStock: 12.0, minStock: 10.0, optimalStock: 40.0, supplier: 'Golden Crust Bakery' },

  // ALL ESSENTIAL INDIAN SPICES & DAIRY INGREDIENTS
  { id: 11, sku: 'DAI003', name: 'Amul Butter', category: 'Dairy', unit: 'Kg', cost: 520, currentStock: 8.5, minStock: 3.0, optimalStock: 25.0, supplier: 'Amul Dairy Depot' },
  { id: 12, sku: 'DAI004', name: 'Fresh Dairy Cream', category: 'Dairy', unit: 'Kg', cost: 240, currentStock: 5.0, minStock: 2.0, optimalStock: 15.0, supplier: 'Amul Dairy Depot' },
  { id: 13, sku: 'SPI003', name: 'Ginger Garlic Paste', category: 'Spices & Pastes', unit: 'Kg', cost: 160, currentStock: 6.0, minStock: 2.5, optimalStock: 20.0, supplier: 'Dabur Food Mart' },
  { id: 14, sku: 'SPI004', name: 'Kashmiri Red Chilli Powder', category: 'Spices', unit: 'Kg', cost: 480, currentStock: 4.2, minStock: 2.0, optimalStock: 15.0, supplier: 'MDH Spices Agency' },
  { id: 15, sku: 'SPI005', name: 'Turmeric Powder (Haldi)', category: 'Spices', unit: 'Kg', cost: 260, currentStock: 5.0, minStock: 2.0, optimalStock: 15.0, supplier: 'Everest Spices Depot' },
  { id: 16, sku: 'SPI006', name: 'Coriander Powder (Dhaniya)', category: 'Spices', unit: 'Kg', cost: 280, currentStock: 4.8, minStock: 2.0, optimalStock: 15.0, supplier: 'Everest Spices Depot' },
  { id: 17, sku: 'SPI007', name: 'Shahi Garam Masala', category: 'Spices', unit: 'Kg', cost: 680, currentStock: 3.5, minStock: 1.5, optimalStock: 10.0, supplier: 'Catch Spices Agency' },
  { id: 18, sku: 'SPI008', name: 'Kasuri Methi', category: 'Spices', unit: 'Kg', cost: 450, currentStock: 2.0, minStock: 0.8, optimalStock: 6.0, supplier: 'MDH Spices Agency' },
  { id: 19, sku: 'GRO001', name: 'Iodized Table Salt', category: 'Grocery', unit: 'Kg', cost: 24, currentStock: 25.0, minStock: 10.0, optimalStock: 60.0, supplier: 'Tata Consumer Depot' },
  { id: 20, sku: 'SPI009', name: 'Green Cardamom (Elaichi)', category: 'Spices', unit: 'Kg', cost: 2800, currentStock: 1.2, minStock: 0.5, optimalStock: 4.0, supplier: 'Kerala Spices Hub' },
  { id: 21, sku: 'SPI010', name: 'Whole Cloves (Laung)', category: 'Spices', unit: 'Kg', cost: 1100, currentStock: 1.5, minStock: 0.5, optimalStock: 5.0, supplier: 'Kerala Spices Hub' },
  { id: 22, sku: 'SPI011', name: 'Cinnamon Sticks (Dalchini)', category: 'Spices', unit: 'Kg', cost: 750, currentStock: 1.8, minStock: 0.5, optimalStock: 5.0, supplier: 'Kerala Spices Hub' },
  { id: 23, sku: 'SPI012', name: 'Bay Leaf (Tej Patta)', category: 'Spices', unit: 'Kg', cost: 320, currentStock: 2.5, minStock: 1.0, optimalStock: 8.0, supplier: 'MDH Spices Agency' },
  { id: 24, sku: 'GRN002', name: 'Toor Dal (Yellow Lentils)', category: 'Grains & Pulses', unit: 'Kg', cost: 165, currentStock: 28.0, minStock: 12.0, optimalStock: 60.0, supplier: 'Royal Grain Mills' },
  { id: 25, sku: 'SPI013', name: 'Asafoetida Powder (Hing)', category: 'Spices', unit: 'Kg', cost: 3200, currentStock: 0.8, minStock: 0.3, optimalStock: 2.0, supplier: 'Laljee Godhoo Spices' },
  { id: 26, sku: 'SPI014', name: 'Mustard Seeds (Rai)', category: 'Spices', unit: 'Kg', cost: 140, currentStock: 3.5, minStock: 1.0, optimalStock: 10.0, supplier: 'MDH Spices Agency' },
  { id: 27, sku: 'GRN003', name: 'Flattened Rice (Poha)', category: 'Grains & Pulses', unit: 'Kg', cost: 48, currentStock: 25.0, minStock: 10.0, optimalStock: 50.0, supplier: 'Royal Grain Mills' },
  { id: 28, sku: 'GRN004', name: 'Peanuts (Moongphali)', category: 'Grains & Pulses', unit: 'Kg', cost: 140, currentStock: 8.0, minStock: 3.0, optimalStock: 20.0, supplier: 'Royal Grain Mills' },
  { id: 29, sku: 'VEG003', name: 'Fresh Green Chilli', category: 'Vegetables', unit: 'Kg', cost: 60, currentStock: 4.0, minStock: 1.5, optimalStock: 10.0, supplier: 'Fresh Mart Supply Co.' },
  { id: 30, sku: 'VEG004', name: 'Fresh Coriander Leaves', category: 'Vegetables', unit: 'Kg', cost: 50, currentStock: 3.0, minStock: 1.0, optimalStock: 8.0, supplier: 'Fresh Mart Supply Co.' },
  { id: 31, sku: 'SNK001', name: 'Ratlami Sev (Nylon Sev)', category: 'Snacks & Toppings', unit: 'Kg', cost: 180, currentStock: 6.0, minStock: 2.0, optimalStock: 15.0, supplier: 'Indore Namkeen Depot' }
];

export const INITIAL_RECIPES = [
  // 1. SUB-RECIPE: Makhani Gravy Base (5 portions / 1.2 kg)
  {
    id: 'REC-SUB-001',
    dishName: 'Makhani Gravy Base',
    category: 'Sub-Recipe',
    isSubRecipe: true,
    version: 2,
    status: 'active',
    standardPortionSize: '5 Portions (1.2 kg)',
    yield: 5,
    yieldUnit: 'portion',
    preparationNotes: 'Slow simmer fresh tomatoes, onions, ginger-garlic paste and whole aromatic spices (cardamom, cinnamon, cloves, bay leaf), blend smooth and finish with butter and Kashmiri mirch.',
    targetFoodCostPercent: 28,
    sellingPrice: 0,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-18T12:00:00.000Z',
    ingredients: [
      { ingredientId: 1, name: 'Fresh Tomato', quantity: 1.0, unit: 'kg', wastagePercent: 4.0, isSubRecipe: false },
      { ingredientId: 2, name: 'Fresh Onion', quantity: 0.4, unit: 'kg', wastagePercent: 6.0, isSubRecipe: false },
      { ingredientId: 13, name: 'Ginger Garlic Paste', quantity: 0.050, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 11, name: 'Amul Butter', quantity: 0.060, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.040, unit: 'ltr', wastagePercent: 0.0, isSubRecipe: false },
      { ingredientId: 14, name: 'Kashmiri Red Chilli Powder', quantity: 0.020, unit: 'kg', wastagePercent: 0.0, isSubRecipe: false },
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

  // 2. DISH: Paneer Butter Masala (Menu Code: 101)
  {
    id: 'REC-101',
    dishName: 'Paneer Butter Masala',
    linkedMenuItemCode: '101',
    category: 'Main Course',
    isSubRecipe: false,
    version: 2,
    status: 'active',
    standardPortionSize: '1 Bowl / 400g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Sauté fresh paneer in butter with ginger garlic paste, add Makhani gravy base, simmer with Kashmiri chilli, garam masala, crushed kasuri methi and fresh cream swirl.',
    targetFoodCostPercent: 30,
    sellingPrice: 220,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-18T12:15:00.000Z',
    ingredients: [
      { isSubRecipe: true, subRecipeId: 'REC-SUB-001', name: 'Makhani Gravy Base', quantity: 1.0, unit: 'portion', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 3, name: 'Fresh Paneer', quantity: 0.200, unit: 'kg', wastagePercent: 2.0 },
      { isSubRecipe: false, ingredientId: 11, name: 'Amul Butter', quantity: 0.030, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 12, name: 'Fresh Dairy Cream', quantity: 0.025, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 13, name: 'Ginger Garlic Paste', quantity: 0.010, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 14, name: 'Kashmiri Red Chilli Powder', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 18, name: 'Kasuri Methi', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.010, unit: 'ltr', wastagePercent: 0.0 }
    ]
  },

  // 3. DISH: Dal Tadka (Menu Code: 102)
  {
    id: 'REC-102',
    dishName: 'Dal Tadka',
    linkedMenuItemCode: '102',
    category: 'Main Course',
    isSubRecipe: false,
    version: 2,
    status: 'active',
    standardPortionSize: '1 Bowl / 350g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Pressure-cook yellow toor dal with turmeric and salt. Double temper in butter with jeera, mustard seeds, hing, garlic, onion, tomato, and Kashmiri red chilli powder.',
    targetFoodCostPercent: 28,
    sellingPrice: 170,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-18T12:30:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 24, name: 'Toor Dal (Yellow Lentils)', quantity: 0.080, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.050, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.040, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 13, name: 'Ginger Garlic Paste', quantity: 0.010, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 11, name: 'Amul Butter', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.005, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 26, name: 'Mustard Seeds (Rai)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 25, name: 'Asafoetida Powder (Hing)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 15, name: 'Turmeric Powder (Haldi)', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 14, name: 'Kashmiri Red Chilli Powder', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 17, name: 'Shahi Garam Masala', quantity: 0.003, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.006, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 4. DISH: Jeera Rice (Menu Code: 103)
  {
    id: 'REC-103',
    dishName: 'Jeera Rice',
    linkedMenuItemCode: '103',
    category: 'Main Course',
    isSubRecipe: false,
    version: 2,
    status: 'active',
    standardPortionSize: '1 Plate / 300g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Long-grain Basmati rice tempered with whole cumin seeds (jeera), bay leaf, cloves and cinnamon in refined butter-oil, cooked to perfection.',
    targetFoodCostPercent: 25,
    sellingPrice: 140,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-18T12:45:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 5, name: 'Basmati Rice', quantity: 0.150, unit: 'kg', wastagePercent: 1.0 },
      { isSubRecipe: false, ingredientId: 6, name: 'Cumin Seeds (Jeera)', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 23, name: 'Bay Leaf (Tej Patta)', quantity: 0.002, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 21, name: 'Whole Cloves (Laung)', quantity: 0.001, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 11, name: 'Amul Butter', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.015, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 19, name: 'Iodized Table Salt', quantity: 0.004, unit: 'kg', wastagePercent: 0.0 }
    ]
  },

  // 5. DISH: Chicken Masala (Menu Code: 104)
  {
    id: 'REC-104',
    dishName: 'Chicken Masala',
    linkedMenuItemCode: '104',
    category: 'Non-Veg Main Course',
    isSubRecipe: false,
    version: 2,
    status: 'active',
    standardPortionSize: '1 Handi / 450g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Marinate tender chicken pieces with ginger garlic paste, turmeric, and salt. Sear in oil and butter, slow cook with onion-tomato masala base, Kadai masala, Kashmiri chilli, whole spices (cloves, cardamom, cinnamon, bay leaf) and finish with garam masala & kasuri methi.',
    targetFoodCostPercent: 32,
    sellingPrice: 280,
    createdBy: 'Executive Chef',
    updatedAt: '2026-11-18T13:00:00.000Z',
    ingredients: [
      { isSubRecipe: false, ingredientId: 7, name: 'Fresh Chicken', quantity: 0.350, unit: 'kg', wastagePercent: 3.0 },
      { isSubRecipe: false, ingredientId: 2, name: 'Fresh Onion', quantity: 0.080, unit: 'kg', wastagePercent: 5.0 },
      { isSubRecipe: false, ingredientId: 1, name: 'Fresh Tomato', quantity: 0.060, unit: 'kg', wastagePercent: 4.0 },
      { isSubRecipe: false, ingredientId: 13, name: 'Ginger Garlic Paste', quantity: 0.020, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 4, name: 'Refined Cooking Oil', quantity: 0.025, unit: 'ltr', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 11, name: 'Amul Butter', quantity: 0.015, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 8, name: 'Kadai Masala Powder', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
      { isSubRecipe: false, ingredientId: 14, name: 'Kashmiri Red Chilli Powder', quantity: 0.008, unit: 'kg', wastagePercent: 0.0 },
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

  // 6. DISH: Indori Poha (Menu Code: 003)
  {
    id: 'REC-003',
    dishName: 'Indori Poha',
    linkedMenuItemCode: '003',
    aliases: ['Poha', 'Indori Poha', 'POHA003', 'POHA'],
    category: 'Breakfast',
    isSubRecipe: false,
    version: 1,
    status: 'active',
    standardPortionSize: '1 Plate / 220g',
    yield: 1,
    yieldUnit: 'portion',
    preparationNotes: 'Rinse flattened rice gently. Heat oil in kadai, splutter mustard seeds and cumin seeds, add roasted peanuts, green chillies and finely chopped onions. Sauté with turmeric and salt, toss poha lightly on steam. Finish with fresh coriander and crispy Ratlami sev.',
    targetFoodCostPercent: 22,
    sellingPrice: 70,
    createdBy: 'Breakfast Sous Chef',
    updatedAt: '2026-11-19T06:00:00.000Z',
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
  }
];
