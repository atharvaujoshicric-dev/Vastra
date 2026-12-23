'use client';

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { OutfitCard } from '@/components/outfits/OutfitCard';
import { WeeklyPlanner } from '@/components/outfits/WeeklyPlanner';
import { SwapItemModal } from '@/components/stylist/SwapItemModal';
import { Button } from '@/components/ui/button';
import { getWardrobeImage } from '@/lib/wardrobe/imageHelper';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { Outfit, WardrobeItem } from '@/types';
import { scoreOutfit, explainOutfit } from '@/lib/ai/stylist';
import { parseLocalDate } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';
import {
  Calendar as CalendarIcon,
  Layers,
  Heart,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

export default function OutfitsPage() {
  const { outfits, outfitHistory, deleteOutfit, updateOutfit } = useWardrobe();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'saved' | 'planner' | 'calendar' | 'favorites'>('saved');

  // Swapping modal state
  const [swapModalState, setSwapModalState] = useState<{
    isOpen: boolean;
    outfit: Outfit | null;
    category: string;
  }>({
    isOpen: false,
    outfit: null,
    category: 'tops',
  });

  const favoriteOutfits = outfits.filter((o) => o.is_favorite);

  const handleOpenSwap = (outfit: Outfit, slot: string) => {
    setSwapModalState({
      isOpen: true,
      outfit,
      category: slot || 'tops',
    });
  };

  const handleSwapItem = (outfitId: string, category: string, newItem: WardrobeItem) => {
    const targetOutfit = outfits.find((o) => o.id === outfitId);
    if (!targetOutfit) return;

    const currentItems = targetOutfit.items || [];
    const hasCat = currentItems.some(
      (i) => i.category.toLowerCase() === category.toLowerCase()
    );
    const updatedItems = hasCat
      ? currentItems.map((i) =>
          i.category.toLowerCase() === category.toLowerCase() ? newItem : i
        )
      : [...currentItems, newItem];

    const scoreBreakdown = scoreOutfit(updatedItems, {
      occasion: targetOutfit.occasion || 'Smart Casual',
      style: targetOutfit.style || 'Smart Casual',
      formality: 6,
    });

    const updatedExplanation = explainOutfit(
      updatedItems,
      targetOutfit.occasion || 'Smart Casual',
      targetOutfit.style || 'Smart Casual'
    );

    updateOutfit(outfitId, {
      items: updatedItems,
      style_match_score: scoreBreakdown.totalScore,
      color_harmony_score: scoreBreakdown.colorHarmony,
      explanation: updatedExplanation,
    });
    showToast(`Updated outfit with ${newItem.name}.`, 'info');
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-in fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Outfits Studio
              </span>
              <span className="text-stone-300">•</span>
              <span className="text-xs font-bold text-neutral-900">
                {outfits.length} Curated Looks
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-950 font-serif">
              Outfits & History
            </h1>
          </div>

          <Link href="/stylist">
            <Button size="md" variant="primary" className="gap-2 shadow-sm">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Generate New Outfits</span>
            </Button>
          </Link>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 border-b border-stone-200/60 pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'saved'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'bg-white text-stone-600 hover:text-neutral-950 border border-stone-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Saved Outfits ({outfits.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('planner')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'planner'
                ? 'bg-neutral-950 text-[#d6b87c] shadow-xs'
                : 'bg-white text-stone-600 hover:text-neutral-950 border border-stone-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Weekly Planner</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'calendar'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'bg-white text-stone-600 hover:text-neutral-950 border border-stone-200'
            }`}
          >
            <CalendarIcon className="w-4 h-4" />
            <span>Wear Log & Calendar ({outfitHistory.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'favorites'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'bg-white text-stone-600 hover:text-neutral-950 border border-stone-200'
            }`}
          >
            <Heart className="w-4 h-4 text-rose-500" />
            <span>Favorites ({favoriteOutfits.length})</span>
          </button>
        </div>

        {/* TAB 1: SAVED OUTFITS */}
        {activeTab === 'saved' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {outfits.length > 0 ? (
              outfits.map((outfit, idx) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  lookNumber={idx + 1}
                  isSaved={true}
                  onDelete={() => deleteOutfit(outfit.id)}
                  onChangeItem={(slot) => handleOpenSwap(outfit, slot)}
                />
              ))
            ) : (
              <div className="md:col-span-2 bg-white rounded-2xl border border-dashed border-stone-300 p-12 text-center">
                <Layers className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-neutral-900">No saved outfits yet</h4>
                <p className="text-xs text-stone-500 mt-1">
                  Generate looks in the AI Stylist and save your favorite combinations.
                </p>
                <Link href="/stylist" className="inline-block mt-4">
                  <Button size="sm" variant="primary">
                    Go to AI Stylist
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* TAB: WEEKLY LOOKBOOK PLANNER */}
        {activeTab === 'planner' && <WeeklyPlanner />}

        {/* TAB 2: OUTFIT CALENDAR & LOG */}
        {activeTab === 'calendar' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-xs">
              <h3 className="text-sm font-bold text-neutral-900 mb-1">
                Recent Wear Timeline
              </h3>
              <p className="text-xs text-stone-500 mb-4">
                Helps you rotate your wardrobe evenly without wearing the same look repeatedly.
              </p>

              <div className="space-y-4">
                {outfitHistory.map((hist) => (
                  <div
                    key={hist.id}
                    className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-stone-900 text-white flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-amber-300">
                          {new Intl.DateTimeFormat('en-US', { month: 'short' }).format(
                            parseLocalDate(hist.worn_date)
                          )}
                        </span>
                        <span className="text-base font-bold leading-none">
                          {new Intl.DateTimeFormat('en-US', { day: 'numeric' }).format(
                            parseLocalDate(hist.worn_date)
                          )}
                        </span>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-neutral-950">
                            {hist.occasion}
                          </span>
                          <span className="text-stone-300">•</span>
                          <span className="text-xs text-amber-600 font-semibold">
                            ★ {hist.rating}/5
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-neutral-900 font-serif">
                          {hist.outfit?.name || 'Curated Ensemble'}
                        </h4>
                        {hist.notes && (
                          <p className="text-xs text-stone-500 mt-1 italic">&ldquo;{hist.notes}&rdquo;</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      {hist.outfit?.items?.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="w-10 h-10 rounded-lg overflow-hidden border border-stone-200 bg-white"
                          title={item.name}
                        >
                          <WardrobeImage
                            src={getWardrobeImage(item)}
                            alt={item.name}
                            category={item.category}
                            color={item.color}
                            name={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                      {(hist.outfit?.items?.length || 0) > 3 && (
                        <div className="w-10 h-10 rounded-lg border border-stone-200 bg-stone-100 flex items-center justify-center text-[11px] font-bold text-stone-600">
                          +{(hist.outfit?.items?.length || 0) - 3}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FAVORITES */}
        {activeTab === 'favorites' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {favoriteOutfits.length > 0 ? (
              favoriteOutfits.map((outfit, idx) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  lookNumber={idx + 1}
                  isSaved={true}
                  onDelete={() => deleteOutfit(outfit.id)}
                  onChangeItem={(slot) => handleOpenSwap(outfit, slot)}
                />
              ))
            ) : (
              <div className="md:col-span-2 bg-white rounded-2xl border border-dashed border-stone-300 p-12 text-center">
                <Heart className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-neutral-900">No favorite outfits yet</h4>
                <p className="text-xs text-stone-500 mt-1">
                  Click the heart icon on any outfit card to bookmark your best looks.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Swap item modal for saved looks */}
        <SwapItemModal
          isOpen={swapModalState.isOpen}
          onClose={() => setSwapModalState((prev) => ({ ...prev, isOpen: false }))}
          outfit={swapModalState.outfit}
          initialCategory={swapModalState.category}
          onSwapItem={handleSwapItem}
        />
      </div>
    </AppLayout>
  );
}
