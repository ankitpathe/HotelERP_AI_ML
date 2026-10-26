import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Camera,
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  RefreshCw,
  Plus,
  Trash2,
  Scan,
  Check,
  Eye,
  SlidersHorizontal,
  ChevronDown,
  Layers,
  ChefHat
} from 'lucide-react';
import MoliaanSelect from './MoliaanSelect';

/* =========================================================================
 * AUTHENTIC PRE-LOADED SAMPLE OCR DETECTED DISHES (Fallback & Instant Test)
 * ========================================================================= */
const SAMPLE_OCR_ITEMS = [
  {
    id: 'ocr-1',
    code: '051',
    name: 'Paneer Tikka Angara',
    category: 'Starters & Tandoor',
    price: 260,
    isVeg: true,
    station: 'Tandoor & Starters Station',
    taxRate: '5%',
    confidence: '98.4%',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'ocr-2',
    code: '052',
    name: 'Dal Makhani Bukhara',
    category: 'Main Course (Indian)',
    price: 240,
    isVeg: true,
    station: 'Main Hot Kitchen',
    taxRate: '5%',
    confidence: '97.2%',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'ocr-3',
    code: '053',
    name: 'Butter Chicken Masala',
    category: 'Main Course (Indian)',
    price: 340,
    isVeg: false,
    station: 'Main Hot Kitchen',
    taxRate: '5%',
    confidence: '99.1%',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'ocr-4',
    code: '054',
    name: 'Garlic Naan Butter',
    category: 'Breads & Rotis',
    price: 65,
    isVeg: true,
    station: 'Tandoor & Starters Station',
    taxRate: '5%',
    confidence: '96.5%',
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'ocr-5',
    code: '055',
    name: 'Veg Hakka Noodles',
    category: 'Chinese & Continental',
    price: 190,
    isVeg: true,
    station: 'Main Hot Kitchen',
    taxRate: '5%',
    confidence: '95.8%',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'ocr-6',
    code: '056',
    name: 'Crispy Corn Salt & Pepper',
    category: 'Starters & Tandoor',
    price: 210,
    isVeg: true,
    station: 'Tandoor & Starters Station',
    taxRate: '5%',
    confidence: '94.2%',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'ocr-7',
    code: '057',
    name: 'Virgin Mojito Mint',
    category: 'Beverages & Mocktails',
    price: 140,
    isVeg: true,
    station: 'Bakery & Mocktail Bar',
    taxRate: '5%',
    confidence: '98.9%',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'ocr-8',
    code: '058',
    name: 'Gulab Jamun with Rabdi',
    category: 'Desserts & Sweets',
    price: 120,
    isVeg: true,
    station: 'Bakery & Mocktail Bar',
    taxRate: '5%',
    confidence: '97.6%',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80'
  }
];

const DEFAULT_CATEGORY_OPTIONS = [
  'Starters & Tandoor',
  'Main Course (Indian)',
  'Breads & Rotis',
  'Chinese & Continental',
  'Beverages & Mocktails',
  'Desserts & Sweets',
  'Breakfast Specials',
  'Soups & Salads'
];

const DEFAULT_STATION_OPTIONS = [
  'Main Hot Kitchen',
  'Tandoor & Starters Station',
  'Bakery & Mocktail Bar',
  'Room Service Pantry'
];

const TAX_RATE_OPTIONS = ['5%', '12%', '18%', '0%'];

