'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { generateOutfits, scoreOutfit, explainOutfit } from '@/lib/ai/stylist';
import { GeneratedOutfit, WardrobeItem } from '@/types';
import { OutfitCard } from '@/components/outfits/OutfitCard';
import { SwapItemModal } from '@/components/stylist/SwapItemModal';
import { OutfitBuilderCanvas } from '@/components/stylist/OutfitBuilderCanvas';
import { TravelCapsuleAssistant } from '@/components/stylist/TravelCapsuleAssistant';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Palette, Luggage } from 'lucide-react';

const OCCASIONS = [
  'Office',
  'Casual',
  'Date',
  'Party',
  'Wedding',
  'Travel',
  'Dinner',
  'College',
  'Gym',
  'Formal',
];

const STYLES = [
  'Smart Casual',
  'Minimal',
  'Streetwear',
  'Old Money',
  'Casual',
  'Formal',
  'Athleisure',
];

const WEATHERS = ['Warm & Sunny', 'Mild', 'Cool / Breezy', 'Cold', 'Rainy'];

function StylistContent() {
  const { items, saveOutfit } = useWardrobe();
  const searchParams = useSearchParams();
  const [activeMode, setActiveMode] = useState<'generator' | 'canvas' | 'travel'>('generator');

  // Generator Options
  const [occasion, setOccasion] = useState('Office');
  const [style, setStyle] = useState('Smart Casual');
  const [weather, setWeather] = useState('Mild');
  const [formality, setFormality] = useState(6);
  const [experimentLevel, setExperimentLevel] = useState<'safe' | 'balanced' | 'adventurous'>('balanced');

  // Sync search parameters from URL (e.g. ?mode=canvas, ?occasion=formal, ?style=minimal)
  useEffect(() => {
    const modeParam = searchParams.get('mode');
    if (modeParam === 'canvas' || modeParam === 'travel' || modeParam === 'generator') {
      setActiveMode(modeParam);
    }

    const occasionParam = searchParams.get('occasion');
    if (occasionParam) {
      const match = OCCASIONS.find((o) => o.toLowerCase() === occasionParam.toLowerCase());
      if (match) setOccasion(match);
    }

    const styleParam = searchParams.get('style');
    if (styleParam) {
      const match = STYLES.find((s) => s.toLowerCase() === styleParam.toLowerCase());
      if (match) setStyle(match);
    }

    const weatherParam = searchParams.get('weather');
    if (weatherParam) {
      const match = WEATHERS.find((w) => w.toLowerCase().includes(weatherParam.toLowerCase()));
      if (match) setWeather(match);
    }
  }, [searchParams]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState<GeneratedOutfit[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      // Simulate intelligent reasoning delay
      await new Promise((r) => setTimeout(r, 1200));

      const generated = await generateOutfits(
        items,
        {
          occasion,
          style,
          weather,
          formality,
          experimentLevel: experimentLevel === 'adventurous' ? 8 : 5,
        },
        4
      );

      setRecommendations(generated);
    } catch {
      // Fallback
    } finally {
      setIsGenerating(false);
    }
  };

  const [swapModalState, setSwapModalState] = useState<{
    isOpen: boolean;
    outfit: GeneratedOutfit | null;
    category: string;
  }>({
    isOpen: false,
    outfit: null,
    category: 'tops',
  });

  const handleOpenSwap = (outfit: GeneratedOutfit, slot: string) => {
    setSwapModalState({
      isOpen: true,
      outfit,
      category: slot || 'tops',
    });
  };

  const handleSwapItem = (outfitId: string, category: string, newItem: WardrobeItem) => {
    setRecommendations((prev) =>
      prev.map((rec) => {
        if (rec.id !== outfitId) return rec;

        const currentItems = rec.items || [];
        const hasCat = currentItems.some(
          (i) => i.category.toLowerCase() === category.toLowerCase()
        );
        const updatedItems = hasCat
          ? currentItems.map((i) =>
              i.category.toLowerCase() === category.toLowerCase() ? newItem : i
            )
          : [...currentItems, newItem];

        const scoreBreakdown = scoreOutfit(updatedItems, {
          occasion,
          style,
          weather,
          formality,
        });

        const updatedExplanation = explainOutfit(updatedItems, occasion, style);

        return {
          ...rec,
          items: updatedItems,
          styleMatchScore: scoreBreakdown.totalScore,
          colorHarmonyScore: scoreBreakdown.colorHarmony,
          whyItWorks: updatedExplanation,
          explanation: updatedExplanation,
        };
      })
    );
  };

  const handleSaveRecommendation = async (outfit: GeneratedOutfit) => {
    await saveOutfit(outfit);
    setSavedIds((prev) => new Set([...prev, outfit.id]));
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in">
        {/* Editorial Page Header */}
        <div className="pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="editorial">AI Stylist Engine</Badge>
            <span className="text-xs text-stone-400">Uses 100% owned wardrobe pieces</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
            {activeMode === 'canvas'
              ? 'Interactive Outfit Canvas'
              : activeMode === 'travel'
              ? 'AI Travel Capsule & Packing'
              : 'What are you dressing for?'}
          </h1>
          <p className="text-sm text-stone-500 mt-1 max-w-2xl">
            {activeMode === 'canvas'
              ? 'Mix and match any pieces from your digital wardrobe with real-time AI color harmony and style scoring.'
              : activeMode === 'travel'
              ? 'Generate a minimal, highly-efficient carry-on packing list and daily outfit itinerary for any trip.'
              : 'Specify your destination, style intent, and weather. VASTYLE will curate optimal outfits strictly from your active wardrobe.'}
          </p>
        </div>

        {/* Stylist Mode Switcher Tabs */}
        <div className="flex items-center gap-2 border-b border-stone-200 pb-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveMode('generator')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
              activeMode === 'generator'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            AI Recommendations
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('canvas')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
              activeMode === 'canvas'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Palette className="w-4 h-4 text-stone-400" />
            Interactive Outfit Canvas
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('travel')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
              activeMode === 'travel'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            <Luggage className="w-4 h-4 text-stone-400" />
            AI Travel Packing Capsule
          </button>
        </div>

        {activeMode === 'canvas' && <OutfitBuilderCanvas />}

        {activeMode === 'travel' && <TravelCapsuleAssistant />}

        {activeMode === 'generator' && (
          <>
            {/* Generator Controls Card */}
            <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-sm space-y-6">
          {/* 1. OCCASIONS SELECTION */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-3">
              1. Select Occasion
            </label>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((occ) => {
                const isSelected = occasion === occ;
                return (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setOccasion(occ)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-neutral-950 text-white shadow-xs scale-[1.02]'
                        : 'bg-stone-50 text-stone-700 hover:bg-stone-100 hover:text-neutral-950 border border-stone-200/80'
                    }`}
                  >
                    {occ}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. STYLE SELECTION */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-3">
              2. Preferred Style Aesthetic
            </label>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((st) => {
                const isSelected = style === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStyle(st)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-neutral-950 text-white shadow-xs scale-[1.02]'
                        : 'bg-stone-50 text-stone-700 hover:bg-stone-100 hover:text-neutral-950 border border-stone-200/80'
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. FINE-TUNING CONTROLS (Weather, Formality, Experimentation) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-stone-100 text-xs">
            <div>
              <label className="font-semibold text-stone-700 block mb-2">Weather Condition</label>
              <select
                value={weather}
                onChange={(e) => setWeather(e.target.value)}
                className="w-full h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs text-neutral-900 font-medium"
              >
                {WEATHERS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between font-semibold text-stone-700 mb-2">
                <span>Formality Target</span>
                <span className="text-neutral-950 font-bold">{formality} / 10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={formality}
                onChange={(e) => setFormality(Number(e.target.value))}
                className="w-full accent-neutral-950 mt-2"
              />
              <div className="flex justify-between text-[10px] text-stone-400 mt-1">
                <span>Lounge / Casual</span>
                <span>Black Tie Formal</span>
              </div>
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-2">Experiment Level</label>
              <div className="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl">
                {(['safe', 'balanced', 'adventurous'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setExperimentLevel(lvl)}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-colors ${
                      experimentLevel === lvl
                        ? 'bg-white text-neutral-950 shadow-xs'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* GENERATE BUTTON */}
          <div className="pt-2">
            <Button
              size="lg"
              variant="primary"
              onClick={handleGenerate}
              isLoading={isGenerating}
              className="w-full sm:w-auto px-8 gap-2.5 shadow-md bg-neutral-950 hover:bg-neutral-800 text-white"
            >
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Generate Outfit Recommendations</span>
            </Button>
          </div>
        </div>

        {/* RESULTS SECTION */}
        {recommendations.length > 0 && (
          <section className="space-y-6 animate-in slide-in-from-bottom-4">
            <div className="flex items-center justify-between pb-2 border-b border-stone-200">
              <div>
                <h2 className="text-2xl font-bold font-serif text-neutral-950">
                  Recommended Looks for {occasion}
                </h2>
                <p className="text-xs text-stone-500">
                  Formulated using {items.length} garments from your digital wardrobe
                </p>
              </div>

              <span className="text-xs font-semibold text-stone-600 bg-stone-100 px-3 py-1 rounded-full border border-stone-200">
                {recommendations.length} Looks Generated
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recommendations.map((rec) => (
                <OutfitCard
                  key={rec.id}
                  outfit={rec}
                  isSaved={savedIds.has(rec.id)}
                  onSave={() => handleSaveRecommendation(rec)}
                  onChangeItem={(slot) => handleOpenSwap(rec, slot)}
                />
              ))}
            </div>
          </section>
        )}
      </>
    )}

        {/* SWAP ITEM MODAL */}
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

export default function StylistPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-stone-50/50 flex items-center justify-center p-8">
          <div className="animate-pulse space-y-4 max-w-xl w-full">
            <div className="h-8 bg-stone-200 rounded-lg w-1/3" />
            <div className="h-4 bg-stone-200 rounded w-2/3" />
            <div className="h-64 bg-stone-200 rounded-2xl" />
          </div>
        </div>
      }
    >
      <StylistContent />
    </Suspense>
  );
}
