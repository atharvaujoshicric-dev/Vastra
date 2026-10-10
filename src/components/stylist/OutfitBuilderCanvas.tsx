'use client';

import React, { useState, useMemo } from 'react';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { WardrobeItem, GeneratedOutfit } from '@/types';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { getWardrobeImage, getColorHex } from '@/lib/wardrobe/imageHelper';
import { calculateColorHarmony, calculateStyleMatch, explainOutfit } from '@/lib/ai/stylist';
import { Sparkles, Check, BookmarkPlus, ArrowRightLeft, Info, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function OutfitBuilderCanvas() {
  const { items, saveOutfit, markOutfitWorn } = useWardrobe();

  // Filter items by categories
  const tops = useMemo(() => items.filter((i) => i.category === 'tops'), [items]);
  const bottoms = useMemo(() => items.filter((i) => i.category === 'bottoms'), [items]);
  const shoes = useMemo(() => items.filter((i) => i.category === 'shoes'), [items]);
  const outerwears = useMemo(() => items.filter((i) => i.category === 'outerwear'), [items]);
  const accessories = useMemo(() => items.filter((i) => i.category === 'accessories'), [items]);

  // Selected pieces in the canvas
  const [selectedTop, setSelectedTop] = useState<WardrobeItem | null>(tops[0] || null);
  const [selectedBottom, setSelectedBottom] = useState<WardrobeItem | null>(bottoms[0] || null);
  const [selectedShoes, setSelectedShoes] = useState<WardrobeItem | null>(shoes[0] || null);
  const [selectedOuterwear, setSelectedOuterwear] = useState<WardrobeItem | null>(outerwears[0] || null);
  const [selectedAccessory, setSelectedAccessory] = useState<WardrobeItem | null>(accessories[0] || null);

  const [activeSlot, setActiveSlot] = useState<'tops' | 'bottoms' | 'shoes' | 'outerwear' | 'accessories' | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isWorn, setIsWorn] = useState(false);

  // Active outfit pieces
  const currentOutfitItems = useMemo(() => {
    return [selectedTop, selectedBottom, selectedShoes, selectedOuterwear, selectedAccessory].filter(
      (i): i is WardrobeItem => Boolean(i)
    );
  }, [selectedTop, selectedBottom, selectedShoes, selectedOuterwear, selectedAccessory]);

  // Live AI Scoring calculations
  const colorHarmony = useMemo(() => calculateColorHarmony(currentOutfitItems), [currentOutfitItems]);
  const styleMatch = useMemo(() => calculateStyleMatch(currentOutfitItems, 'Smart Casual'), [currentOutfitItems]);

  const avgFormality = useMemo(() => {
    if (currentOutfitItems.length === 0) return 5;
    const sum = currentOutfitItems.reduce((acc, curr) => acc + (curr.formality || 5), 0);
    return Math.round((sum / currentOutfitItems.length) * 10) / 10;
  }, [currentOutfitItems]);

  const totalScore = useMemo(() => {
    return Math.min(98, Math.round(colorHarmony * 0.5 + styleMatch * 0.5));
  }, [colorHarmony, styleMatch]);

  const aiExplanation = useMemo(() => {
    return explainOutfit(currentOutfitItems, 'Smart Casual', 'Smart Casual');
  }, [currentOutfitItems]);

  const createGeneratedOutfit = (): GeneratedOutfit => ({
    id: `custom-outfit-${Date.now()}`,
    name: `${selectedTop?.name || 'Custom'} + ${selectedBottom?.name || 'Look'}`,
    items: currentOutfitItems,
    styleMatchScore: totalScore,
    colorHarmonyScore: colorHarmony,
    weatherSuitability: 'Excellent',
    occasion: 'Smart Casual',
    style: 'Smart Casual',
    whyItWorks: aiExplanation,
    explanation: aiExplanation,
    composition: {
      top: selectedTop || undefined,
      bottom: selectedBottom || undefined,
      shoes: selectedShoes || undefined,
      outerwear: selectedOuterwear || undefined,
      accessories: selectedAccessory ? [selectedAccessory] : [],
    },
  });

  const handleSave = async () => {
    if (currentOutfitItems.length === 0) return;
    const generated = createGeneratedOutfit();
    await saveOutfit(generated);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleWear = async () => {
    if (currentOutfitItems.length === 0) return;
    const generated = createGeneratedOutfit();
    const saved = await saveOutfit(generated);
    await markOutfitWorn(saved.id, 'Smart Casual');
    setIsWorn(true);
    setTimeout(() => setIsWorn(false), 3000);
  };

  const getSlotItems = () => {
    switch (activeSlot) {
      case 'tops':
        return tops;
      case 'bottoms':
        return bottoms;
      case 'shoes':
        return shoes;
      case 'outerwear':
        return outerwears;
      case 'accessories':
        return accessories;
      default:
        return [];
    }
  };

  return (
    <div className="space-y-6">
      {/* Canvas Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Garment Slots */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-neutral-950 font-serif">Outfit Canvas</h3>
              <p className="text-xs text-stone-500">Click any garment slot to swap with your actual wardrobe</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% Owned Pieces
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {/* 1. TOP SLOT */}
            <div
              onClick={() => setActiveSlot('tops')}
              className={`group relative rounded-2xl border-2 transition-all cursor-pointer p-3 flex flex-col items-center text-center ${
                activeSlot === 'tops' ? 'border-neutral-950 bg-stone-50' : 'border-stone-200 hover:border-stone-400 bg-white'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">Top</span>
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-100 mb-2 border border-stone-200/60 shadow-xs">
                {selectedTop ? (
                  <WardrobeImage
                    src={getWardrobeImage(selectedTop)}
                    alt={selectedTop.name}
                    category="tops"
                    color={selectedTop.color}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">Empty</div>
                )}
              </div>
              <p className="text-xs font-semibold text-neutral-900 truncate w-full">{selectedTop?.name || 'Select Top'}</p>
              <p className="text-[10px] text-stone-400">{selectedTop?.color} • {selectedTop?.fit}</p>
              <span className="mt-2 text-[10px] font-medium text-stone-500 flex items-center gap-1 group-hover:text-black">
                <ArrowRightLeft className="w-3 h-3" /> Swap
              </span>
            </div>

            {/* 2. BOTTOM SLOT */}
            <div
              onClick={() => setActiveSlot('bottoms')}
              className={`group relative rounded-2xl border-2 transition-all cursor-pointer p-3 flex flex-col items-center text-center ${
                activeSlot === 'bottoms' ? 'border-neutral-950 bg-stone-50' : 'border-stone-200 hover:border-stone-400 bg-white'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">Bottom</span>
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-100 mb-2 border border-stone-200/60 shadow-xs">
                {selectedBottom ? (
                  <WardrobeImage
                    src={getWardrobeImage(selectedBottom)}
                    alt={selectedBottom.name}
                    category="bottoms"
                    color={selectedBottom.color}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">Empty</div>
                )}
              </div>
              <p className="text-xs font-semibold text-neutral-900 truncate w-full">{selectedBottom?.name || 'Select Bottom'}</p>
              <p className="text-[10px] text-stone-400">{selectedBottom?.color} • {selectedBottom?.material?.split(' ')[0]}</p>
              <span className="mt-2 text-[10px] font-medium text-stone-500 flex items-center gap-1 group-hover:text-black">
                <ArrowRightLeft className="w-3 h-3" /> Swap
              </span>
            </div>

            {/* 3. SHOES SLOT */}
            <div
              onClick={() => setActiveSlot('shoes')}
              className={`group relative rounded-2xl border-2 transition-all cursor-pointer p-3 flex flex-col items-center text-center ${
                activeSlot === 'shoes' ? 'border-neutral-950 bg-stone-50' : 'border-stone-200 hover:border-stone-400 bg-white'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">Footwear</span>
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-100 mb-2 border border-stone-200/60 shadow-xs">
                {selectedShoes ? (
                  <WardrobeImage
                    src={getWardrobeImage(selectedShoes)}
                    alt={selectedShoes.name}
                    category="shoes"
                    color={selectedShoes.color}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">Empty</div>
                )}
              </div>
              <p className="text-xs font-semibold text-neutral-900 truncate w-full">{selectedShoes?.name || 'Select Shoes'}</p>
              <p className="text-[10px] text-stone-400">{selectedShoes?.color} • {selectedShoes?.subcategory}</p>
              <span className="mt-2 text-[10px] font-medium text-stone-500 flex items-center gap-1 group-hover:text-black">
                <ArrowRightLeft className="w-3 h-3" /> Swap
              </span>
            </div>

            {/* 4. OUTERWEAR SLOT */}
            <div
              onClick={() => setActiveSlot('outerwear')}
              className={`group relative rounded-2xl border-2 transition-all cursor-pointer p-3 flex flex-col items-center text-center ${
                activeSlot === 'outerwear' ? 'border-neutral-950 bg-stone-50' : 'border-stone-200 hover:border-stone-400 bg-white'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">Outerwear (Optional)</span>
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-100 mb-2 border border-stone-200/60 shadow-xs">
                {selectedOuterwear ? (
                  <WardrobeImage
                    src={getWardrobeImage(selectedOuterwear)}
                    alt={selectedOuterwear.name}
                    category="outerwear"
                    color={selectedOuterwear.color}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">None</div>
                )}
              </div>
              <p className="text-xs font-semibold text-neutral-900 truncate w-full">{selectedOuterwear?.name || 'None'}</p>
              <p className="text-[10px] text-stone-400">{selectedOuterwear?.color || 'Optional'}</p>
              <div className="flex gap-2 mt-2">
                <span className="text-[10px] font-medium text-stone-500 flex items-center gap-1 group-hover:text-black">
                  <ArrowRightLeft className="w-3 h-3" /> Swap
                </span>
                {selectedOuterwear && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedOuterwear(null);
                    }}
                    className="text-[10px] text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {/* 5. ACCESSORY SLOT */}
            <div
              onClick={() => setActiveSlot('accessories')}
              className={`group relative rounded-2xl border-2 transition-all cursor-pointer p-3 flex flex-col items-center text-center ${
                activeSlot === 'accessories' ? 'border-neutral-950 bg-stone-50' : 'border-stone-200 hover:border-stone-400 bg-white'
              }`}
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">Accessory</span>
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-stone-100 mb-2 border border-stone-200/60 shadow-xs">
                {selectedAccessory ? (
                  <WardrobeImage
                    src={getWardrobeImage(selectedAccessory)}
                    alt={selectedAccessory.name}
                    category="accessories"
                    color={selectedAccessory.color}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">None</div>
                )}
              </div>
              <p className="text-xs font-semibold text-neutral-900 truncate w-full">{selectedAccessory?.name || 'None'}</p>
              <p className="text-[10px] text-stone-400">{selectedAccessory?.color || 'Optional'}</p>
              <div className="flex gap-2 mt-2">
                <span className="text-[10px] font-medium text-stone-500 flex items-center gap-1 group-hover:text-black">
                  <ArrowRightLeft className="w-3 h-3" /> Swap
                </span>
                {selectedAccessory && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedAccessory(null);
                    }}
                    className="text-[10px] text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Garment Selector Tray (when a slot is active) */}
          {activeSlot && (
            <div className="mt-4 p-4 rounded-2xl bg-stone-50 border border-stone-200 animate-in fade-in duration-200">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Select {activeSlot.toUpperCase()} ({getSlotItems().length} owned pieces)
                </span>
                <button
                  onClick={() => setActiveSlot(null)}
                  className="text-xs text-stone-400 hover:text-black"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-60 overflow-y-auto pr-1">
                {getSlotItems().map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (activeSlot === 'tops') setSelectedTop(item);
                      if (activeSlot === 'bottoms') setSelectedBottom(item);
                      if (activeSlot === 'shoes') setSelectedShoes(item);
                      if (activeSlot === 'outerwear') setSelectedOuterwear(item);
                      if (activeSlot === 'accessories') setSelectedAccessory(item);
                      setActiveSlot(null);
                    }}
                    className="p-2 bg-white rounded-xl border border-stone-200 hover:border-black text-left flex items-center gap-2 transition-all hover:shadow-xs"
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-stone-100 flex-shrink-0 border border-stone-100">
                      <WardrobeImage
                        src={getWardrobeImage(item)}
                        alt={item.name}
                        category={item.category}
                        color={item.color}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-neutral-900 truncate">{item.name}</p>
                      <p className="text-[10px] text-stone-400 truncate">{item.color} • Score {item.versatility_score}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live AI Evaluator */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="text-base font-bold text-neutral-950 font-serif flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Live AI Style Verdict
            </h3>
            <span className="text-xs font-mono font-semibold text-stone-500">Real-time</span>
          </div>

          {/* Big Score Radial Badge */}
          <div className="flex items-center gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200/80">
            <div className="w-16 h-16 rounded-2xl bg-neutral-950 text-white flex flex-col items-center justify-center font-mono flex-shrink-0 shadow-sm">
              <span className="text-2xl font-bold leading-none">{totalScore}</span>
              <span className="text-[9px] uppercase tracking-wider text-stone-400">Match %</span>
            </div>
            <div>
              <p className="text-xs font-bold text-stone-900">
                {totalScore >= 90 ? 'High Fashion Editorial Match' : totalScore >= 80 ? 'Harmonious Everyday Smart-Casual' : 'Experimental Contrast Combination'}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[11px] text-stone-500">Palette:</span>
                <div className="flex -space-x-1">
                  {currentOutfitItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
                      style={{ backgroundColor: getColorHex(item.color) }}
                      title={`${item.color} (${item.name})`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Metric Meters */}
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium text-stone-600 mb-1">
                <span>Color Harmony</span>
                <span className="font-mono">{colorHarmony}%</span>
              </div>
              <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                <div className="h-full bg-stone-900 rounded-full transition-all duration-500" style={{ width: `${colorHarmony}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-stone-600 mb-1">
                <span>Style Alignment</span>
                <span className="font-mono">{styleMatch}%</span>
              </div>
              <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                <div className="h-full bg-stone-900 rounded-full transition-all duration-500" style={{ width: `${styleMatch}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-stone-600 mb-1">
                <span>Formality Calibration</span>
                <span className="font-mono">{avgFormality}/10</span>
              </div>
              <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                <div className="h-full bg-stone-900 rounded-full transition-all duration-500" style={{ width: `${avgFormality * 10}%` }} />
              </div>
            </div>
          </div>

          {/* AI Explanation Box */}
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs text-stone-600 leading-relaxed flex items-start gap-2.5">
            <Info className="w-4 h-4 text-stone-400 flex-shrink-0 mt-0.5" />
            <p>{aiExplanation}</p>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button
              onClick={handleWear}
              variant="outline"
              className="h-11 rounded-xl text-xs font-semibold gap-1.5"
            >
              {isWorn ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  Worn Today!
                </>
              ) : (
                'Wear This Outfit'
              )}
            </Button>

            <Button
              onClick={handleSave}
              className="h-11 rounded-xl text-xs font-semibold bg-neutral-950 hover:bg-black text-white gap-1.5"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  Saved!
                </>
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4" />
                  Save Outfit
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