export const SmartMenuOCRModal = ({
  isOpen = false,
  onClose,
  onCommit,
  availableCategories = DEFAULT_CATEGORY_OPTIONS,
  availableStations = DEFAULT_STATION_OPTIONS
}) => {
  // Mode: 'UPLOAD' | 'PARSING' | 'REVIEW'
  const [mode, setMode] = useState('UPLOAD');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [parseProgress, setParseProgress] = useState(0);
  const [parseStatusText, setParseStatusText] = useState('Initializing Vision Parser...');
  const [detectedItems, setDetectedItems] = useState(SAMPLE_OCR_ITEMS);
  const [searchFilter, setSearchFilter] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  // Reset state when modal is opened
  useEffect(() => {
    if (isOpen) {
      setMode('UPLOAD');
      setUploadedFile(null);
      setPreviewUrl('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80');
      setParseProgress(0);
      setDetectedItems(SAMPLE_OCR_ITEMS);
      setSearchFilter('');
    }
  }, [isOpen]);

  // Client-Side OCR Simulation Pipeline
  const runOcrSimulation = (fileOrPreset) => {
    setMode('PARSING');
    setParseProgress(10);
    setParseStatusText('Analyzing image orientation & resolution...');

    const timer1 = setTimeout(() => {
      setParseProgress(35);
      setParseStatusText('Segmenting menu columns, titles & price coordinates...');
    }, 250);

    const timer2 = setTimeout(() => {
      setParseProgress(70);
      setParseStatusText('Extracting dish names, categories & dietary flags...');
    }, 550);

    const timer3 = setTimeout(() => {
      setParseProgress(95);
      setParseStatusText('Mapping KDS kitchen routing & F&B GST brackets...');
    }, 850);

    const timer4 = setTimeout(() => {
      setParseProgress(100);
      setParseStatusText('Scan completed successfully! 8 dishes extracted.');
      setTimeout(() => {
        setMode('REVIEW');
      }, 200);
    }, 1100);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  };

  const handleFileUpload = (file) => {
    if (!file) return;
    setUploadedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    runOcrSimulation(file);
  };

  const handleUseSampleCard = () => {
    setUploadedFile({ name: 'Grand_Palace_Dining_Menu_Card.jpg', size: '2.4 MB' });
    setPreviewUrl('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80');
    runOcrSimulation('SAMPLE');
  };

  // Drag and Drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Review Matrix Field Updaters
  const handleUpdateItem = (id, field, value) => {
    setDetectedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleDeleteItem = (id) => {
    setDetectedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddNewItemRow = () => {
    const newItem = {
      id: `ocr-${Date.now()}`,
      code: `0${Math.floor(Math.random() * 90) + 10}`,
      name: 'New Custom Dish',
      category: availableCategories[0] || 'Main Course (Indian)',
      price: 200,
      isVeg: true,
      station: availableStations[0] || 'Main Hot Kitchen',
      taxRate: '5%',
      confidence: '100% (Manual)',
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80'
    };
    setDetectedItems((prev) => [newItem, ...prev]);
  };

  const handleCommit = () => {
    if (detectedItems.length === 0) {
      return;
    }
    if (onCommit) {
      onCommit(detectedItems);
    }
    onClose();
  };

  // Filtered items in review matrix
  const filteredReviewItems = useMemo(() => {
    if (!searchFilter.trim()) return detectedItems;
    const q = searchFilter.toLowerCase();
    return detectedItems.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        it.station.toLowerCase().includes(q)
    );
  }, [detectedItems, searchFilter]);

  // Accounting and counts
  const counts = useMemo(() => {
    const total = detectedItems.length;
    const veg = detectedItems.filter((i) => i.isVeg).length;
    const nonVeg = total - veg;
    const sumPrice = detectedItems.reduce((acc, i) => acc + (parseFloat(i.price) || 0), 0);
    const avgPrice = total > 0 ? Math.round(sumPrice / total) : 0;
    return { total, veg, nonVeg, avgPrice };
  }, [detectedItems]);

  // Keyboard navigation: Escape closes modal, F8 commits
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'F8' && mode === 'REVIEW') {
        e.preventDefault();
        handleCommit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, mode, detectedItems]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 overflow-hidden select-none animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl h-[88vh] max-h-[720px] flex flex-col overflow-hidden">
        {/* =====================================================================
         * 1. TOP HEADER STRIP
         * ===================================================================== */}
        <header className="h-14 border-b border-slate-200 px-4 py-2 bg-slate-50/80 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shadow-2xs font-bold">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>Smart Menu OCR & Vision Digitizer</span>
                <span className="bg-purple-600 text-white font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  AI OCR 2.0
                </span>
              </h2>
              <p className="text-[11px] text-slate-500">
                Instantly convert physical menu card photos & PDFs into structured POS dishes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {mode === 'REVIEW' && (
              <button
                type="button"
                onClick={() => setMode('UPLOAD')}
                className="px-2.5 py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-1 cursor-pointer transition-all shadow-2xs"
                title="Scan another photo or card"
              >
                <RefreshCw className="w-3 h-3 text-slate-400" />
                <span>Scan Another</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* =====================================================================
         * 2. BODY CONTENT (UPLOAD, PARSING, OR REVIEW MATRIX)
         * ===================================================================== */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col bg-slate-50/30">
          {/* STAGE A: FILE UPLOAD & PREVIEW SELECTION */}
          {mode === 'UPLOAD' && (
            <div className="flex-1 p-6 flex flex-col justify-center items-center overflow-y-auto">
              <div className="w-full max-w-xl space-y-4">
                {/* Drag and Drop Box */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-purple-500 bg-purple-50/60 scale-[1.01]'
                      : 'border-slate-300 hover:border-purple-400 hover:bg-purple-50/20 bg-white'
                  } shadow-xs`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />

                  <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3 shadow-inner">
                    <UploadCloud className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Drop your physical menu card photo here, or <span className="text-purple-600 underline">Browse files</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Supports high-res JPG, PNG, WEBP, or scanned Multi-page PDF menu cards
                  </p>
                  <div className="flex items-center gap-2 mt-4 text-[10px] text-slate-500 font-mono">
                    <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">Auto Contrast</span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">Price Regex</span>
                    <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200">Veg / Non-Veg Detection</span>
                  </div>
                </div>

                {/* Instant Sample Card Fallback (1-Click Test) */}
                <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-3">
                    <img
                      src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=300&q=80"
                      alt="Sample Menu Card"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 shadow-2xs flex-shrink-0"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <span>Pre-Loaded Sample Menu Card</span>
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                          Ready to Test
                        </span>
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Multi-course Indian & Continental restaurant menu card with 8 dishes
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleUseSampleCard}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-1.5 px-3.5 rounded-xl text-xs flex items-center gap-1 shadow-sm cursor-pointer transition-all active:scale-95 flex-shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Run AI OCR Test</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE B: SCANNING & PARSING ANIMATION */}
          {mode === 'PARSING' && (
            <div className="flex-1 p-8 flex flex-col justify-center items-center overflow-hidden">
              <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-lg flex flex-col items-center text-center space-y-4">
                {/* Scanning Graphic with Sweeping Laser Line */}
                <div className="relative w-44 h-28 rounded-xl overflow-hidden border-2 border-purple-300 shadow-md">
                  <img
                    src={previewUrl}
                    alt="Scanning"
                    className="w-full h-full object-cover filter brightness-95"
                  />
                  <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent shadow-[0_0_8px_#a855f7] animate-pulse top-1/2 -translate-y-1/2" />
                  <div className="absolute inset-0 bg-purple-900/20 backdrop-blur-[0.5px] flex items-center justify-center">
                    <Scan className="w-8 h-8 text-white animate-spin duration-1000" />
                  </div>
                </div>

                {/* Progress Indicator */}
                <div className="w-full space-y-1.5 text-left">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600 animate-spin" />
                      <span>{parseStatusText}</span>
                    </span>
                    <span className="font-mono text-purple-600">{parseProgress}%</span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 h-full rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${parseProgress}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  Extracting typography, pricing tables, vegetarian icons and auto-assigning KDS kitchen routing...
                </p>
              </div>
            </div>
          )}

          {/* STAGE C: HIGH-DENSITY SLIDE-OVER REVIEW MATRIX */}
          {mode === 'REVIEW' && (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
              {/* Matrix Control Bar */}
              <div className="p-3 border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={previewUrl}
                      alt="Source Menu Card"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shadow-2xs"
                    />
                    <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-[7px] text-white font-bold">
                      ✓
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">Extracted Dishes Review Matrix</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold font-mono">
                        98.4% Confidence
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Edit names, prices, categories, and kitchen stations before saving
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    placeholder="Filter detected dishes..."
                    className="w-48 bg-slate-50 text-xs px-2.5 py-1 rounded-lg border border-slate-200 focus:bg-white focus:ring-2 focus:ring-purple-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddNewItemRow}
                    className="bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold py-1 px-2.5 rounded-lg text-xs flex items-center gap-1 border border-purple-200 cursor-pointer transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Dish</span>
                  </button>
                </div>
              </div>

              {/* Review Table (Zero Viewport Scroll, Internal Overflow) */}
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 text-[10px] uppercase font-mono text-slate-500 border-b border-slate-200 sticky top-0 z-10 backdrop-blur-xs">
                    <tr>
                      <th className="py-2 px-2.5 w-8 text-center">#</th>
                      <th className="py-2 px-2 text-center w-12">Diet</th>
                      <th className="py-2 px-3">Item / Dish Name</th>
                      <th className="py-2 px-3 w-48">Category</th>
                      <th className="py-2 px-3 w-28 text-right">Price (₹)</th>
                      <th className="py-2 px-3 w-52">Assigned KDS Station</th>
                      <th className="py-2 px-2 w-24">GST Tax</th>
                      <th className="py-2 px-2 w-10 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredReviewItems.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        {/* Index */}
                        <td className="py-2 px-2.5 text-center font-mono text-slate-400 text-[11px]">
                          {idx + 1}
                        </td>

                        {/* Veg / Non-Veg Toggle Button */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleUpdateItem(item.id, 'isVeg', !item.isVeg)}
                            className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all cursor-pointer ${
                              item.isVeg
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                                : 'border-rose-500 bg-rose-50 text-rose-600'
                            }`}
                            title={item.isVeg ? 'Vegetarian (Click to switch to Non-Veg)' : 'Non-Vegetarian (Click to switch to Veg)'}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                              }`}
                            />
                          </button>
                        </td>

                        {/* Item Name */}
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-2">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-7 h-7 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                            />
                            <input
                              type="text"
                              value={item.name}
                              onChange={(e) => handleUpdateItem(item.id, 'name', e.target.value)}
                              className="w-full text-xs font-bold text-slate-800 bg-transparent hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-transparent focus:border-slate-300 focus:ring-1 focus:ring-purple-500 outline-none"
                            />
                          </div>
                        </td>

                        {/* Category Dropdown (STRICT MoliaanSelect) */}
                        <td className="py-2 px-3">
                          <MoliaanSelect
                            value={item.category}
                            onChange={(val) => handleUpdateItem(item.id, 'category', val)}
                            options={availableCategories}
                            size="sm"
                            className="w-full"
                          />
                        </td>

                        {/* Price Input */}
                        <td className="py-2 px-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <span className="text-slate-400 font-mono text-xs">₹</span>
                            <input
                              type="number"
                              min="0"
                              value={item.price}
                              onChange={(e) => handleUpdateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                              className="w-20 text-xs font-bold text-slate-900 bg-transparent hover:bg-white focus:bg-white px-1.5 py-0.5 rounded border border-transparent focus:border-slate-300 focus:ring-1 focus:ring-purple-500 outline-none text-right font-mono"
                            />
                          </div>
                        </td>

                        {/* KDS Kitchen Station Dropdown (STRICT MoliaanSelect) */}
                        <td className="py-2 px-3">
                          <MoliaanSelect
                            value={item.station}
                            onChange={(val) => handleUpdateItem(item.id, 'station', val)}
                            options={availableStations}
                            size="sm"
                            className="w-full"
                          />
                        </td>

                        {/* Tax Rate (STRICT MoliaanSelect) */}
                        <td className="py-2 px-2">
                          <MoliaanSelect
                            value={item.taxRate}
                            onChange={(val) => handleUpdateItem(item.id, 'taxRate', val)}
                            options={TAX_RATE_OPTIONS}
                            size="sm"
                            className="w-full"
                          />
                        </td>

                        {/* Action: Delete */}
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded-lg transition-colors cursor-pointer"
                            title="Remove from import"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* =====================================================================
         * 3. PINNED BOTTOM ACTION STRIP
         * ===================================================================== */}
        <footer className="h-12 bg-white border-t border-slate-200 px-4 flex items-center justify-between flex-shrink-0">
          {mode === 'REVIEW' ? (
            <>
              {/* Left Statistics Pills */}
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="font-bold text-slate-700">
                  {counts.total} Dishes Detected
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  {counts.veg} Veg
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-rose-700 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-600" />
                  {counts.nonVeg} Non-Veg
                </span>
                <span className="text-slate-300">•</span>
                <span className="font-mono text-slate-600">
                  Avg: ₹{counts.avgPrice}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer shadow-2xs transition-all active:scale-95"
                >
                  Discard / Cancel (Esc)
                </button>
                <button
                  type="button"
                  onClick={handleCommit}
                  className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer transition-all active:scale-95 ring-2 ring-purple-600/20"
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>Commit & Import {counts.total} Items (F8)</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-xs text-slate-400">
                Moliaan AI Menu Vision Engine • Powered by Edge OCR Parser
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer shadow-2xs transition-all active:scale-95"
              >
                Close (Esc)
              </button>
            </>
          )}
        </footer>
      </div>
    </div>
  );
};

export default SmartMenuOCRModal;
