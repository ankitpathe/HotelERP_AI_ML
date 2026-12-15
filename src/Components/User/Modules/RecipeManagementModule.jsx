import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Utensils,
  ChefHat,
  Search,
  Plus,
  Trash2,
  Copy,
  Archive,
  RotateCcw,
  Scale,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Layers,
  Sparkles,
  Info,
  Clock,
  ShieldAlert,
  BookOpen,
  Check,
  X,
  Keyboard,
  Download,
  Flame,
  FileSpreadsheet,
  AlertOctagon,
  Truck,
  Eye,
  Activity,
  PackageCheck,
  Edit2
} from 'lucide-react';
import { useHotelContext } from '../../../Context/HotelContext';
import { useAuth } from '../../../Context/AuthProvider';
import { USER_ROLES } from '../../../Config/rbacConfig';
import {
  calculateRecipeCostSummary,
  validateRecipeCostings,
  COST_METHODS
} from '../../../Services/costingService.js';
import {
  getStoredRecipes,
  saveStoredRecipes,
  hasCircularDependency,
  scaleRecipeIngredients,
  expandRecipeToRawMaterials
} from '../../../Services/recipeService.js';
import {
  getStoredInventory,
  getStoredDeductionLogs,
  recordWastageEntry,
  recordProductionBatch,
  calculateTheoreticalVsActual,
  getReorderSuggestionsByVendor,
  WASTAGE_LOGS_KEY,
  PRODUCTION_LOGS_KEY,
  STOCK_MOVEMENTS_KEY
} from '../../../Services/stockTransactionService.js';
import { roundDecimal, convertQuantity, normalizeUnit } from '../../../Services/unitConversionService.js';
import { INITIAL_RECIPES, isCulinaryInventoryItem } from '../../../data/recipeSeed.js';

const formatOrderTimestamp = (iso) => {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '');
    const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const date = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    return `${time} • ${date}`;
  } catch {
    return String(iso || '');
  }
};

const formatCulinaryQuantity = (qty, unit) => {
  const n = Number(qty) || 0;
  const norm = normalizeUnit(unit);
  if (norm === 'kg') {
    if (n > 0 && n < 1) {
      return { primary: `${roundDecimal(n * 1000, 1)} gm`, secondary: `${roundDecimal(n, 3)} Kg` };
    }
    return { primary: `${roundDecimal(n, 3)} Kg`, secondary: null };
  }
  if (norm === 'ltr') {
    if (n > 0 && n < 1) {
      return { primary: `${roundDecimal(n * 1000, 1)} ml`, secondary: `${roundDecimal(n, 3)} Ltr` };
    }
    return { primary: `${roundDecimal(n, 3)} Ltr`, secondary: null };
  }
  return { primary: `${roundDecimal(n, 2)} ${unit || ''}`.trim(), secondary: null };
};

