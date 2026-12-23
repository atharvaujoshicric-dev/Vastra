'use client';

import React, { useState, useMemo } from 'react';
import { WardrobeItem, GeneratedOutfit, Outfit, WardrobeCategory } from '@/types';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { getWardrobeImage, getColorHex } from '@/lib/wardrobe/imageHelper';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { calculateColorHarmony } from '@/lib/ai/stylist';
import { RefreshCw, Check, Sparkles } from 'lucide-react';

interface SwapItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  outfit: GeneratedOutfit | Outfit | null;
  initialCategory?: string;
  onSwapItem: (outfitId: string, category: string, newItem: WardrobeItem) => void;
}

const CATEGORIES: { key: WardrobeCategory; label: string }[] = [
  { key: 'tops', label: 'Tops' },
  { key: 'bottoms', label: 'Bottoms' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'outerwear', label: 'Outerwear' },
  { key: 'accessories', label: 'Accessories' },
];

export function SwapItemModal({
  isOpen,
  onClose,
  outfit,
  initialCategory = 'tops',
  onSwapItem,
}: SwapItemModalProps) {
  const { items } = useWardrobe();
  const [selectedCategoryOverride, setSelectedCategoryOverride] = useState<string | null>(null);
  const [prevModalKey, setPrevModalKey] = useState(`${isOpen}-${outfit?.id || ''}-${initialCategory}`);

  const modalKey = `${isOpen}-${outfit?.id || ''}-${initialCategory}`;
  if (modalKey !== prevModalKey) {
    setPrevModalKey(modalKey);
    setSelectedCategoryOverride(null);
  }

  const selectedCategory = selectedCategoryOverride ?? initialCategory;

  const currentItemInSlot = useMemo(() => {
    if (!outfit?.items) return null;
    return outfit.items.find((i) => i.category.toLowerCase() === selectedCategory.toLowerCase());
  }, [outfit, selectedCategory]);

  const availableItems = useMemo(() => {
    return items.filter(
      (i) => i.category.toLowerCase() === selectedCategory.toLowerCase() && i.status === 'active'
    );
  }, [items, selectedCategory]);

  if (!outfit) return null;

  const handleSelectSwap = (newItem: WardrobeItem) => {
    onSwapItem(outfit.id, selectedCategory, newItem);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change One Item" maxWidth="lg">
      <div className="space-y-4">
        <p className="text-xs text-stone-500">
          Select an alternative piece from your digital wardrobe to instantly rebalance this outfit.
        </p>

        {/* Category Filter Tabs */}
        <div className="flex gap-1.5 p-1 bg-stone-100/80 rounded-xl overflow-x-auto">
          {CATEGORIES.map((cat) => {
            const isCurrentActive = selectedCategory.toLowerCase() === cat.key.toLowerCase();
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategoryOverride(cat.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isCurrentActive
                    ? 'bg-neutral-950 text-white shadow-xs'
                    : 'text-stone-600 hover:text-neutral-950 hover:bg-stone-200/60'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Current Piece in Slot Indicator */}
        {currentItemInSlot && (
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-12 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                <WardrobeImage
                  src={getWardrobeImage(currentItemInSlot)}
                  alt={currentItemInSlot.name}
                  category={currentItemInSlot.category}
                  color={currentItemInSlot.color}
                  name={currentItemInSlot.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                  Currently in Outfit
                </span>
                <span className="text-xs font-semibold text-neutral-900 line-clamp-1">
                  {currentItemInSlot.name}
                </span>
                <span className="text-[11px] text-stone-500">
                  {currentItemInSlot.color} • {currentItemInSlot.fit}
                </span>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-stone-400 bg-white px-2 py-0.5 rounded border border-stone-200">
              Active Piece
            </span>
          </div>
        )}

        {/* Available Alternatives Grid */}
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 block">
            Available {selectedCategory.toUpperCase()} ({availableItems.length})
          </span>

          {availableItems.length === 0 ? (
            <div className="p-8 text-center bg-stone-50 rounded-xl border border-stone-200 text-stone-500 text-xs">
              No additional {selectedCategory} found in your wardrobe.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
              {availableItems.map((candidate) => {
                const isSelected = currentItemInSlot?.id === candidate.id;

                // Simulate harmony if we swapped this piece in
                const otherItems = outfit.items?.filter((i) => i.id !== currentItemInSlot?.id) || [];
                const simulatedHarmony = calculateColorHarmony([...otherItems, candidate]);

                return (
                  <div
                    key={candidate.id}
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-neutral-900 bg-neutral-950/5 ring-1 ring-neutral-900'
                        : 'border-stone-200 bg-white hover:border-stone-400 hover:shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-14 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                        <WardrobeImage
                          src={getWardrobeImage(candidate)}
                          alt={candidate.name}
                          category={candidate.category}
                          color={candidate.color}
                          name={candidate.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                            style={{ backgroundColor: getColorHex(candidate.color) }}
                          />
                          <span className="text-[11px] text-stone-500 truncate">
                            {candidate.color} • {candidate.fit}
                          </span>
                        </div>
                        <h5 className="text-xs font-semibold text-neutral-900 truncate">
                          {candidate.name}
                        </h5>
                        <div className="flex items-center gap-1 mt-1 text-[10px] text-emerald-600 font-medium">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>{simulatedHarmony}% Color Harmony</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-neutral-900 bg-neutral-100 px-2 py-1 rounded-md">
                          <Check className="w-3 h-3 text-emerald-600" />
                          In Use
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSelectSwap(candidate)}
                          className="h-8 text-xs gap-1 border-stone-300 hover:bg-neutral-950 hover:text-white"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Swap</span>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
