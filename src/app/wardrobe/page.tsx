'use client';

import React, { useState, useMemo, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { WardrobeItemCard } from '@/components/wardrobe/WardrobeItemCard';
import { WardrobeItemDetailModal } from '@/components/wardrobe/WardrobeItemDetailModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { WardrobeItem } from '@/types';
import {
  Search,
  SlidersHorizontal,
  Plus,
  X,
  Shirt,
  ArrowUpDown,
  LayoutGrid,
  BookOpen,
} from 'lucide-react';

const CATEGORIES: { label: string; value: string }[] = [
  { label: 'All Items', value: 'all' },
  { label: 'Tops', value: 'tops' },
  { label: 'Bottoms', value: 'bottoms' },
  { label: 'Footwear', value: 'shoes' },
  { label: 'Outerwear', value: 'outerwear' },
  { label: 'Accessories', value: 'accessories' },
];

function WardrobeContent() {
  const { items, openAddModal } = useWardrobe();
  const searchParams = useSearchParams();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedColor, setSelectedColor] = useState('all');
  const [selectedStyle, setSelectedStyle] = useState('all');
  const [selectedFit, setSelectedFit] = useState('all');
  const [selectedCondition, setSelectedCondition] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'wear_count' | 'least_worn' | 'versatility'>('recent');
  const [viewMode, setViewMode] = useState<'lookbook' | 'grid'>('lookbook');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Modals
  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null);

  const handledActionRef = useRef(false);

  // Sync with searchParams (e.g. ?category=bottoms or ?action=add)
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      const match = CATEGORIES.find((c) => c.value === categoryParam.toLowerCase());
      if (match) {
        setSelectedCategory(match.value);
      }
    }

    const actionParam = searchParams.get('action');
    if (actionParam === 'add' && !handledActionRef.current) {
      handledActionRef.current = true;
      openAddModal();
    }
  }, [searchParams, openAddModal]);

  // Unique attribute options for dynamic filter dropdowns
  const availableColors = useMemo(() => {
    const set = new Set(items.map((i) => i.color));
    return Array.from(set).sort();
  }, [items]);

  const availableStyles = useMemo(() => {
    const set = new Set(items.map((i) => i.style));
    return Array.from(set).sort();
  }, [items]);

  const availableFits = useMemo(() => {
    const set = new Set(items.map((i) => i.fit));
    return Array.from(set).sort();
  }, [items]);

  // Filtering and Sorting Pipeline
  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = item.name.toLowerCase().includes(q);
          const matchColor = item.color.toLowerCase().includes(q);
          const matchBrand = (item.brand || '').toLowerCase().includes(q);
          const matchSubcat = item.subcategory.toLowerCase().includes(q);
          if (!matchName && !matchColor && !matchBrand && !matchSubcat) return false;
        }

        // Category filter
        if (selectedCategory !== 'all' && item.category !== selectedCategory) {
          return false;
        }

        // Color filter
        if (selectedColor !== 'all' && item.color.toLowerCase() !== selectedColor.toLowerCase()) {
          return false;
        }

        // Style filter
        if (selectedStyle !== 'all' && item.style !== selectedStyle) {
          return false;
        }

        // Fit filter
        if (selectedFit !== 'all' && item.fit !== selectedFit) {
          return false;
        }

        // Condition filter
        if (selectedCondition !== 'all' && item.condition !== selectedCondition) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'wear_count') return (b.wear_count || 0) - (a.wear_count || 0);
        if (sortBy === 'least_worn') return (a.wear_count || 0) - (b.wear_count || 0);
        if (sortBy === 'versatility') return (b.versatility_score || 0) - (a.versatility_score || 0);
        // Default: most recently added
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
      });
  }, [
    items,
    searchQuery,
    selectedCategory,
    selectedColor,
    selectedStyle,
    selectedFit,
    selectedCondition,
    sortBy,
  ]);

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedColor !== 'all' ||
    selectedStyle !== 'all' ||
    selectedFit !== 'all' ||
    selectedCondition !== 'all' ||
    searchQuery.trim() !== '';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedColor('all');
    setSelectedStyle('all');
    setSelectedFit('all');
    setSelectedCondition('all');
  };

  return (
    <div className="space-y-6">
      {/* Header & Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Digital Wardrobe
            </span>
            <span className="text-stone-300">•</span>
            <span className="text-xs font-bold text-neutral-900">{items.length} Total Pieces</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-neutral-950 font-serif">
            My Wardrobe
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Button
            size="md"
            variant="primary"
            onClick={openAddModal}
            className="gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Clothing</span>
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-stone-200/60 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const count =
            cat.value === 'all'
              ? items.length
              : items.filter((i) => i.category === cat.value).length;
          const isActive = selectedCategory === cat.value;

          return (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'bg-white text-stone-600 hover:text-neutral-950 hover:bg-stone-100 border border-stone-200/80'
              }`}
            >
              <span>{cat.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                  isActive ? 'bg-neutral-800 text-stone-200' : 'bg-stone-100 text-stone-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search garments by name, color, brand..."
            className="pl-9 h-10 text-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Switcher (Lookbook Plates vs Compact Grid) */}
          <div className="flex items-center bg-[#f3efe7] border border-[#dfd8cc] rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('lookbook')}
              className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'lookbook'
                  ? 'bg-neutral-950 text-[#d6b87c] shadow-xs'
                  : 'text-stone-600 hover:text-neutral-950'
              }`}
              title="Lookbook Plates"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lookbook</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-stone-600 hover:text-neutral-950'
              }`}
              title="Compact Grid"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid</span>
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-xs text-stone-700">
            <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-transparent border-0 text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="recent">Recently Added</option>
              <option value="versatility">Most Versatile</option>
              <option value="wear_count">Most Worn</option>
              <option value="least_worn">Least Worn</option>
            </select>
          </div>

          {/* Filter Toggle Button */}
          <Button
            variant={isFilterDrawerOpen ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
            className="gap-1.5 h-9"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
            )}
          </Button>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-xs text-stone-500 hover:text-neutral-900 h-9"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      {/* Collapsible Filter Panel */}
      {isFilterDrawerOpen && (
        <div className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs animate-in slide-in-from-top-2">
          <div>
            <label className="font-semibold text-stone-700 block mb-1">Color</label>
            <select
              value={selectedColor}
              onChange={(e) => setSelectedColor(e.target.value)}
              className="w-full h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-xs"
            >
              <option value="all">All Colors</option>
              {availableColors.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-stone-700 block mb-1">Style</label>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-xs"
            >
              <option value="all">All Styles</option>
              {availableStyles.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-stone-700 block mb-1">Fit</label>
            <select
              value={selectedFit}
              onChange={(e) => setSelectedFit(e.target.value)}
              className="w-full h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-xs"
            >
              <option value="all">All Fits</option>
              {availableFits.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-stone-700 block mb-1">Condition</label>
            <select
              value={selectedCondition}
              onChange={(e) => setSelectedCondition(e.target.value)}
              className="w-full h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-xs"
            >
              <option value="all">All Conditions</option>
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
          </div>
        </div>
      )}

      {/* Clothing Items Grid / Lookbook Plates */}
      {filteredItems.length > 0 ? (
        <div
          className={
            viewMode === 'lookbook'
              ? 'grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5'
              : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4'
          }
        >
          {filteredItems.map((item, idx) => (
            <WardrobeItemCard
              key={item.id}
              item={item}
              viewMode={viewMode}
              plateNumber={idx + 1}
              onClick={() => setSelectedItem(item)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-dashed border-stone-300 p-12 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-400 mb-3">
            <Shirt className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-neutral-900">No items match your criteria</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-sm">
            Try adjusting your search keywords or resetting your active filters.
          </p>
          <Button variant="outline" size="sm" onClick={clearFilters} className="mt-4">
            Clear All Filters
          </Button>
        </div>
      )}

      {/* Detail Modal */}
      <WardrobeItemDetailModal
        item={selectedItem}
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}

export default function WardrobePage() {
  return (
    <AppLayout>
      <Suspense
        fallback={
          <div className="min-h-[50vh] flex items-center justify-center">
            <div className="w-8 h-8 rounded-xl bg-neutral-950 animate-pulse" />
          </div>
        }
      >
        <WardrobeContent />
      </Suspense>
    </AppLayout>
  );
}