export default function RecipeManagementModule() {
  const navigate = useNavigate();
  const { notify } = useHotelContext() || {};
  const { user } = useAuth() || {};

  // Check if current user is Chef/Staff (hide selling price and profits if Chef)
  const isChefOnly = user?.role === USER_ROLES.STAFF;

  // Master State
  const [recipes, setRecipes] = useState(() => getStoredRecipes(INITIAL_RECIPES));
  const [inventoryItems, setInventoryItems] = useState(() => getStoredInventory());
  const [deductionLogs, setDeductionLogs] = useState(() => getStoredDeductionLogs());
  const [deductionViewMode, setDeductionViewMode] = useState('orders'); // 'orders' | 'raw_materials'
  const [expandedDeductionId, setExpandedDeductionId] = useState(null);
  const [selectedDeductionRowIdx, setSelectedDeductionRowIdx] = useState(0);
  const [stockMovements, setStockMovements] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STOCK_MOVEMENTS_KEY) || '[]');
    } catch (e) { return []; }
  });
  const [wastageLogs, setWastageLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(WASTAGE_LOGS_KEY) || '[]');
    } catch (e) { return []; }
  });
  const [productionLogs, setProductionLogs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PRODUCTION_LOGS_KEY) || '[]');
    } catch (e) { return []; }
  });

  // Main Suite Navigation Tabs
  // 'recipes' | 'production' | 'wastage' | 'reports' | 'alerts' | 'consumption_log'
  const [mainTab, setMainTab] = useState('recipes');

  // Sub-filter tabs for Recipes tab
  const [activeRecipeFilter, setActiveRecipeFilter] = useState('all'); // 'all' | 'sub_recipes' | 'high_cost' | 'archived'
  const [searchQuery, setSearchQuery] = useState(() => {
    try {
      return sessionStorage.getItem('pench_recipes_search') || '';
    } catch (e) {
      return '';
    }
  });
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const updateSearchQuery = useCallback((val) => {
    setSearchQuery(val);
    try {
      if (val) {
        sessionStorage.setItem('pench_recipes_search', val);
      } else {
        sessionStorage.removeItem('pench_recipes_search');
      }
    } catch (e) {}
    window.dispatchEvent(new CustomEvent('pench:recipes-search', { detail: val }));
  }, []);

  // Modals & Drawers
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isScaleModalOpen, setIsScaleModalOpen] = useState(false);
  const [scaleTargetYield, setScaleTargetYield] = useState(10);
  const costMethod = COST_METHODS.WEIGHTED_AVERAGE;
  const [selectedRowIndex, setSelectedRowIndex] = useState(0);

  // Full BOM Inspector Drawer
  const [inspectedRecipe, setInspectedRecipe] = useState(null);
  const [inspectedPortions, setInspectedPortions] = useState(4);

  // Real Recipe-Based Prep Calculator State
  const [prepRecipeId, setPrepRecipeId] = useState(() => recipes[0]?.id || '');
  const [prepPortions, setPrepPortions] = useState(25);

  // New Production Batch State
  const [batchRecipeId, setBatchRecipeId] = useState(() => recipes.find(r => r.isSubRecipe)?.id || recipes[0]?.id || '');
  const [batchPlannedYield, setBatchPlannedYield] = useState(5);
  const [batchActualYield, setBatchActualYield] = useState(5);
  const [batchNotes, setBatchNotes] = useState('');

  // New Wastage Entry State
  const [wasteItemCode, setWasteItemCode] = useState('');
  const [wasteQty, setWasteQty] = useState(1);
  const [wasteUnit, setWasteUnit] = useState('kg');
  const [wasteReason, setWasteReason] = useState('spoilage');
  const [wasteNotes, setWasteNotes] = useState('');

  // Suite Tabs Configuration (Merchant-Friendly Labels & Hotkeys 1-6)
  const SUITE_TABS = useMemo(() => [
    { id: 'recipes', label: 'Recipes', icon: BookOpen, hotkey: '1', countKey: 'recipes' },
    { id: 'consumption_log', label: 'POS Deductions', icon: Activity, hotkey: '2', countKey: 'movements', iconColor: 'text-indigo-500', badgeClass: 'bg-indigo-100 text-indigo-800' },
    { id: 'production', label: 'Kitchen Prep', icon: Flame, hotkey: '3', countKey: 'production', iconColor: 'text-amber-500', badgeClass: 'bg-slate-200 text-slate-700' },
    { id: 'wastage', label: 'Wastage Log', icon: AlertOctagon, hotkey: '4', countKey: 'wastage', iconColor: 'text-rose-500', badgeClass: 'bg-rose-100 text-rose-800' },
    { id: 'reports', label: 'Cost & Profit', icon: FileSpreadsheet, hotkey: '5', iconColor: 'text-emerald-600' },
    { id: 'alerts', label: 'Low Stock Buy', icon: Truck, hotkey: '6', countKey: 'reorders', iconColor: 'text-amber-500', badgeClass: 'bg-amber-500 text-slate-950 font-bold' }
  ], []);

  // Filter Tabs Configuration
  const FILTER_TABS = useMemo(() => [
    { id: 'all', label: 'All Dishes', icon: Utensils, activeClass: 'bg-blue-600 text-white shadow-xs' },
    { id: 'sub_recipes', label: 'Base Gravies', icon: Layers, activeClass: 'bg-blue-600 text-white shadow-xs' },
    { id: 'high_cost', label: 'High Cost', icon: AlertTriangle, activeClass: 'bg-rose-600 text-white shadow-xs' },
    { id: 'archived', label: 'Archived', icon: Archive, activeClass: 'bg-slate-800 text-white shadow-xs' }
  ], []);

  // Directional Focus Navigation Refs
  const newRecipeBtnRef = useRef(null);
  const suiteTabRefs = useRef([]);
  const filterTabRefs = useRef([]);
  const searchInputRef = useRef(null);
  const categorySelectRef = useRef(null);
  const tableRowRefs = useRef([]);
  const dishNameInputRef = useRef(null);

  // Sync with TopHeader Central Search Bar
  useEffect(() => {
    const handleRecipesSearch = (e) => {
      setSearchQuery(typeof e.detail === 'string' ? e.detail : '');
      setSelectedRowIndex(0);
    };
    const handleFocusTable = () => {
      setMainTab('recipes');
      setSelectedRowIndex(0);
      setTimeout(() => tableRowRefs.current[0]?.focus(), 30);
    };
    window.addEventListener('pench:recipes-search', handleRecipesSearch);
    window.addEventListener('pench:recipes-focus-table', handleFocusTable);
    return () => {
      window.removeEventListener('pench:recipes-search', handleRecipesSearch);
      window.removeEventListener('pench:recipes-focus-table', handleFocusTable);
    };
  }, []);

  // Auto-focus Dish Name when Recipe Editor opens
  useEffect(() => {
    if (isEditorOpen) {
      const timer = setTimeout(() => {
        dishNameInputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isEditorOpen]);

  // Sync inventory, recipes & live deduction logs listener
  useEffect(() => {
    const handleStorage = () => {
      setInventoryItems(getStoredInventory());
      setRecipes(getStoredRecipes(INITIAL_RECIPES));
      setDeductionLogs(getStoredDeductionLogs());
      try {
        setStockMovements(JSON.parse(localStorage.getItem(STOCK_MOVEMENTS_KEY) || '[]'));
        setWastageLogs(JSON.parse(localStorage.getItem(WASTAGE_LOGS_KEY) || '[]'));
        setProductionLogs(JSON.parse(localStorage.getItem(PRODUCTION_LOGS_KEY) || '[]'));
      } catch (e) {}
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('pench_inventory_update', handleStorage);
    window.addEventListener('pench_inventory_updated', handleStorage);
    window.addEventListener('pench:recipe-deducted', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('pench_inventory_update', handleStorage);
      window.removeEventListener('pench_inventory_updated', handleStorage);
      window.removeEventListener('pench:recipe-deducted', handleStorage);
    };
  }, []);

  // Sync recipes to localStorage when updated
  const updateRecipes = useCallback((newRecipes, action = 'UPDATE') => {
    setRecipes(newRecipes);
    saveStoredRecipes(newRecipes, user?.name || 'Chef / Manager', action);
  }, [user]);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set(recipes.map(r => r.category).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [recipes]);

  // Filtered recipes list
  const filteredRecipes = useMemo(() => {
    return recipes.filter(r => {
      if (activeRecipeFilter === 'sub_recipes' && !r.isSubRecipe) return false;
      if (activeRecipeFilter === 'archived' && r.status !== 'archived') return false;
      if (activeRecipeFilter !== 'archived' && r.status === 'archived') return false;

      if (selectedCategory !== 'ALL' && r.category !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = r.dishName?.toLowerCase().includes(q);
        const matchesCode = r.linkedMenuItemCode?.toLowerCase().includes(q);
        const matchesCat = r.category?.toLowerCase().includes(q);
        if (!matchesName && !matchesCode && !matchesCat) return false;
      }

      if (activeRecipeFilter === 'high_cost') {
        const costSummary = calculateRecipeCostSummary({
          recipe: r,
          inventoryItems,
          allRecipes: recipes,
          method: costMethod,
          targetFoodCostPercent: r.targetFoodCostPercent || 30,
          currentMenuPrice: r.sellingPrice
        });
        return costSummary.isOverCostThreshold;
      }

      return true;
    });
  }, [recipes, activeRecipeFilter, selectedCategory, searchQuery, inventoryItems, costMethod]);

  // Culinary / Kitchen Only Inventory Items (Filters out Housekeeping, Linen, Front Desk, Toiletries)
  const culinaryInventoryItems = useMemo(() => {
    return inventoryItems.filter(isCulinaryInventoryItem);
  }, [inventoryItems]);

  // Keep selectedRowIndex bounded within filteredRecipes
  useEffect(() => {
    if (filteredRecipes.length > 0 && selectedRowIndex >= filteredRecipes.length) {
      setSelectedRowIndex(Math.max(0, filteredRecipes.length - 1));
    }
  }, [filteredRecipes.length, selectedRowIndex]);

  // Comprehensive 4-Directional Keyboard Navigation & Shortcuts Engine
  useEffect(() => {
    const handleKeyDown = (e) => {
      const active = document.activeElement;
      const isTextInput = active?.tagName === 'INPUT' || active?.tagName === 'TEXTAREA';
      const isSelect = active?.tagName === 'SELECT';

      // 1. ESCAPE KEY: Close active modals/drawers first, then expanded row or blur inputs
      if (e.key === 'Escape') {
        if (isScaleModalOpen) { e.preventDefault(); e.stopPropagation(); setIsScaleModalOpen(false); return; }
        if (isEditorOpen) { e.preventDefault(); e.stopPropagation(); setIsEditorOpen(false); setEditingRecipe(null); return; }
        if (inspectedRecipe) { e.preventDefault(); e.stopPropagation(); setInspectedRecipe(null); return; }
        if (isTextInput || isSelect) {
          active.blur();
          if (filteredRecipes.length > 0) {
            tableRowRefs.current[selectedRowIndex || 0]?.focus();
          }
          return;
        }
      }

      // 2. MODAL ACTIVE SHORTCUTS (F2 Save, F3 Scale, F4 Add Item)
      if (isEditorOpen) {
        if (e.key === 'F2') {
          e.preventDefault();
          e.stopPropagation();
          handleSaveRecipe();
          return;
        }
        if (e.key === 'F3') {
          e.preventDefault();
          e.stopPropagation();
          setIsScaleModalOpen(true);
          return;
        }
        if (e.key === 'F4') {
          e.preventDefault();
          e.stopPropagation();
          handleAddIngredientRow();
          return;
        }
        return; // Don't process main page navigation while modal is active
      }

      // 3. F7 or Alt+N: NEW RECIPE (Captures unconditionally on /recipes)
      if (e.key === 'F7' || (e.altKey && e.key.toLowerCase() === 'n')) {
        e.preventDefault();
        e.stopPropagation();
        handleCreateNewRecipe();
        return;
      }

      // 4. SUITE TABS DIRECT NUMERIC SHORTCUTS (1 - 6)
      if (!isTextInput && ['1', '2', '3', '4', '5', '6'].includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tabIdx = parseInt(e.key, 10) - 1;
        if (SUITE_TABS[tabIdx]) {
          e.preventDefault();
          e.stopPropagation();
          setMainTab(SUITE_TABS[tabIdx].id);
          suiteTabRefs.current[tabIdx]?.focus();
          return;
        }
      }

      // 5. SEARCH SHORTCUT ('/') -> focus TopHeader central search on desktop, or mobile search input
      if (!isTextInput && e.key === '/') {
        e.preventDefault();
        e.stopPropagation();
        if (mainTab !== 'recipes') setMainTab('recipes');
        setTimeout(() => {
          const central = document.getElementById('top-recipes-search-input');
          if (central && central.offsetParent !== null) {
            central.focus();
            central.select?.();
          } else {
            searchInputRef.current?.focus();
            searchInputRef.current?.select?.();
          }
        }, 20);
        return;
      }

      // 6. 4-DIRECTIONAL ARROW KEY FOCUS NAVIGATION ACROSS HERO BUTTONS & TABLE
      const isNewRecipeBtn = active === newRecipeBtnRef.current;
      const suiteTabIdx = suiteTabRefs.current.findIndex(el => el === active);
      const filterTabIdx = filterTabRefs.current.findIndex(el => el === active);
      const isSearchInput = active === searchInputRef.current;
      const isCategorySelect = active === categorySelectRef.current;
      const tableRowIdx = tableRowRefs.current.findIndex(el => el === active);

      // --- ZONE 1: TOP HEADER BUTTON (New Recipe) ---
      if (isNewRecipeBtn) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          const activeIdx = SUITE_TABS.findIndex(t => t.id === mainTab);
          suiteTabRefs.current[activeIdx >= 0 ? activeIdx : 0]?.focus();
          return;
        }
        return;
      }

      // --- ZONE 2: SUITE TABS (1-6) ---
      if (suiteTabIdx !== -1) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const nextIdx = (suiteTabIdx + 1) % SUITE_TABS.length;
          suiteTabRefs.current[nextIdx]?.focus();
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prevIdx = (suiteTabIdx - 1 + SUITE_TABS.length) % SUITE_TABS.length;
          suiteTabRefs.current[prevIdx]?.focus();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          newRecipeBtnRef.current?.focus();
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (mainTab === 'recipes') {
            if (suiteTabIdx <= 2) {
              const activeFiltIdx = FILTER_TABS.findIndex(f => f.id === activeRecipeFilter);
              filterTabRefs.current[activeFiltIdx >= 0 ? activeFiltIdx : 0]?.focus();
            } else {
              const topSearch = document.getElementById('top-recipes-search-input');
              if (topSearch && topSearch.offsetParent !== null) {
                topSearch.focus();
              } else if (searchInputRef.current && searchInputRef.current.offsetParent !== null) {
                searchInputRef.current.focus();
              } else {
                categorySelectRef.current?.focus();
              }
            }
          }
          return;
        }
        return;
      }

      // --- ZONE 3: FILTER BUTTONS, SEARCH INPUT, CATEGORY SELECT ---
      if (filterTabIdx !== -1 || isSearchInput || isCategorySelect) {
        // Special case: inside Search Input
        if (isSearchInput) {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            active.blur();
            setSelectedRowIndex(0);
            tableRowRefs.current[0]?.focus();
            return;
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            active.blur();
            suiteTabRefs.current[0]?.focus();
            return;
          }
          if (e.key === 'ArrowLeft' && (!searchInputRef.current.value || searchInputRef.current.selectionStart === 0)) {
            e.preventDefault();
            filterTabRefs.current[FILTER_TABS.length - 1]?.focus();
            return;
          }
          if (e.key === 'ArrowRight' && (!searchInputRef.current.value || searchInputRef.current.selectionEnd === searchInputRef.current.value.length)) {
            e.preventDefault();
            categorySelectRef.current?.focus();
            return;
          }
          if (e.key === 'Enter') {
            e.preventDefault();
            active.blur();
            setSelectedRowIndex(0);
            tableRowRefs.current[0]?.focus();
            return;
          }
          return; // Let native text navigation occur inside input
        }

        const filterElements = [
          ...filterTabRefs.current.slice(0, FILTER_TABS.length),
          searchInputRef.current,
          categorySelectRef.current
        ].filter(el => el && el.offsetParent !== null);
        const currentIdx = Math.max(0, filterElements.indexOf(active));

        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const nextIdx = (currentIdx + 1) % filterElements.length;
          filterElements[nextIdx]?.focus();
          return;
        }
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prevIdx = (currentIdx - 1 + filterElements.length) % filterElements.length;
          filterElements[prevIdx]?.focus();
          return;
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          const activeIdx = SUITE_TABS.findIndex(t => t.id === mainTab);
          suiteTabRefs.current[activeIdx >= 0 ? activeIdx : 0]?.focus();
          return;
        }
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (filteredRecipes.length > 0) {
            setSelectedRowIndex(0);
            tableRowRefs.current[0]?.focus();
            tableRowRefs.current[0]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          return;
        }
        return;
      }

      // --- ZONE 4: RECIPE TABLE ROWS ---
      if (mainTab === 'recipes' && !isTextInput && !isSelect) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedRowIndex(prev => {
            const next = Math.min(prev + 1, Math.max(0, filteredRecipes.length - 1));
            tableRowRefs.current[next]?.focus();
            tableRowRefs.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            if (inspectedRecipe && filteredRecipes[next]) {
              setInspectedRecipe(filteredRecipes[next]);
            }
            return next;
          });
          return;
        }

        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (selectedRowIndex === 0) {
            // Jump from top row back to Filter bar or TopHeader search
            filterTabRefs.current[0]?.focus();
            return;
          }
          setSelectedRowIndex(prev => {
            const next = Math.max(0, prev - 1);
            tableRowRefs.current[next]?.focus();
            tableRowRefs.current[next]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            if (inspectedRecipe && filteredRecipes[next]) {
              setInspectedRecipe(filteredRecipes[next]);
            }
            return next;
          });
          return;
        }

        if (e.key === 'ArrowRight' && filteredRecipes[selectedRowIndex]) {
          e.preventDefault();
          const targetRecipe = filteredRecipes[selectedRowIndex];
          if (inspectedRecipe?.id === targetRecipe.id) {
            handleEditRecipe(targetRecipe);
          } else {
            setInspectedRecipe(targetRecipe);
          }
          return;
        }

        if (e.key === 'ArrowLeft') {
          if (inspectedRecipe) {
            e.preventDefault();
            setInspectedRecipe(null);
          } else {
            e.preventDefault();
            filterTabRefs.current[0]?.focus();
          }
          return;
        }

        if (e.key === 'Enter' && filteredRecipes[selectedRowIndex]) {
          e.preventDefault();
          const targetRecipe = filteredRecipes[selectedRowIndex];
          if (inspectedRecipe?.id === targetRecipe.id) {
            handleEditRecipe(targetRecipe);
          } else {
            setInspectedRecipe(targetRecipe);
          }
          return;
        }

        if (e.key === ' ' && filteredRecipes[selectedRowIndex]) {
          e.preventDefault();
          const targetRecipe = filteredRecipes[selectedRowIndex];
          setInspectedRecipe(prev => prev?.id === targetRecipe.id ? null : targetRecipe);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [
    isEditorOpen,
    isScaleModalOpen,
    editingRecipe,
    recipes,
    inventoryItems,
    inspectedRecipe,
    filteredRecipes,
    selectedRowIndex,
    mainTab,
    activeRecipeFilter,
    SUITE_TABS,
    FILTER_TABS
  ]);

  // Open Create Recipe
  const handleCreateNewRecipe = () => {
    const newRecipe = {
      id: `REC-${Date.now().toString().slice(-4)}`,
      dishName: '',
      linkedMenuItemCode: '',
      category: 'Main Course',
      isSubRecipe: false,
      version: 1,
      status: 'active',
      standardPortionSize: '1 Portion',
      yield: 1,
      yieldUnit: 'portion',
      preparationNotes: '',
      targetFoodCostPercent: 30,
      sellingPrice: 0,
      createdBy: user?.name || 'Chef',
      updatedAt: new Date().toISOString(),
      ingredients: [
        {
          ingredientId: culinaryInventoryItems[0]?.id || inventoryItems[0]?.id || 1,
          name: culinaryInventoryItems[0]?.name || inventoryItems[0]?.name || 'Fresh Tomato',
          quantity: 0.1,
          unit: culinaryInventoryItems[0]?.unit || 'kg',
          wastagePercent: 0,
          isSubRecipe: false
        }
      ]
    };
    setEditingRecipe(newRecipe);
    setIsEditorOpen(true);
  };

  // Open Edit Recipe
  const handleEditRecipe = (recipe) => {
    setEditingRecipe(JSON.parse(JSON.stringify(recipe)));
    setIsEditorOpen(true);
  };

  // Duplicate Recipe
  const handleDuplicateRecipe = (recipe) => {
    const dup = {
      ...JSON.parse(JSON.stringify(recipe)),
      id: `REC-${Date.now().toString().slice(-4)}`,
      dishName: `${recipe.dishName} (Copy)`,
      linkedMenuItemCode: '',
      version: 1,
      updatedAt: new Date().toISOString()
    };
    updateRecipes([dup, ...recipes], `DUPLICATE_RECIPE`);
    notify?.(`Recipe duplicated as "${dup.dishName}"`, 'success');
  };

  // Archive / Restore Recipe
  const handleToggleArchive = (recipe) => {
    const nextStatus = recipe.status === 'archived' ? 'active' : 'archived';
    const updated = recipes.map(r => r.id === recipe.id ? { ...r, status: nextStatus, updatedAt: new Date().toISOString() } : r);
    updateRecipes(updated, `ARCHIVE_TOGGLE_${nextStatus.toUpperCase()}`);
    notify?.(`Recipe "${recipe.dishName}" is now ${nextStatus}`, 'info');
  };

  // Save Recipe Draft
  const handleSaveRecipe = () => {
    if (!editingRecipe.dishName.trim()) {
      notify?.('Please enter a dish name', 'error');
      return;
    }

    if (!editingRecipe.ingredients || editingRecipe.ingredients.length === 0) {
      notify?.('Please add at least one ingredient', 'error');
      return;
    }

    const validation = validateRecipeCostings(editingRecipe.ingredients, inventoryItems);
    if (!validation.isValid && editingRecipe.status === 'active') {
      notify?.(validation.errors[0], 'warning');
    }

    const exists = recipes.some(r => r.id === editingRecipe.id);
    const finalized = {
      ...editingRecipe,
      version: exists ? (Number(editingRecipe.version || 1) + 1) : 1,
      updatedAt: new Date().toISOString()
    };

    let nextList = [];
    if (exists) {
      nextList = recipes.map(r => r.id === finalized.id ? finalized : r);
    } else {
      nextList = [finalized, ...recipes];
    }

    updateRecipes(nextList, exists ? 'EDIT_RECIPE' : 'CREATE_RECIPE');
    setIsEditorOpen(false);
    setEditingRecipe(null);
    notify?.(`Recipe "${finalized.dishName}" (v${finalized.version}) saved successfully!`, 'success');
  };

  // Add Ingredient Row to Draft
  const handleAddIngredientRow = () => {
    if (!editingRecipe) return;
    const defaultItem = culinaryInventoryItems[0] || inventoryItems[0];
    const newRow = {
      ingredientId: defaultItem?.id || 1,
      name: defaultItem?.name || 'Fresh Tomato',
      quantity: 0.05,
      unit: defaultItem?.unit || 'kg',
      wastagePercent: 0,
      isSubRecipe: false
    };
    setEditingRecipe(prev => ({
      ...prev,
      ingredients: [...(prev.ingredients || []), newRow]
    }));
  };

  // Remove Ingredient Row
  const handleRemoveIngredientRow = (index) => {
    setEditingRecipe(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, idx) => idx !== index)
    }));
  };

  // Update Ingredient Row
  const handleUpdateIngredientRow = (index, field, value) => {
    setEditingRecipe(prev => {
      const nextIngs = [...prev.ingredients];
      const target = { ...nextIngs[index], [field]: value };

      if (field === 'isSubRecipe') {
        if (value === true) {
          const firstSub = recipes.find(r => r.isSubRecipe && r.id !== prev.id);
          target.isSubRecipe = true;
          target.subRecipeId = firstSub?.id || '';
          target.name = firstSub?.dishName || 'Sub-Recipe';
          target.unit = 'portion';
        } else {
          target.isSubRecipe = false;
          delete target.subRecipeId;
          const firstInv = inventoryItems[0];
          target.ingredientId = firstInv?.id || 1;
          target.name = firstInv?.name || 'Raw Material';
          target.unit = firstInv?.unit || 'kg';
        }
      }

      if (field === 'ingredientId' && !target.isSubRecipe) {
        const inv = inventoryItems.find(i => String(i.id) === String(value));
        if (inv) {
          target.name = inv.name;
          target.unit = inv.unit;
        }
      }

      if (field === 'subRecipeId' && target.isSubRecipe) {
        if (hasCircularDependency(prev.id, value, recipes)) {
          notify?.('Cannot select this sub-recipe: Circular dependency detected!', 'error');
          return prev;
        }
        const sub = recipes.find(r => String(r.id) === String(value));
        if (sub) {
          target.name = sub.dishName;
        }
      }

      nextIngs[index] = target;
      return { ...prev, ingredients: nextIngs };
    });
  };

  // Apply Batch Scaling (F3)
  const handleApplyScaling = () => {
    if (!editingRecipe || Number(scaleTargetYield) <= 0) return;
    const baseYield = Math.max(1, Number(editingRecipe.yield || 1));
    const scaledIngredients = scaleRecipeIngredients(editingRecipe.ingredients, baseYield, scaleTargetYield);
    setEditingRecipe(prev => ({
      ...prev,
      yield: Number(scaleTargetYield),
      ingredients: scaledIngredients
    }));
    setIsScaleModalOpen(false);
    notify?.(`Scaled recipe to ${scaleTargetYield} portions`, 'info');
  };

  // Current Live Cost Summary for the open editor
  const editorCostSummary = useMemo(() => {
    if (!editingRecipe) return null;
    return calculateRecipeCostSummary({
      recipe: editingRecipe,
      inventoryItems,
      allRecipes: recipes,
      method: costMethod,
      targetFoodCostPercent: editingRecipe.targetFoodCostPercent || 30,
      currentMenuPrice: editingRecipe.sellingPrice
    });
  }, [editingRecipe, inventoryItems, recipes, costMethod]);

  // Handle Log Wastage Submit (Culinary items only)
  const handleLogWastageSubmit = (e) => {
    e.preventDefault();
    const itemId = wasteItemCode || culinaryInventoryItems[0]?.id;
    if (!itemId) {
      notify?.('Please select a kitchen ingredient', 'error');
      return;
    }
    const res = recordWastageEntry({
      ingredientId: itemId,
      quantity: Number(wasteQty) || 1,
      unit: wasteUnit,
      reason: wasteReason,
      enteredBy: user?.name || 'Head Chef',
      notes: wasteNotes,
      inventoryItems,
      updateInventoryCallback: (newInv) => setInventoryItems(newInv)
    });

    if (res.success) {
      notify?.(`Wastage of ${wasteQty} ${wasteUnit} logged & deducted from stock (Loss: ₹${res.wastageRecord.totalLoss})`, 'info');
      setWastageLogs(JSON.parse(localStorage.getItem(WASTAGE_LOGS_KEY) || '[]'));
      setWasteNotes('');
      setWasteQty(1);
    }
  };

  // Handle Record Production Batch Submit
  const handleRecordProductionBatch = (e) => {
    e.preventDefault();
    const recId = batchRecipeId || recipes.find(r => r.isSubRecipe)?.id || recipes[0]?.id;
    if (!recId) {
      notify?.('Please select a recipe for production', 'error');
      return;
    }
    const res = recordProductionBatch({
      recipeId: recId,
      plannedYield: Number(batchPlannedYield) || 1,
      actualYield: Number(batchActualYield) || 1,
      producedBy: user?.name || 'Sous Chef',
      notes: batchNotes,
      allRecipes: recipes,
      inventoryItems,
      updateInventoryCallback: (newInv) => setInventoryItems(newInv)
    });

    if (res.success) {
      notify?.(`Prep batch for "${res.batchLog.recipeName}" saved & ingredients deducted (Cost: ₹${res.batchLog.totalCost})`, 'success');
      setProductionLogs(JSON.parse(localStorage.getItem(PRODUCTION_LOGS_KEY) || '[]'));
      setStockMovements(JSON.parse(localStorage.getItem(STOCK_MOVEMENTS_KEY) || '[]'));
      setBatchNotes('');
    }
  };

  // Theoretical vs Actual Report Data (Culinary items only)
  const varianceReport = useMemo(() => {
    return calculateTheoreticalVsActual({ inventoryItems: culinaryInventoryItems, stockMovements, wastageLogs });
  }, [culinaryInventoryItems, stockMovements, wastageLogs]);

  // Dynamic Top Margin Dish
  const topMarginDish = useMemo(() => {
    let best = null;
    for (const r of recipes) {
      if (r.status === 'archived' || !Number(r.sellingPrice)) continue;
      const sum = calculateRecipeCostSummary({
        recipe: r,
        inventoryItems,
        allRecipes: recipes,
        method: costMethod,
        targetFoodCostPercent: r.targetFoodCostPercent || 30,
        currentMenuPrice: r.sellingPrice
      });
      if (!best || sum.grossMarginPercent > best.grossMarginPercent) {
        best = { name: r.dishName, grossMarginPercent: sum.grossMarginPercent, grossMargin: sum.grossMargin };
      }
    }
    return best;
  }, [recipes, inventoryItems, costMethod]);

  // Real Recipe-Based Prep Calculator Materials
  const prepMaterialsPreview = useMemo(() => {
    const targetRec = recipes.find(r => String(r.id) === String(prepRecipeId)) || recipes[0];
    if (!targetRec) return { recipe: null, rows: [] };
    const expanded = expandRecipeToRawMaterials(targetRec.id, Number(prepPortions) || 1, recipes);
    const mergedMap = new Map();
    for (const rm of expanded) {
      const key = String(rm.ingredientId || rm.name).toLowerCase();
      const inv =
        culinaryInventoryItems.find(i => String(i.id) === String(rm.ingredientId)) ||
        culinaryInventoryItems.find(i => String(i.name || '').toLowerCase() === String(rm.name || '').toLowerCase());
      const invUnit = inv?.unit || rm.unit;
      const qtyInInvUnit = convertQuantity(rm.grossQuantity, rm.unit, invUnit);
      const prev = mergedMap.get(key) || {
        name: inv?.name || rm.name,
        required: 0,
        unit: invUnit,
        available: Number(inv?.currentStock || 0)
      };
      prev.required = roundDecimal(prev.required + qtyInInvUnit, 3);
      mergedMap.set(key, prev);
    }
    return { recipe: targetRec, rows: Array.from(mergedMap.values()) };
  }, [recipes, prepRecipeId, prepPortions, culinaryInventoryItems]);

  // Reorder suggestions grouped by vendor (Culinary items, with SKU preserved)
  const reorderSuggestions = useMemo(() => {
    const groups = getReorderSuggestionsByVendor(culinaryInventoryItems);
    return groups.map(grp => ({
      ...grp,
      items: grp.items.map(it => {
        const full = culinaryInventoryItems.find(ci => String(ci.id) === String(it.id));
        return { ...it, sku: full?.sku || '' };
      })
    }));
  }, [culinaryInventoryItems]);

  // CSV Export utility
  const handleExportCSV = (filename, headers, rows) => {
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(val => `"${String(val ?? '').replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `${filename}-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify?.(`Report exported as ${filename}.csv`, 'success');
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 lg:h-[calc(100vh-5rem)] lg:overflow-hidden bg-slate-50 text-slate-800">
      {/* TOP COMMAND HEADER */}
      <div className="bg-white border-b border-slate-200 px-5 py-3 shrink-0 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold shadow-2xs">
            <ChefHat className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">Kitchen Recipes &amp; Costing</h1>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                Menu Cost &amp; Stock Sync
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Dish ingredients, making cost, profit margin &amp; automatic POS stock deduction
            </p>
          </div>
        </div>

        {/* Action Buttons (F7 New Recipe) */}
        <div className="flex items-center gap-2.5">
          <button
            ref={newRecipeBtnRef}
            onClick={handleCreateNewRecipe}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl transition shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="w-4 h-4" />
            <span className="text-xs">New Recipe</span>
            <span className="px-1.5 py-0.5 text-[10px] bg-blue-700 text-blue-100 rounded font-mono font-bold">
              F7
            </span>
          </button>
        </div>
      </div>

      {/* TOP 6 SUITE TABS */}
      <div className="bg-white border-b border-slate-200 px-5 py-2 shrink-0 flex items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2 overflow-x-auto text-xs py-0.5">
          {SUITE_TABS.map((tab, idx) => {
            const isActive = mainTab === tab.id;
            const count = tab.countKey === 'recipes' ? recipes.length
              : tab.countKey === 'movements' ? deductionLogs.length
              : tab.countKey === 'production' ? productionLogs.length
              : tab.countKey === 'wastage' ? wastageLogs.length
              : tab.countKey === 'reorders' ? reorderSuggestions.reduce((s, g) => s + g.itemCount, 0)
              : undefined;

            return (
              <button
                key={tab.id}
                ref={el => suiteTabRefs.current[idx] = el}
                onClick={() => setMainTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <tab.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : tab.iconColor || 'text-slate-500'}`} />
                <span className="text-xs tracking-tight">{tab.label}</span>

                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isActive ? 'bg-blue-800/60 text-blue-100' : 'bg-slate-200/80 text-slate-600'
                }`}>
                  [{tab.hotkey}]
                </span>

                {count !== undefined && count > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wide ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : tab.id === 'alerts'
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : tab.badgeClass || 'bg-slate-100 text-slate-700'
                  }`}>
                    {tab.id === 'alerts' ? `${count} low` : count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
       * TAB 1: RECIPES CATALOG VIEW
       * ========================================================================= */}
      {mainTab === 'recipes' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* FILTER CONTROLS (Search handled centrally in TopHeader on desktop) */}
          <div className="px-5 py-2.5 shrink-0 flex flex-wrap items-center justify-between gap-3 bg-slate-100/70 border-b border-slate-200">
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs shadow-2xs">
              {FILTER_TABS.map((filter, idx) => {
                const isActive = activeRecipeFilter === filter.id;
                const FilterIcon = filter.icon;
                return (
                  <button
                    key={filter.id}
                    ref={el => filterTabRefs.current[idx] = el}
                    onClick={() => setActiveRecipeFilter(filter.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 ${
                      isActive
                        ? filter.activeClass
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {FilterIcon && <FilterIcon className="w-3.5 h-3.5 shrink-0" />}
                    <span>{filter.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Mobile-only Search Input (desktop uses central TopHeader search) */}
              <div className="relative lg:hidden w-52">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search dish or code..."
                  value={searchQuery}
                  onChange={(e) => updateSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-6 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                />
              </div>

              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg">
                  <span>Search: &ldquo;{searchQuery}&rdquo;</span>
                  <button
                    type="button"
                    onClick={() => updateSearchQuery('')}
                    className="text-blue-500 hover:text-blue-800 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <select
                ref={categorySelectRef}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs py-1.5 px-3 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat === 'ALL' ? 'All Categories' : cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* MAIN RECIPE DATA TABLE */}
          <div className="flex-1 overflow-auto p-3 min-h-0">
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 pl-2.5 pr-1.5 w-8 text-center"></th>
                    <th className="py-2.5 px-2">Dish Name</th>
                    <th className="py-2.5 px-2 whitespace-nowrap">Code</th>
                    <th className="py-2.5 px-2 whitespace-nowrap">Category</th>
                    <th className="py-2.5 px-2 whitespace-nowrap">Servings</th>
                    <th className="py-2.5 px-2 text-right whitespace-nowrap">Making Cost</th>
                    {!isChefOnly && <th className="py-2.5 px-2 text-right whitespace-nowrap">Menu Price</th>}
                    {!isChefOnly && <th className="py-2.5 px-2 text-center whitespace-nowrap">Cost %</th>}
                    {!isChefOnly && <th className="py-2.5 px-2 text-right whitespace-nowrap">Profit</th>}
                    <th className="py-2.5 px-2 text-center whitespace-nowrap">Status</th>
                    <th className="py-2.5 px-2 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecipes.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="py-12 text-center text-slate-400">
                        <BookOpen className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                        <p className="font-semibold text-slate-600">No recipes found matching your filters</p>
                        <p className="text-xs text-slate-400">Click "New Recipe" to create a new dish recipe.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredRecipes.map((r, idx) => {
                      const isSelected = idx === selectedRowIndex;
                      const isInspected = inspectedRecipe?.id === r.id;
                      const cost = calculateRecipeCostSummary({
                        recipe: r,
                        inventoryItems,
                        allRecipes: recipes,
                        method: costMethod,
                        targetFoodCostPercent: r.targetFoodCostPercent || 30,
                        currentMenuPrice: r.sellingPrice
                      });

                      return (
                        <React.Fragment key={r.id}>
                          <tr
                            ref={el => tableRowRefs.current[idx] = el}
                            tabIndex={0}
                            role="row"
                            aria-selected={isSelected}
                            onClick={() => {
                              setSelectedRowIndex(idx);
                              if (inspectedRecipe) setInspectedRecipe(r);
                            }}
                            onDoubleClick={() => handleEditRecipe(r)}
                            onFocus={() => {
                              setSelectedRowIndex(idx);
                              if (inspectedRecipe) setInspectedRecipe(r);
                            }}
                            className={`cursor-pointer outline-hidden transition-all ${
                              isSelected
                                ? 'bg-blue-50/90 ring-2 ring-blue-500 ring-inset border-l-4 border-l-blue-600 font-semibold text-slate-900 shadow-xs'
                                : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <td className="py-2.5 pl-2.5 pr-1.5 text-center">
                              <button
                                title="View Recipe Ingredients & Cost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInspectedRecipe(isInspected ? null : r);
                                }}
                                className={`p-1 rounded-lg border transition cursor-pointer ${
                                  isInspected
                                    ? 'bg-blue-600 border-blue-600 text-white'
                                    : 'border-slate-200 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600'
                                }`}
                              >
                                {isInspected ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                              </button>
                            </td>

                            <td className="py-2.5 px-2 max-w-[230px]">
                              <div className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                                <span className="truncate">{r.dishName}</span>
                                {r.isSubRecipe && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold whitespace-nowrap">
                                    Base Gravy
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-400 font-mono">v{r.version || 1}</span>
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {r.ingredients?.length || 0} items • {r.preparationNotes || 'No notes'}
                              </div>
                            </td>

                            <td className="py-2.5 px-2 font-mono font-bold text-slate-600 whitespace-nowrap">
                              {r.linkedMenuItemCode || '—'}
                            </td>

                            <td className="py-2.5 px-2 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium whitespace-nowrap">
                                {r.category || 'General'}
                              </span>
                            </td>

                            <td className="py-2.5 px-2 text-slate-700 font-medium whitespace-nowrap">
                              {r.yield || 1} {r.yieldUnit || 'portion'}
                            </td>

                            <td className="py-2.5 px-2 text-right font-bold text-slate-900 whitespace-nowrap">
                              ₹{cost.costPerPortion}
                            </td>

                            {!isChefOnly && (
                              <td className="py-2.5 px-2 text-right text-slate-800 font-medium whitespace-nowrap">
                                {r.sellingPrice ? `₹${r.sellingPrice}` : 'Internal'}
                              </td>
                            )}

                            {!isChefOnly && (
                              <td className="py-2.5 px-2 text-center whitespace-nowrap">
                                {r.sellingPrice > 0 ? (
                                  <span
                                    className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                                      cost.isOverCostThreshold
                                        ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                        : cost.actualFoodCostPercent <= 28
                                        ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                        : 'bg-amber-100 text-amber-700 border border-amber-200'
                                    }`}
                                  >
                                    {cost.actualFoodCostPercent}%
                                  </span>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                            )}

                            {!isChefOnly && (
                              <td className="py-2.5 px-2 text-right font-medium whitespace-nowrap">
                                {r.sellingPrice > 0 ? (
                                  <span className="text-emerald-700 font-bold">
                                    ₹{cost.grossMargin} ({cost.grossMarginPercent}%)
                                  </span>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                            )}

                            <td className="py-2.5 px-2 text-center whitespace-nowrap">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                r.status === 'archived'
                                  ? 'bg-slate-100 text-slate-500'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}>
                                {r.status === 'archived' ? 'Archived' : 'Active'}
                              </span>
                            </td>

                            <td className="py-2.5 px-2 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  title="Edit Recipe"
                                  onClick={(e) => { e.stopPropagation(); handleEditRecipe(r); }}
                                  className="px-2 py-1 text-[11px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition flex items-center gap-1 cursor-pointer"
                                >
                                  <Edit2 className="w-3 h-3" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  title="Duplicate Recipe"
                                  onClick={(e) => { e.stopPropagation(); handleDuplicateRecipe(r); }}
                                  className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition cursor-pointer"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  title={r.status === 'archived' ? 'Restore Recipe' : 'Archive Recipe'}
                                  onClick={(e) => { e.stopPropagation(); handleToggleArchive(r); }}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                >
                                  {r.status === 'archived' ? <RotateCcw className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* INLINE EXPANDED BOM DETAILS FOR THIS RECIPE */}
                          {isInspected && (
                            <tr className="bg-slate-50/90 border-b-2 border-blue-200">
                              <td colSpan={11} className="p-4 pl-12">
                                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                                    <div>
                                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                                        <Utensils className="w-4 h-4 text-blue-600" />
                                        Full Recipe BOM (Bill of Materials) • Every Spice & Ingredient
                                      </h4>
                                      <p className="text-[11px] text-slate-500">
                                        Select portion count to see exact grams/ml consumed for single or family servings
                                      </p>
                                    </div>

                                    {/* Quick Portion Selector Buttons */}
                                    <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
                                      <span className="text-slate-500 text-[11px] font-semibold px-2">Calculate for:</span>
                                      {[1, 2, 4, 10, 50].map(pt => (
                                        <button
                                          key={pt}
                                          onClick={() => setInspectedPortions(pt)}
                                          className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                                            inspectedPortions === pt
                                              ? 'bg-blue-600 text-white shadow-xs'
                                              : 'text-slate-700 hover:bg-white'
                                          }`}
                                        >
                                          {pt === 1 ? '1 Person' : pt === 4 ? '4 People (Family)' : `${pt} Portions`}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* INGREDIENT & SPICE BREAKDOWN TABLE */}
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs border-collapse">
                                      <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                                          <th className="py-2 px-3">#</th>
                                          <th className="py-2 px-3">Ingredient / Spice Name</th>
                                          <th className="py-2 px-3">Base Qty (1 Portion)</th>
                                          <th className="py-2 px-3 font-bold text-blue-700">Calculated for {inspectedPortions} People</th>
                                          <th className="py-2 px-3 text-right">Unit Rate</th>
                                          <th className="py-2 px-3 text-right">Total Cost ({inspectedPortions} Portions)</th>
                                          <th className="py-2 px-3 text-right">Available Kitchen Stock</th>
                                          <th className="py-2 px-3 text-center">Stock Status</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {r.ingredients?.map((ing, iIdx) => {
                                          const scaleFactor = Number(inspectedPortions) / Math.max(1, Number(r.yield || 1));
                                          const scaledQty = roundDecimal((Number(ing.quantity) || 0) * scaleFactor, 3);

                                          if (ing.isSubRecipe) {
                                            const subRec = recipes.find(sr => String(sr.id) === String(ing.subRecipeId));
                                            const subCost = subRec
                                              ? calculateRecipeCostSummary({ recipe: subRec, inventoryItems, allRecipes: recipes, method: costMethod }).costPerPortion
                                              : 0;
                                            const rowCost = roundDecimal(scaledQty * subCost, 2);
                                            return (
                                              <tr key={iIdx} className="hover:bg-slate-50/70">
                                                <td className="py-2 px-3 font-mono text-slate-400">{iIdx + 1}</td>
                                                <td className="py-2 px-3 font-semibold text-slate-900">
                                                  {ing.name}
                                                  <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                                                    Sub-Recipe Base
                                                  </span>
                                                </td>
                                                <td className="py-2 px-3 text-slate-600 font-mono">
                                                  {ing.quantity} {ing.unit}
                                                </td>
                                                <td className="py-2 px-3 font-bold text-blue-700 font-mono text-sm">
                                                  {scaledQty} {ing.unit}
                                                </td>
                                                <td className="py-2 px-3 text-right font-mono text-slate-600">
                                                  ₹{subCost}/portion
                                                </td>
                                                <td className="py-2 px-3 text-right font-bold text-slate-900 font-mono">
                                                  ₹{rowCost}
                                                </td>
                                                <td className="py-2 px-3 text-right font-mono text-slate-500">
                                                  Auto-expanded
                                                </td>
                                                <td className="py-2 px-3 text-center">
                                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                    In Stock
                                                  </span>
                                                </td>
                                              </tr>
                                            );
                                          }

                                          const inv =
                                            inventoryItems.find(it => isCulinaryInventoryItem(it) && String(it.id) === String(ing.ingredientId)) ||
                                            inventoryItems.find(it => isCulinaryInventoryItem(it) && String(it.name || '').toLowerCase() === String(ing.name || '').toLowerCase());
                                          const invUnit = inv?.unit || ing.unit;
                                          const convertedQty = convertQuantity(scaledQty, ing.unit, invUnit);
                                          const unitCost = Number(inv?.cost || 0);
                                          const rowCost = roundDecimal(convertedQty * unitCost, 2);
                                          const currentStock = Number(inv?.currentStock || 0);
                                          const isShortage = currentStock < convertedQty;
                                          const formattedScaled = formatCulinaryQuantity(convertedQty, invUnit);

                                          return (
                                            <tr key={iIdx} className="hover:bg-slate-50/70">
                                              <td className="py-2 px-3 font-mono text-slate-400">{iIdx + 1}</td>
                                              <td className="py-2 px-3 font-semibold text-slate-900">
                                                {inv?.name || ing.name}
                                              </td>
                                              <td className="py-2 px-3 text-slate-600 font-mono">
                                                {ing.quantity} {ing.unit}
                                              </td>
                                              <td className="py-2 px-3 font-bold text-blue-700 font-mono text-sm">
                                                {formattedScaled.primary}
                                                {formattedScaled.secondary && (
                                                  <span className="ml-1 text-[10px] font-normal text-slate-500">({formattedScaled.secondary})</span>
                                                )}
                                              </td>
                                              <td className="py-2 px-3 text-right font-mono text-slate-600">
                                                ₹{unitCost}/{invUnit}
                                              </td>
                                              <td className="py-2 px-3 text-right font-bold text-slate-900 font-mono">
                                                ₹{rowCost}
                                              </td>
                                              <td className="py-2 px-3 text-right font-mono">
                                                {currentStock} {invUnit}
                                              </td>
                                              <td className="py-2 px-3 text-center">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                  isShortage
                                                    ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                }`}>
                                                  {isShortage ? 'Low Stock' : 'In Stock'}
                                                </span>
                                              </td>
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>

                                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                    <span>Ingredients auto-deduct from Kitchen Stock when ordered on Restaurant POS / KOT.</span>
                                    <button
                                      type="button"
                                      onClick={() => handleEditRecipe(r)}
                                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                      <span>Edit Recipe Ingredients</span>
                                    </button>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * TAB 2: LIVE DEDUCTIONS — ORDER-LEVEL SUMMARY + SPICE & COST BREAKDOWN
       * ========================================================================= */}
      {mainTab === 'consumption_log' && (
        <div className="flex-1 overflow-auto p-4 space-y-4">
          {/* LIVE KPI SUMMARY STRIP */}
          {(() => {
            const activeLogs = deductionLogs.filter(l => l.status !== 'Reversed');
            const totalSale = roundDecimal(activeLogs.reduce((s, l) => s + Number(l.menuSaleValue || 0), 0), 2);
            const totalCost = roundDecimal(activeLogs.reduce((s, l) => s + Number(l.totalIngredientCost || 0), 0), 2);
            const totalMargin = roundDecimal(totalSale - totalCost, 2);
            const avgMarginPct = totalSale > 0 ? roundDecimal((totalMargin / totalSale) * 100, 1) : 0;

            return (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="text-slate-500 font-semibold mb-1">POS Orders Deducted</div>
                  <div className="text-xl font-bold text-slate-900">{activeLogs.length}</div>
                  <div className="text-[11px] text-indigo-600 font-medium">
                    {stockMovements.filter(m => m.referenceType === 'SALE_ORDER' && !m.isReversed).length} spice/stock entries
                  </div>
                </div>

                {!isChefOnly && (
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="text-slate-500 font-semibold mb-1">Menu Sale Value</div>
                    <div className="text-xl font-bold text-slate-900">₹{totalSale.toLocaleString('en-IN')}</div>
                    <div className="text-[11px] text-slate-400">Live POS order revenue</div>
                  </div>
                )}

                <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="text-slate-500 font-semibold mb-1">Ingredient & Spice Cost</div>
                  <div className="text-xl font-bold text-amber-600">₹{totalCost.toLocaleString('en-IN')}</div>
                  <div className="text-[11px] text-slate-400">Exact BOM consumption budget</div>
                </div>

                {!isChefOnly && (
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="text-slate-500 font-semibold mb-1">Net Kitchen Margin</div>
                    <div className="text-xl font-bold text-emerald-700">
                      ₹{totalMargin.toLocaleString('en-IN')} <span className="text-xs font-bold">({avgMarginPct}%)</span>
                    </div>
                    <div className="text-[11px] text-emerald-600">After raw material cost</div>
                  </div>
                )}
              </div>
            );
          })()}

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
            {/* HEADER + VIEW TOGGLE PILLS + EXPORT */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-indigo-600" />
                  Live POS Order Deductions & Spice Costing Breakdown
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time order-wise raw material deductions, menu sale vs spice cost, and exact kitchen margins
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* 1-Click View Mode Toggle Pill */}
                <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setDeductionViewMode('orders')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      deductionViewMode === 'orders'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>Order Summary View</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      deductionViewMode === 'orders' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {deductionLogs.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeductionViewMode('raw_materials')}
                    className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      deductionViewMode === 'raw_materials'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>All Raw Material Logs</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                      deductionViewMode === 'raw_materials' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {stockMovements.length}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (deductionViewMode === 'orders') {
                      const headers = ['Deduction ID', 'Timestamp', 'Order ID', 'Table / Target', 'Dishes Ordered', 'Menu Sale (Rs)', 'Ingredient Cost (Rs)', 'Net Margin (Rs)', 'Margin %', 'Status'];
                      const rows = deductionLogs.map(l => [
                        l.id,
                        formatOrderTimestamp(l.timestamp),
                        l.orderId,
                        l.target,
                        l.dishesSummary,
                        l.menuSaleValue,
                        l.totalIngredientCost,
                        l.netMarginAmount,
                        `${l.netMarginPercent}%`,
                        l.status
                      ]);
                      handleExportCSV('live-order-deductions', headers, rows);
                    } else {
                      const headers = ['Movement ID', 'Ref ID / Order', 'Target', 'Ingredient Name', 'Qty Deducted', 'Unit', 'Cost (Rs)', 'Prev Stock', 'New Stock', 'User / System', 'Date Time'];
                      const rows = stockMovements.map(m => [m.id, m.referenceId, m.target || '', m.name, m.quantityDeducted, m.unit, m.ingredientCost || 0, m.previousStock, m.newStock, m.user, m.timestamp]);
                      handleExportCSV('live-spice-consumption-audit', headers, rows);
                    }
                  }}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
              </div>
            </div>

            {/* VIEW 1: ORDER-LEVEL SUMMARY TABLE (NEWEST FIRST) */}
            {deductionViewMode === 'orders' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Table / Target & Pax</th>
                      <th className="py-2.5 px-3">Dish & Quantity Ordered</th>
                      {!isChefOnly && <th className="py-2.5 px-3 text-right">Menu Sale Value</th>}
                      <th className="py-2.5 px-3 text-right">Ingredient / Spice Cost</th>
                      {!isChefOnly && <th className="py-2.5 px-3 text-center">Net Kitchen Margin</th>}
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {deductionLogs.length === 0 ? (
                      <tr>
                        <td colSpan={isChefOnly ? 6 : 8} className="py-12 text-center text-slate-400">
                          <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="font-semibold text-slate-600">No POS order deductions recorded yet</p>
                          <p className="text-xs text-slate-400">
                            Place an order in Restaurant POS (e.g. Pasta on Table 6) or simulate an order in Recipes & BOM to inspect spice & cost breakdowns.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      deductionLogs.map((log, rowIdx) => {
                        const isExpanded = expandedDeductionId === log.id;
                        const isRowSelected = selectedDeductionRowIdx === rowIdx;
                        const isReversed = log.status === 'Reversed';
                        const ingCount = Array.isArray(log.ingredients) ? log.ingredients.length : 0;

                        return (
                          <React.Fragment key={log.id}>
                            <tr
                              id={`deduction-order-row-${rowIdx}`}
                              tabIndex={0}
                              onClick={() => {
                                setSelectedDeductionRowIdx(rowIdx);
                                setExpandedDeductionId(prev => (prev === log.id ? null : log.id));
                              }}
                              onFocus={() => setSelectedDeductionRowIdx(rowIdx)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setExpandedDeductionId(prev => (prev === log.id ? null : log.id));
                                } else if (e.key === 'ArrowDown') {
                                  e.preventDefault();
                                  const nextEl = document.getElementById(`deduction-order-row-${Math.min(deductionLogs.length - 1, rowIdx + 1)}`);
                                  nextEl?.focus();
                                } else if (e.key === 'ArrowUp') {
                                  e.preventDefault();
                                  const prevEl = document.getElementById(`deduction-order-row-${Math.max(0, rowIdx - 1)}`);
                                  prevEl?.focus();
                                }
                              }}
                              className={`cursor-pointer outline-hidden transition-all ${
                                isExpanded
                                  ? 'bg-indigo-50/70 border-l-4 border-l-indigo-600'
                                  : isRowSelected
                                  ? 'bg-blue-50/40 hover:bg-slate-50'
                                  : 'hover:bg-slate-50'
                              }`}
                            >
                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="font-mono font-semibold text-slate-800 text-[11px]">
                                  {formatOrderTimestamp(log.timestamp)}
                                </div>
                                <div className="font-mono text-[10px] text-slate-400">
                                  {log.orderId} {log.kotId && log.kotId !== log.orderId ? `• ${log.kotId}` : ''}
                                </div>
                              </td>

                              <td className="py-3 px-3">
                                <div className="font-bold text-slate-900">{log.target || 'POS Order'}</div>
                                <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                                  <span className="px-1.5 py-0.2 rounded bg-slate-100 border border-slate-200 font-medium text-slate-600">
                                    {log.triggerAction || 'POS Order'}
                                  </span>
                                  <span>• {log.user || 'Captain'}</span>
                                </div>
                              </td>

                              <td className="py-3 px-3">
                                <div className="font-semibold text-slate-900">{log.dishesSummary || 'POS Order Items'}</div>
                                <div className="text-[11px] text-slate-500">
                                  {ingCount} kitchen spices & raw materials consumed
                                </div>
                              </td>

                              {!isChefOnly && (
                                <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                                  ₹{Number(log.menuSaleValue || 0).toFixed(2)}
                                </td>
                              )}

                              <td className="py-3 px-3 text-right font-mono font-bold text-amber-700">
                                ₹{Number(log.totalIngredientCost || 0).toFixed(2)}
                              </td>

                              {!isChefOnly && (
                                <td className="py-3 px-3 text-center">
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono ${
                                    Number(log.netMarginPercent || 0) >= 60
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : Number(log.netMarginPercent || 0) >= 40
                                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}>
                                    {Number(log.netMarginPercent || 0)}%
                                    <span className="text-[10px] font-normal opacity-80">
                                      (₹{Number(log.netMarginAmount || 0).toFixed(0)})
                                    </span>
                                  </span>
                                </td>
                              )}

                              <td className="py-3 px-3 text-center">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  isReversed
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}>
                                  <CheckCircle2 className="w-3 h-3" />
                                  {isReversed ? 'Reversed' : 'Deducted from Stock'}
                                </span>
                              </td>

                              <td className="py-3 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedDeductionId(prev => (prev === log.id ? null : log.id));
                                  }}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                                    isExpanded
                                      ? 'bg-indigo-600 text-white shadow-xs'
                                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
                                  }`}
                                >
                                  {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                                  <span>{isExpanded ? 'Hide Spices & Cost' : 'View Spices & Cost'}</span>
                                </button>
                              </td>
                            </tr>

                            {/* EXPANDABLE SPICE & INGREDIENT COST BREAKDOWN DRAWER */}
                            {isExpanded && (
                              <tr className="bg-slate-50/90 border-b-2 border-indigo-200">
                                <td colSpan={isChefOnly ? 6 : 8} className="p-4 pl-8">
                                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3 animate-in fade-in duration-150">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                                      <div>
                                        <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                                          <Utensils className="w-3.5 h-3.5 text-indigo-600" />
                                          Spice & Raw Material Breakdown • {log.target}
                                        </h4>
                                        <p className="text-[11px] text-slate-500">
                                          Dishes: <span className="font-semibold text-slate-700">{log.dishesSummary}</span> • Triggered by {log.triggerAction}
                                        </p>
                                      </div>

                                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                        {!isChefOnly && (
                                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                                            Sale Value: <strong className="font-mono text-slate-900">₹{Number(log.menuSaleValue || 0).toFixed(2)}</strong>
                                          </span>
                                        )}
                                        <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                                          Total Ingredient Cost: <strong className="font-mono">₹{Number(log.totalIngredientCost || 0).toFixed(2)}</strong>
                                        </span>
                                        {!isChefOnly && (
                                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                                            Net Kitchen Margin: <strong className="font-mono">₹{Number(log.netMarginAmount || 0).toFixed(2)} ({log.netMarginPercent}%)</strong>
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                      <table className="w-full text-left text-xs border-collapse">
                                        <thead>
                                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                                            <th className="py-2 px-3 w-10">#</th>
                                            <th className="py-2 px-3">Ingredient Name</th>
                                            <th className="py-2 px-3 text-right">Qty Deducted</th>
                                            <th className="py-2 px-3 text-right">Unit Rate</th>
                                            <th className="py-2 px-3 text-right">Ingredient Cost (₹)</th>
                                            <th className="py-2 px-3 text-right">Previous Stock → Updated Stock</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                          {(log.ingredients || []).map((ing, iIdx) => {
                                            const qtyDisplay = formatCulinaryQuantity(ing.quantityDeducted, ing.unit);
                                            const isZeroStock = Number(ing.updatedStock || 0) <= 0;
                                            return (
                                              <tr key={`${log.id}-ing-${iIdx}`} className="hover:bg-slate-50/70">
                                                <td className="py-2 px-3 font-mono text-slate-400">{iIdx + 1}</td>
                                                <td className="py-2 px-3">
                                                  <div className="font-semibold text-slate-900">{ing.name}</div>
                                                  {(ing.sku || ing.category) && (
                                                    <div className="text-[10px] text-slate-400 font-mono">
                                                      {[ing.sku, ing.category].filter(Boolean).join(' • ')}
                                                    </div>
                                                  )}
                                                </td>
                                                <td className="py-2 px-3 text-right font-mono font-bold text-rose-600">
                                                  -{qtyDisplay.primary}
                                                  {qtyDisplay.secondary && (
                                                    <span className="ml-1 text-[10px] font-normal text-slate-400">
                                                      ({qtyDisplay.secondary})
                                                    </span>
                                                  )}
                                                </td>
                                                <td className="py-2 px-3 text-right font-mono text-slate-500">
                                                  ₹{Number(ing.unitCost || 0)}/{ing.unit}
                                                </td>
                                                <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                                                  ₹{Number(ing.ingredientCost || 0).toFixed(2)}
                                                </td>
                                                <td className="py-2 px-3 text-right font-mono">
                                                  <span className="text-slate-500">{ing.previousStock} {ing.unit}</span>
                                                  <span className="mx-1.5 text-slate-400">→</span>
                                                  <span className={`font-bold ${isZeroStock ? 'text-rose-600' : 'text-emerald-700'}`}>
                                                    {ing.updatedStock} {ing.unit}
                                                  </span>
                                                </td>
                                              </tr>
                                            );
                                          })}
                                        </tbody>
                                      </table>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              /* VIEW 2: ALL RAW MATERIAL LOGS (ITEM-WISE AUDIT TRAIL) */
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Order / Reference #</th>
                      <th className="py-2.5 px-3">Spice / Raw Material</th>
                      <th className="py-2.5 px-3 text-right">Qty Deducted</th>
                      <th className="py-2.5 px-3 text-right">Ingredient Cost</th>
                      <th className="py-2.5 px-3 text-right">Previous Stock</th>
                      <th className="py-2.5 px-3 text-right font-bold text-slate-900">New Current Stock</th>
                      <th className="py-2.5 px-3">Station / User</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stockMovements.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-slate-400">
                          <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                          <p className="font-semibold text-slate-600">No raw material movements recorded yet</p>
                          <p className="text-xs text-slate-400">Place an order in Restaurant POS or simulate an order above to see live deductions.</p>
                        </td>
                      </tr>
                    ) : (
                      stockMovements.slice(0, 100).map(m => {
                        const qtyFmt = formatCulinaryQuantity(m.quantityDeducted ?? m.quantityAdded, m.unit);
                        const isReversal = m.referenceType === 'SALE_REVERSAL';
                        return (
                          <tr key={m.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                              {formatOrderTimestamp(m.timestamp)}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-mono font-bold text-indigo-700">{m.referenceId}</div>
                              {m.target && <div className="text-[10px] text-slate-500">{m.target}</div>}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900">
                              {m.name}
                            </td>
                            <td className={`py-2.5 px-3 text-right font-bold font-mono ${isReversal ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {isReversal ? `+${qtyFmt.primary}` : `-${qtyFmt.primary}`}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-800">
                              ₹{Number(m.ingredientCost || 0).toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-500">
                              {m.previousStock} {m.unit}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                              {m.newStock} {m.unit}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">
                              {m.user}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isReversal
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}>
                                {isReversal ? 'Reversed' : 'Deducted'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
       * TAB 3: DAILY PREP SHEET & PRODUCTION BATCH LOG
       * ========================================================================= */}
      {mainTab === 'production' && (
        <div className="flex-1 overflow-auto p-4 space-y-5">
          {/* REAL RECIPE-BASED PREP CALCULATOR */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Kitchen Prep Calculator</h2>
                  <p className="text-xs text-slate-500">Calculate exact raw ingredients needed for any dish or gravy batch vs live stock</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={prepRecipeId}
                  onChange={(e) => setPrepRecipeId(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg font-semibold text-slate-800 bg-white"
                >
                  {recipes.filter(r => r.status !== 'archived').map(r => (
                    <option key={r.id} value={r.id}>{r.dishName}</option>
                  ))}
                </select>
                <span className="font-semibold text-slate-700">Portions:</span>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={prepPortions}
                  onChange={(e) => setPrepPortions(Math.max(1, Number(e.target.value)))}
                  className="w-20 px-2 py-1 border border-slate-300 rounded-lg font-bold text-slate-900 text-center"
                />
                <button
                  onClick={() => {
                    const headers = ['Ingredient', 'Required Qty', 'Unit', 'Available Stock', 'Status'];
                    const rows = prepMaterialsPreview.rows.map(row => [
                      row.name,
                      row.required,
                      row.unit,
                      row.available,
                      row.available < row.required ? 'Shortage' : 'Sufficient'
                    ]);
                    handleExportCSV('kitchen-prep-sheet', headers, rows);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Prep CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                    <th className="py-2 px-3">Ingredient</th>
                    <th className="py-2 px-3 text-right">Needed ({prepPortions} Portions)</th>
                    <th className="py-2 px-3 text-right">Available in Stock</th>
                    <th className="py-2 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {prepMaterialsPreview.rows.map((row, rIdx) => {
                    const isShort = row.available < row.required;
                    const reqFmt = formatCulinaryQuantity(row.required, row.unit);
                    return (
                      <tr key={rIdx} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-semibold text-slate-900">{row.name}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-blue-700">{reqFmt.primary}</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-700">{row.available} {row.unit}</td>
                        <td className="py-2 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isShort ? 'bg-rose-100 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}>
                            {isShort ? `Short by ${roundDecimal(row.required - row.available, 2)} ${row.unit}` : 'Ready'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* LOG PRODUCTION BATCH FORM */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" />
              Record Production Batch
            </h3>

            <form onSubmit={handleRecordProductionBatch} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Select Recipe / Base *</label>
                <select
                  value={batchRecipeId}
                  onChange={(e) => setBatchRecipeId(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                >
                  {recipes.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.dishName} ({r.isSubRecipe ? 'Sub-Recipe' : 'Dish'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Planned Yield (Portions)</label>
                <input
                  type="number"
                  min="1"
                  value={batchPlannedYield}
                  onChange={(e) => setBatchPlannedYield(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Actual Yield Obtained *</label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={batchActualYield}
                  onChange={(e) => setBatchActualYield(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Shift / Chef Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Lunch buffet prep"
                  value={batchNotes}
                  onChange={(e) => setBatchNotes(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="sm:col-span-4 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Record Batch & Deduct Ingredients
                </button>
              </div>
            </form>
          </div>

          {/* HISTORICAL PRODUCTION BATCHES TABLE */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="p-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Production Batch Log History</h3>
              <span className="text-xs text-slate-500">{productionLogs.length} Batches Logged</span>
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 px-3">Batch ID</th>
                  <th className="py-2 px-3">Recipe Name</th>
                  <th className="py-2 px-3 text-right">Planned Yield</th>
                  <th className="py-2 px-3 text-right">Actual Yield</th>
                  <th className="py-2 px-3 text-center">Variance</th>
                  <th className="py-2 px-3 text-right">Total Cost</th>
                  <th className="py-2 px-3 text-right">Cost / Unit</th>
                  <th className="py-2 px-3">Produced By</th>
                  <th className="py-2 px-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productionLogs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-slate-400">
                      No production batches recorded yet. Submit the form above to log a batch.
                    </td>
                  </tr>
                ) : (
                  productionLogs.map(b => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-600">{b.id}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{b.recipeName}</td>
                      <td className="py-2.5 px-3 text-right">{b.plannedYield} {b.yieldUnit}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-blue-600">{b.actualYield} {b.yieldUnit}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          b.yieldVariance >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {b.yieldVariance >= 0 ? `+${b.yieldVariance}` : b.yieldVariance}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold">₹{b.totalCost}</td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-700">₹{b.costPerUnit}</td>
                      <td className="py-2.5 px-3 text-slate-600">{b.producedBy}</td>
                      <td className="py-2.5 px-3 text-slate-400 text-[11px]">{new Date(b.date).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
       * TAB 4: WASTAGE & SPOILAGE LOGGING
       * ========================================================================= */}
      {mainTab === 'wastage' && (
        <div className="flex-1 overflow-auto p-4 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
              <AlertOctagon className="w-5 h-5 text-rose-600" />
              <div>
                <h2 className="text-sm font-bold text-slate-900">Food Wastage & Spoilage Log</h2>
                <p className="text-xs text-slate-500">Log spoiled, spilled, returned, or expired raw materials with direct stock deduction</p>
              </div>
            </div>

            <form onSubmit={handleLogWastageSubmit} className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Kitchen Ingredient *</label>
                <select
                  value={wasteItemCode}
                  onChange={(e) => {
                    const id = e.target.value;
                    setWasteItemCode(id);
                    const found = culinaryInventoryItems.find(ci => String(ci.id) === String(id));
                    if (found?.unit) {
                      const norm = normalizeUnit(found.unit);
                      if (['kg', 'g', 'ltr', 'ml', 'pc'].includes(norm)) setWasteUnit(norm);
                    }
                  }}
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="">Select ingredient...</option>
                  {culinaryInventoryItems.map(i => (
                    <option key={i.id} value={i.id}>{i.name} (₹{i.cost}/{i.unit})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quantity Lost *</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={wasteQty}
                  onChange={(e) => setWasteQty(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Unit</label>
                <select
                  value={wasteUnit}
                  onChange={(e) => setWasteUnit(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="ltr">ltr</option>
                  <option value="ml">ml</option>
                  <option value="pc">pc</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason for Loss *</label>
                <select
                  value={wasteReason}
                  onChange={(e) => setWasteReason(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300 bg-white font-medium"
                >
                  <option value="spoilage">Spoilage / Rotten</option>
                  <option value="spillage">Spillage / Dropped</option>
                  <option value="expired">Expired</option>
                  <option value="return">Guest Return / Complaint</option>
                  <option value="staff_meal">Staff Meal</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes / Explanation</label>
                <input
                  type="text"
                  placeholder="e.g. Power failure in cold room"
                  value={wasteNotes}
                  onChange={(e) => setWasteNotes(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="sm:col-span-5 flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" /> Log Wastage & Deduct Stock
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="p-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Wastage History & Loss Valuation</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const headers = ['Wastage ID', 'Item Name', 'Qty', 'Unit', 'Unit Cost', 'Total Loss (Rs)', 'Reason', 'Reported By', 'Date'];
                    const rows = wastageLogs.map(w => [w.id, w.name, w.quantity, w.unit, w.costPerUnit, w.totalLoss, w.reason, w.enteredBy, w.date]);
                    handleExportCSV('kitchen-wastage-report', headers, rows);
                  }}
                  className="px-3 py-1 text-xs bg-white border border-slate-300 hover:bg-slate-50 rounded-lg flex items-center gap-1 text-slate-700 font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
                <span className="text-xs font-bold text-rose-600">
                  Total Loss: ₹{wastageLogs.reduce((sum, w) => sum + Number(w.totalLoss || 0), 0).toFixed(2)}
                </span>
              </div>
            </div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 px-3">Log ID</th>
                  <th className="py-2 px-3">Item</th>
                  <th className="py-2 px-3 text-right">Quantity</th>
                  <th className="py-2 px-3 text-right">Rate</th>
                  <th className="py-2 px-3 text-right">Total Loss</th>
                  <th className="py-2 px-3">Reason</th>
                  <th className="py-2 px-3">Entered By</th>
                  <th className="py-2 px-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {wastageLogs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      No wastage records found.
                    </td>
                  </tr>
                ) : (
                  wastageLogs.map(w => (
                    <tr key={w.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono text-slate-500">{w.id}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{w.name}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium">{w.quantity} {w.unit}</td>
                      <td className="py-2.5 px-3 text-right">₹{w.costPerUnit}</td>
                      <td className="py-2.5 px-3 text-right font-bold text-rose-600">₹{w.totalLoss}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                          {w.reason}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{w.enteredBy}</td>
                      <td className="py-2.5 px-3 text-slate-400 text-[11px]">{new Date(w.date).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
       * TAB 5: ANALYTICS, COSTING & VARIANCE REPORTS
       * ========================================================================= */}
      {mainTab === 'reports' && (
        <div className="flex-1 overflow-auto p-4 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="text-slate-500 font-semibold mb-1">Kitchen Stock Value</div>
              <div className="text-xl font-bold text-slate-900">
                ₹{Math.round(varianceReport.reduce((sum, r) => sum + r.stockValuation, 0)).toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-emerald-600">Across {culinaryInventoryItems.length} kitchen items</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="text-slate-500 font-semibold mb-1">POS Orders Deducted</div>
              <div className="text-xl font-bold text-blue-600">
                {deductionLogs.filter(l => l.status !== 'Reversed').length} Orders
              </div>
              <div className="text-[11px] text-slate-400">Auto-deducted via POS / KOT</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="text-slate-500 font-semibold mb-1">Total Wastage Loss</div>
              <div className="text-xl font-bold text-rose-600">
                ₹{wastageLogs.reduce((sum, w) => sum + Number(w.totalLoss || 0), 0).toFixed(2)}
              </div>
              <div className="text-[11px] text-rose-500">{wastageLogs.length} wastage entries</div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="text-slate-500 font-semibold mb-1">Highest Profit Dish</div>
              <div className="text-lg font-bold text-emerald-700 truncate">
                {topMarginDish ? `${topMarginDish.name} (${topMarginDish.grossMarginPercent}%)` : '—'}
              </div>
              <div className="text-[11px] text-slate-400">
                {topMarginDish ? `₹${topMarginDish.grossMargin} profit per plate` : 'Add menu price to calculate'}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="p-4 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Theoretical vs Actual Consumption Variance
                </h3>
                <p className="text-[11px] text-slate-500">Highlights excessive variance or potential kitchen theft and over-portioning</p>
              </div>

              <button
                onClick={() => {
                  const headers = ['Item Name', 'Category', 'Unit', 'Sales Deduction', 'Wastage Loss', 'Total Theoretical Usage', 'Current Stock', 'Stock Value (Rs)'];
                  const rows = varianceReport.map(v => [v.name, v.category, v.unit, v.salesConsumption, v.wasteConsumption, v.theoreticalUsage, v.currentStock, v.stockValuation]);
                  handleExportCSV('theoretical-vs-actual-report', headers, rows);
                }}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Export Variance CSV
              </button>
            </div>

            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                  <th className="py-2.5 px-3">Item Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3 text-right">Unit Rate</th>
                  <th className="py-2.5 px-3 text-right">Sales Deduction</th>
                  <th className="py-2.5 px-3 text-right">Wastage Loss</th>
                  <th className="py-2.5 px-3 text-right">Total Theoretical</th>
                  <th className="py-2.5 px-3 text-right">Current Stock</th>
                  <th className="py-2.5 px-3 text-right">Valuation</th>
                  <th className="py-2.5 px-3 text-center">Variance Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {varianceReport.map(row => {
                  const hasHighWaste = row.wasteConsumption > 0;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{row.name}</td>
                      <td className="py-2.5 px-3 text-slate-500">{row.category}</td>
                      <td className="py-2.5 px-3 text-right font-mono">₹{row.costPerUnit}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-blue-600">{row.salesConsumption} {row.unit}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-rose-600">{row.wasteConsumption} {row.unit}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-800">{row.theoreticalUsage} {row.unit}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{row.currentStock} {row.unit}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-semibold">₹{row.stockValuation}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          hasHighWaste ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {hasHighWaste ? 'Waste Recorded' : 'Normal'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
       * TAB 6: LOW STOCK BUY (KITCHEN REORDERS BY VENDOR)
       * ========================================================================= */}
      {mainTab === 'alerts' && (
        <div className="flex-1 overflow-auto p-4 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                Low Stock Kitchen Items to Buy
              </h2>
              <p className="text-xs text-slate-500">
                Kitchen ingredients below minimum stock limit, grouped by supplier — click Restock to add stock immediately
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  const headers = ['Preferred Vendor', 'Item Name', 'Current Stock', 'Min Stock', 'Reorder Qty', 'Unit', 'Unit Cost', 'Estimated Amount'];
                  const rows = [];
                  reorderSuggestions.forEach(grp => {
                    grp.items.forEach(it => {
                      rows.push([grp.vendor, it.name, it.currentStock, it.minStock, it.reorderQty, it.unit, it.cost, it.estimatedAmount]);
                    });
                  });
                  handleExportCSV('kitchen-low-stock-buy-list', headers, rows);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <Download className="w-4 h-4" />
                <span>Export Buy List CSV</span>
              </button>
            </div>
          </div>

          {reorderSuggestions.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400">
              <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
              <h3 className="text-sm font-bold text-slate-800">All Kitchen Stock Levels are Sufficient!</h3>
              <p className="text-xs text-slate-500 mt-1">No kitchen ingredients or spices are below minimum stock level.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reorderSuggestions.map((group, gIdx) => (
                <div key={gIdx} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs">
                  <div className="p-3.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-slate-700" />
                      <span className="font-bold text-xs text-slate-900">{group.vendor}</span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                        {group.itemCount} Items Low
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-600">
                        Estimated Cost: <strong className="text-slate-900 font-mono">₹{group.totalEstimatedCost}</strong>
                      </span>
                      <button
                        onClick={() => navigate('/suppliers')}
                        className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition cursor-pointer"
                      >
                        Open Suppliers
                      </button>
                    </div>
                  </div>

                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                        <th className="py-2 px-3">Item Name</th>
                        <th className="py-2 px-3 text-right">Current Stock</th>
                        <th className="py-2 px-3 text-right">Min Limit</th>
                        <th className="py-2 px-3 text-right">Suggested Buy Qty</th>
                        <th className="py-2 px-3 text-right">Rate</th>
                        <th className="py-2 px-3 text-right">Est. Cost</th>
                        <th className="py-2 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {group.items.map(it => (
                        <tr key={it.id} className="hover:bg-slate-50">
                          <td className="py-2 px-3 font-semibold text-slate-900">{it.name}</td>
                          <td className="py-2 px-3 text-right font-mono text-rose-600 font-bold">{it.currentStock} {it.unit}</td>
                          <td className="py-2 px-3 text-right font-mono text-slate-500">{it.minStock} {it.unit}</td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-blue-600">{it.reorderQty} {it.unit}</td>
                          <td className="py-2 px-3 text-right font-mono">₹{it.cost}</td>
                          <td className="py-2 px-3 text-right font-mono font-semibold">₹{it.estimatedAmount}</td>
                          <td className="py-2 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => navigate(`/inventory?highlight=${encodeURIComponent(it.sku || it.name)}&action=stock-in`)}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold rounded-lg text-[11px] cursor-pointer transition"
                            >
                              + Restock
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FOOTER STATUS BAR (WITH ACCESSIBLE KEYBOARD SHORTCUTS HINTS) */}
      <div className="bg-white border-t border-slate-200 px-5 py-2 shrink-0 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 font-mono text-[10px] font-bold">← ↑ ↓ →</span>
            <span>Navigate Buttons & Dishes</span>
          </div>
          <span className="text-slate-300 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 font-mono text-[10px] font-bold">1 - 6</span>
            <span>Tabs</span>
          </div>
          <span className="text-slate-300 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 font-mono text-[10px] font-bold">/</span>
            <span>Top Search</span>
          </div>
          <span className="text-slate-300 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 font-mono text-[10px] font-bold">F7</span>
            <span>New Recipe</span>
          </div>
          <span className="text-slate-300 hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-700 font-mono text-[10px] font-bold">Esc</span>
            <span>Close / Cancel</span>
          </div>
        </div>
        <div className="text-[11px] text-slate-400 font-medium">
          Total {filteredRecipes.length} recipes loaded
        </div>
      </div>

      {/* =========================================================================
       * RECIPE BUILDER DRAWER / MODAL (MOUSE-FREE FULL EDITOR WITH F2/F3/F4 SHORTCUTS)
       * ========================================================================= */}
      {isEditorOpen && editingRecipe && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-hidden animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* MODAL HEADER */}
            <div className="bg-slate-900 text-white px-6 py-4 shrink-0 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-bold">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold flex items-center gap-2">
                    {editingRecipe.dishName || 'New Recipe Draft'}
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-mono">
                      v{editingRecipe.version || 1}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Bill of Materials Editor & Live Cost Calculator
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsScaleModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 rounded-xl transition cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Scale Portions</span>
                  <span className="px-1.5 py-0.5 text-[10px] bg-amber-600/40 text-slate-950 rounded font-mono font-medium">
                    F3
                  </span>
                </button>

                <button
                  onClick={handleSaveRecipe}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 rounded-xl transition cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Recipe</span>
                  <span className="px-1.5 py-0.5 text-[10px] bg-emerald-700 text-white rounded font-mono font-medium">
                    F2
                  </span>
                </button>

                <button
                  onClick={() => { setIsEditorOpen(false); setEditingRecipe(null); }}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* MODAL BODY (SCROLLABLE) */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* BASIC DETAILS ROW */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Dish / Recipe Name *
                  </label>
                  <input
                    ref={dishNameInputRef}
                    type="text"
                    autoFocus
                    placeholder="e.g. Paneer Butter Masala"
                    value={editingRecipe.dishName}
                    onChange={(e) => setEditingRecipe(prev => ({ ...prev, dishName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Linked Menu Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 101"
                    value={editingRecipe.linkedMenuItemCode || ''}
                    onChange={(e) => setEditingRecipe(prev => ({ ...prev, linkedMenuItemCode: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={editingRecipe.category}
                    onChange={(e) => setEditingRecipe(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 font-medium focus:outline-hidden"
                  >
                    <option value="Main Course">Main Course</option>
                    <option value="Starters">Starters</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Breakfast">Breakfast</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Sub-Recipe">Sub-Recipe / Gravy</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingRecipe.isSubRecipe || false}
                      onChange={(e) => setEditingRecipe(prev => ({ ...prev, isSubRecipe: e.target.checked }))}
                      className="rounded text-blue-600 focus:ring-0"
                    />
                    <span className="font-bold text-slate-800">Sub-Recipe / Base Gravy</span>
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Standard Yield (Portions)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editingRecipe.yield || 1}
                    onChange={(e) => setEditingRecipe(prev => ({ ...prev, yield: Math.max(1, Number(e.target.value)) }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Yield Unit
                  </label>
                  <input
                    type="text"
                    value={editingRecipe.yieldUnit || 'portion'}
                    onChange={(e) => setEditingRecipe(prev => ({ ...prev, yieldUnit: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-900 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Target Food Cost %
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    value={editingRecipe.targetFoodCostPercent || 30}
                    onChange={(e) => setEditingRecipe(prev => ({ ...prev, targetFoodCostPercent: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden"
                  />
                </div>

                {!isChefOnly && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Menu Selling Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editingRecipe.sellingPrice || 0}
                      onChange={(e) => setEditingRecipe(prev => ({ ...prev, sellingPrice: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold text-slate-900 focus:outline-hidden"
                    />
                  </div>
                )}
              </div>

              {/* LIVE COST & MARGIN SUMMARY BANNER */}
              {editorCostSummary && (
                <div className="bg-linear-to-r from-blue-900 to-indigo-950 text-white p-4 rounded-xl shadow-xs">
                  <div className="flex items-center justify-between mb-3 border-b border-indigo-800/60 pb-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="font-bold text-xs uppercase tracking-wider text-indigo-200">Live Kitchen Costing Engine</span>
                    </div>
                    {editorCostSummary.isOverCostThreshold && (
                      <span className="flex items-center gap-1 text-[11px] bg-rose-500/20 text-rose-300 px-2.5 py-0.5 rounded-full border border-rose-500/40 font-bold">
                        <AlertTriangle className="w-3.5 h-3.5" /> High Food Cost Warning
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    <div>
                      <div className="text-[11px] text-indigo-300">Total Batch Cost</div>
                      <div className="text-lg font-bold text-white">₹{editorCostSummary.totalBatchCost}</div>
                      <div className="text-[10px] text-indigo-400">For {editingRecipe.yield || 1} {editingRecipe.yieldUnit || 'portion'}</div>
                    </div>

                    <div>
                      <div className="text-[11px] text-indigo-300">Cost Per Portion</div>
                      <div className="text-lg font-bold text-amber-400">₹{editorCostSummary.costPerPortion}</div>
                      <div className="text-[10px] text-indigo-400">Direct ingredient cost</div>
                    </div>

                    {!isChefOnly && (
                      <div>
                        <div className="text-[11px] text-indigo-300">Suggested Price ({editingRecipe.targetFoodCostPercent || 30}%)</div>
                        <div className="text-lg font-bold text-emerald-400">₹{editorCostSummary.suggestedSellingPrice}</div>
                        <div className="text-[10px] text-indigo-400">Target F&B threshold</div>
                      </div>
                    )}

                    {!isChefOnly && (
                      <div>
                        <div className="text-[11px] text-indigo-300">Actual Food Cost %</div>
                        <div className={`text-lg font-bold ${editorCostSummary.isOverCostThreshold ? 'text-rose-400' : 'text-emerald-300'}`}>
                          {editorCostSummary.actualFoodCostPercent}%
                        </div>
                        <div className="text-[10px] text-indigo-400">vs Menu Price ₹{editingRecipe.sellingPrice || 0}</div>
                      </div>
                    )}

                    {!isChefOnly && (
                      <div>
                        <div className="text-[11px] text-indigo-300">Gross Margin</div>
                        <div className="text-lg font-bold text-white">
                          ₹{editorCostSummary.grossMargin} ({editorCostSummary.grossMarginPercent}%)
                        </div>
                        <div className="text-[10px] text-indigo-400">Contribution profit</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* INGREDIENTS TABLE */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="bg-slate-100 px-4 py-2.5 flex items-center justify-between border-b border-slate-200">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-slate-600" />
                    Ingredients, Spices & BOM (Bill of Materials)
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddIngredientRow}
                    className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition cursor-pointer shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                    <span className="px-1.5 py-0.5 text-[10px] bg-blue-700 text-white rounded font-mono font-medium">
                      F4
                    </span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px]">
                        <th className="py-2 px-3 w-12 text-center">#</th>
                        <th className="py-2 px-3 w-32">Type</th>
                        <th className="py-2 px-3">Ingredient / Spice / Sub-Recipe</th>
                        <th className="py-2 px-3 w-28">Quantity</th>
                        <th className="py-2 px-3 w-24">Unit</th>
                        <th className="py-2 px-3 w-28">Waste / Loss %</th>
                        <th className="py-2 px-3 w-32 text-right">Line Cost</th>
                        <th className="py-2 px-3 w-12 text-center">Del</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {editingRecipe.ingredients?.map((row, idx) => {
                        const breakdown = editorCostSummary?.ingredientBreakdown?.[idx];

                        return (
                          <tr key={idx} className="hover:bg-slate-50/70 transition">
                            <td className="py-2 px-3 text-center font-mono text-slate-400 font-medium">
                              {idx + 1}
                            </td>

                            <td className="py-2 px-3">
                              <select
                                value={row.isSubRecipe ? 'sub' : 'raw'}
                                onChange={(e) => handleUpdateIngredientRow(idx, 'isSubRecipe', e.target.value === 'sub')}
                                className="w-full py-1.5 px-2 text-xs rounded-lg border border-slate-300 bg-white"
                              >
                                <option value="raw">Raw Material / Spice</option>
                                <option value="sub">Sub-Recipe Base</option>
                              </select>
                            </td>

                            <td className="py-2 px-3">
                              {row.isSubRecipe ? (
                                <select
                                  value={row.subRecipeId || ''}
                                  onChange={(e) => handleUpdateIngredientRow(idx, 'subRecipeId', e.target.value)}
                                  className="w-full py-1.5 px-2 text-xs rounded-lg border border-amber-300 bg-amber-50/50 font-bold text-slate-800"
                                >
                                  <option value="">Select Sub-Recipe Base...</option>
                                  {recipes.filter(r => r.isSubRecipe && r.id !== editingRecipe.id).map(sr => (
                                    <option key={sr.id} value={sr.id}>{sr.dishName}</option>
                                  ))}
                                </select>
                              ) : (
                                <select
                                  value={row.ingredientId}
                                  onChange={(e) => handleUpdateIngredientRow(idx, 'ingredientId', Number(e.target.value))}
                                  className="w-full py-1.5 px-2 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
                                >
                                  {culinaryInventoryItems.map(item => (
                                    <option key={item.id} value={item.id}>
                                      {item.name} ({item.unit} • ₹{item.cost})
                                    </option>
                                  ))}
                                </select>
                              )}
                            </td>

                            <td className="py-2 px-3">
                              <input
                                type="number"
                                step="0.001"
                                min="0.001"
                                value={row.quantity}
                                onChange={(e) => handleUpdateIngredientRow(idx, 'quantity', Number(e.target.value))}
                                className="w-full py-1.5 px-2 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 font-mono font-bold"
                              />
                            </td>

                            <td className="py-2 px-3">
                              <select
                                value={row.unit}
                                onChange={(e) => handleUpdateIngredientRow(idx, 'unit', e.target.value)}
                                className="w-full py-1.5 px-1.5 text-xs rounded-lg border border-slate-300 bg-white font-mono"
                              >
                                {row.isSubRecipe ? (
                                  <>
                                    <option value="portion">portion</option>
                                    <option value="kg">kg</option>
                                    <option value="ltr">ltr</option>
                                  </>
                                ) : (
                                  <>
                                    <option value="kg">kg</option>
                                    <option value="g">g</option>
                                    <option value="ltr">ltr</option>
                                    <option value="ml">ml</option>
                                    <option value="pc">pc</option>
                                  </>
                                )}
                              </select>
                            </td>

                            <td className="py-2 px-3">
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  min="0"
                                  max="90"
                                  value={row.wastagePercent || 0}
                                  onChange={(e) => handleUpdateIngredientRow(idx, 'wastagePercent', Number(e.target.value))}
                                  className="w-16 py-1.5 px-2 text-xs rounded-lg border border-slate-300 bg-white font-mono"
                                />
                                <span className="text-[10px] text-slate-400">%</span>
                              </div>
                            </td>

                            <td className="py-2 px-3 text-right font-bold text-slate-800 font-mono">
                              ₹{breakdown?.totalCost || 0}
                            </td>

                            <td className="py-2 px-3 text-center">
                              <button
                                onClick={() => handleRemoveIngredientRow(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded-md"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PREPARATION NOTES */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Preparation & Cooking Instructions
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Sauté ginger-garlic paste in butter, add Kashmiri mirch and garam masala, simmer with gravy base..."
                  value={editingRecipe.preparationNotes || ''}
                  onChange={(e) => setEditingRecipe(prev => ({ ...prev, preparationNotes: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-hidden focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 shrink-0 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Press Esc to cancel, or Save Recipe to update inventory BOM.
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { setIsEditorOpen(false); setEditingRecipe(null); }}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveRecipe}
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Recipe</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
       * BATCH SCALING MODAL
       * ========================================================================= */}
      {isScaleModalOpen && editingRecipe && (
        <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md p-5 animate-in zoom-in-95 duration-100">
            <div className="flex items-center gap-3 mb-3 text-amber-600">
              <Scale className="w-6 h-6" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">Dynamic Recipe Portion Scaling</h3>
                <p className="text-xs text-slate-500">Scale all ingredient quantities proportionally</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-4">
              Current yield is <strong>{editingRecipe.yield || 1} {editingRecipe.yieldUnit || 'portion'}</strong>. Enter the target portion count to scale all ingredient quantities.
            </p>

            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Portions / Batch Size (e.g. 50 portions):
              </label>
              <input
                type="number"
                min="1"
                max="5000"
                value={scaleTargetYield}
                onChange={(e) => setScaleTargetYield(Math.max(1, Number(e.target.value)))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    handleApplyScaling();
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setIsScaleModalOpen(false)}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyScaling}
                className="px-4 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition shadow-xs cursor-pointer"
              >
                Apply Scaling
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
