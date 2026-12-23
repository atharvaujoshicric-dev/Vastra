'use client';

import React, { useState, useMemo } from 'react';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { WardrobeItem, GeneratedOutfit, WardrobeCategory } from '@/types';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { getWardrobeImage, getColorHex } from '@/lib/wardrobe/imageHelper';
import { calculateColorHarmony, calculateStyleMatch, calculateOccasionMatch, explainOutfit } from '@/lib/ai/stylist';
import { ColorPaletteWheel } from '@/components/stylist/ColorPaletteWheel';
import { useToast } from '@/components/ui/toast';
import { Sparkles, Check, BookmarkPlus, ArrowRightLeft, Info, ShieldCheck, Shuffle, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CANVAS_OCCASIONS = ['Office', 'Casual', 'Date', 'Dinner', 'Party', 'Travel', 'Formal'];
const CANVAS_STYLES = ['Smart Casual', 'Minimal', 'Streetwear', 'Old Money', 'Casual', 'Formal'];
const RACK_TABS: Array<{ key: WardrobeCategory; label: string }> = [
  { key: 'tops', label: 'Tops' },
  { key: 'bottoms', label: 'Bottoms' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'outerwear', label: 'Layers' },
  { key: 'accessories', label: 'Accs' },
];

export function OutfitBuilderCanvas() {
  const { items, saveOutfit, markOutfitWorn } = useWardrobe();
  const { showToast } = useToast();

  // Filter active items by categories
  const tops = useMemo(() => items.filter((i) => i.category === 'tops' && i.status === 'active'), [items]);
  const bottoms = useMemo(() => items.filter((i) => i.category === 'bottoms' && i.status === 'active'), [items]);
  const shoes = useMemo(() => items.filter((i) => i.category === 'shoes' && i.status === 'active'), [items]);
  const outerwears = useMemo(() => items.filter((i) => i.category === 'outerwear' && i.status === 'active'), [items]);
  const accessories = useMemo(() => items.filter((i) => i.category === 'accessories' && i.status === 'active'), [items]);

  // Selected pieces resolved against live wardrobe items
  const [selectedTopId, setSelectedTopId] = useState<string | null>(tops[0]?.id || null);
  const [selectedBottomId, setSelectedBottomId] = useState<string | null>(bottoms[0]?.id || null);
  const [selectedShoesId, setSelectedShoesId] = useState<string | null>(shoes[0]?.id || null);
  const [selectedOuterwearId, setSelectedOuterwearId] = useState<string | null>(outerwears[0]?.id || null);
  const [selectedAccessoryId, setSelectedAccessoryId] = useState<string | null>(accessories[0]?.id || null);

  const selectedTop = tops.find((i) => i.id === selectedTopId) || tops[0] || null;
  const selectedBottom = bottoms.find((i) => i.id === selectedBottomId) || bottoms[0] || null;
  const selectedShoes = shoes.find((i) => i.id === selectedShoesId) || shoes[0] || null;
  const selectedOuterwear = selectedOuterwearId ? outerwears.find((i) => i.id === selectedOuterwearId) || null : null;
  const selectedAccessory = selectedAccessoryId ? accessories.find((i) => i.id === selectedAccessoryId) || null : null;

  const [targetOccasion, setTargetOccasion] = useState('Office');
  const [targetStyle, setTargetStyle] = useState('Smart Casual');
  const [activeSlot, setActiveSlot] = useState<WardrobeCategory>('tops');
  const [draggedItem, setDraggedItem] = useState<WardrobeItem | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<WardrobeCategory | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isWorn, setIsWorn] = useState(false);

  const assignToSlot = (item: WardrobeItem, slotOverride?: WardrobeCategory) => {
    const slot = slotOverride || item.category;
    if (slot === 'tops') setSelectedTopId(item.id);
    if (slot === 'bottoms') setSelectedBottomId(item.id);
    if (slot === 'shoes') setSelectedShoesId(item.id);
    if (slot === 'outerwear') setSelectedOuterwearId(item.id);
    if (slot === 'accessories') setSelectedAccessoryId(item.id);
  };

  const handleDropOnSlot = (slot: WardrobeCategory) => {
    if (!draggedItem) return;
    if (draggedItem.category !== slot) {
      assignToSlot(draggedItem);
      showToast(`Placed ${draggedItem.name} in ${draggedItem.category}.`, 'info');
    } else {
      assignToSlot(draggedItem, slot);
      showToast(`Updated ${slot} with ${draggedItem.name}.`, 'success');
    }
    setDraggedItem(null);
    setDragOverSlot(null);
  };

  const handleRandomize = () => {
    const pick = (arr: WardrobeItem[]) =>
      arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : null;
    setSelectedTopId(pick(tops)?.id || null);
    setSelectedBottomId(pick(bottoms)?.id || null);
    setSelectedShoesId(pick(shoes)?.id || null);
    setSelectedOuterwearId(Math.random() > 0.35 ? pick(outerwears)?.id || null : null);
    setSelectedAccessoryId(Math.random() > 0.25 ? pick(accessories)?.id || null : null);
    showToast('Remixed a fresh flat-lay look from your wardrobe!', 'info');
  };

  const currentOutfitItems = useMemo(() => {
    return [selectedTop, selectedBottom, selectedShoes, selectedOuterwear, selectedAccessory].filter(
      (i): i is WardrobeItem => Boolean(i)
    );
  }, [selectedTop, selectedBottom, selectedShoes, selectedOuterwear, selectedAccessory]);

  const colorHarmony = useMemo(() => calculateColorHarmony(currentOutfitItems), [currentOutfitItems]);
  const styleMatch = useMemo(() => calculateStyleMatch(currentOutfitItems, targetStyle), [currentOutfitItems, targetStyle]);
  const occasionMatch = useMemo(() => calculateOccasionMatch(currentOutfitItems, targetOccasion), [currentOutfitItems, targetOccasion]);

  const avgFormality = useMemo(() => {
    if (currentOutfitItems.length === 0) return 5;
    const sum = currentOutfitItems.reduce((acc, curr) => acc + (curr.formality || 5), 0);
    return Math.round((sum / currentOutfitItems.length) * 10) / 10;
  }, [currentOutfitItems]);

  const totalScore = useMemo(() => {
    if (currentOutfitItems.length === 0) return 0;
    return Math.min(98, Math.round(colorHarmony * 0.4 + styleMatch * 0.3 + occasionMatch * 0.3));
  }, [currentOutfitItems.length, colorHarmony, styleMatch, occasionMatch]);

  const aiExplanation = useMemo(() => {
    return explainOutfit(currentOutfitItems, targetOccasion, targetStyle);
  }, [currentOutfitItems, targetOccasion, targetStyle]);

  const createGeneratedOutfit = (): GeneratedOutfit => ({
    id: `custom-outfit-${Date.now()}`,
    name: `${selectedTop?.name || 'Custom'} + ${selectedBottom?.name || 'Look'}`,
    items: currentOutfitItems,
    styleMatchScore: totalScore,
    colorHarmonyScore: colorHarmony,
    weatherSuitability: 'Great',
    occasion: targetOccasion,
    style: targetStyle,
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
    showToast(`Saved "${generated.name}" to your lookbook!`, 'success');
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleWear = async () => {
    if (currentOutfitItems.length === 0) return;
    const generated = createGeneratedOutfit();
    const saved = await saveOutfit(generated);
    await markOutfitWorn(saved.id, targetOccasion);
    setIsWorn(true);
    showToast(`Logged "${generated.name}" for today!`, 'success');
    setTimeout(() => setIsWorn(false), 3000);
  };

  const getSlotItems = (slot: WardrobeCategory) => {
    switch (slot) {
      case 'tops': return tops;
      case 'bottoms': return bottoms;
      case 'shoes': return shoes;
      case 'outerwear': return outerwears;
      case 'accessories': return accessories;
    }
  };

  const slots: Array<{
    key: WardrobeCategory;
    label: string;
    item: WardrobeItem | null;
    optional?: boolean;
    onClear?: () => void;
  }> = [
    { key: 'tops', label: '01 · Top', item: selectedTop },
    { key: 'bottoms', label: '02 · Bottom', item: selectedBottom },
    { key: 'shoes', label: '03 · Footwear', item: selectedShoes },
    {
      key: 'outerwear',
      label: '04 · Outer Layer',
      item: selectedOuterwear,
      optional: true,
      onClear: () => setSelectedOuterwearId(null),
    },
    {
      key: 'accessories',
      label: '05 · Accessory',
      item: selectedAccessory,
      optional: true,
      onClear: () => setSelectedAccessoryId(null),
    },
  ];

  const rackItems = getSlotItems(activeSlot);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Interactive Flat-Lay Moodboard + Draggable Wardrobe Rack */}
        <div className="lg:col-span-7 space-y-5">
          {/* Flat-Lay Moodboard Table */}
          <div className="relative studio-flatlay-bg rounded-3xl border border-[#dfd8cc] p-5 sm:p-7 shadow-[0_6px_30px_rgba(20,20,19,0.05)] space-y-5 overflow-hidden">
            {/* Editorial corner crop marks */}
            <span className="pointer-events-none absolute top-3 left-3 w-3 h-3 border-t border-l border-[#a67c37]/60" />
            <span className="pointer-events-none absolute top-3 right-3 w-3 h-3 border-t border-r border-[#a67c37]/60" />
            <span className="pointer-events-none absolute bottom-3 left-3 w-3 h-3 border-b border-l border-[#a67c37]/60" />
            <span className="pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b border-r border-[#a67c37]/60" />

            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#dfd8cc]/80">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#a67c37] font-semibold block">
                  FLAT-LAY STUDIO · DRAG OR CLICK
                </span>
                <h3 className="text-lg font-bold text-neutral-950 font-serif">Interactive Moodboard</h3>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleRandomize}
                  className="h-8 text-xs gap-1.5 bg-[#fffdf9] border-[#d4cbba] hover:border-neutral-950"
                >
                  <Shuffle className="w-3.5 h-3.5 text-[#a67c37]" />
                  <span>Remix Look</span>
                </Button>
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#fffdf9] text-emerald-800 text-[10px] font-mono uppercase tracking-wider font-semibold border border-[#dfd8cc]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  100% Owned
                </div>
              </div>
            </div>

            {/* Target Context Selectors */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block mb-1">
                  Occasion
                </label>
                <select
                  value={targetOccasion}
                  onChange={(e) => setTargetOccasion(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[#d4cbba] bg-[#fffdf9] px-3 text-xs font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                >
                  {CANVAS_OCCASIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 block mb-1">
                  Style Aesthetic
                </label>
                <select
                  value={targetStyle}
                  onChange={(e) => setTargetStyle(e.target.value)}
                  className="w-full h-9 rounded-xl border border-[#d4cbba] bg-[#fffdf9] px-3 text-xs font-medium text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                >
                  {CANVAS_STYLES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dropzone Garment Slots */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {slots.map((slot) => {
                const isActive = activeSlot === slot.key;
                const isDropTarget = dragOverSlot === slot.key;

                return (
                  <div
                    key={slot.key}
                    onClick={() => setActiveSlot(slot.key)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverSlot(slot.key);
                    }}
                    onDragLeave={() => setDragOverSlot(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDropOnSlot(slot.key);
                    }}
                    className={`group relative rounded-2xl border-2 transition-all cursor-pointer p-3 flex flex-col items-center text-center bg-[#fffdf9] shadow-[0_4px_14px_rgba(20,20,19,0.04)] ${
                      isDropTarget
                        ? 'border-[#a67c37] border-dashed scale-[1.03] ring-4 ring-[#a67c37]/15'
                        : isActive
                        ? 'border-neutral-950'
                        : 'border-[#e5dfd3] hover:border-[#a67c37]'
                    }`}
                  >
                    <span className="text-[9px] font-mono font-semibold uppercase tracking-[0.14em] text-[#a67c37] mb-2">
                      {slot.label}
                    </span>

                    <div className="w-full aspect-[4/5] max-w-[128px] rounded-xl overflow-hidden bg-stone-100 mb-2.5 border border-[#ebe5da] shadow-xs">
                      {slot.item ? (
                        <WardrobeImage
                          src={getWardrobeImage(slot.item)}
                          alt={slot.item.name}
                          category={slot.key}
                          color={slot.item.color}
                          name={slot.item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[11px] text-stone-400 px-2">
                          <span>{slot.optional ? 'Drop layer' : 'Empty'}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs font-bold font-serif text-neutral-950 truncate w-full">
                      {slot.item?.name || 'None selected'}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5 text-[10px] text-stone-500">
                      {slot.item && (
                        <span
                          className="w-2 h-2 rounded-full border border-black/15"
                          style={{ backgroundColor: getColorHex(slot.item.color) }}
                        />
                      )}
                      <span className="truncate">{slot.item ? `${slot.item.color} · ${slot.item.fit}` : 'Optional'}</span>
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-medium text-stone-400 flex items-center gap-1 group-hover:text-neutral-950">
                        <ArrowRightLeft className="w-2.5 h-2.5" /> Swap
                      </span>
                      {slot.optional && slot.item && slot.onClear && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            slot.onClear?.();
                          }}
                          className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Draggable Wardrobe Rack */}
          <div className="bg-[#fffdf9] rounded-3xl border border-[#dfd8cc] p-4 sm:p-5 shadow-[0_2px_14px_rgba(20,20,19,0.03)] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#a67c37] font-semibold">
                  WARDROBE RACK · DRAG ONTO BOARD
                </span>
                <p className="text-xs text-stone-500">
                  Drag any garment onto its flat-lay slot above, or click to equip instantly
                </p>
              </div>
              <div className="flex gap-1 bg-[#f3efe7] p-1 rounded-xl border border-[#e5dfd3] overflow-x-auto no-scrollbar">
                {RACK_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveSlot(tab.key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      activeSlot === tab.key
                        ? 'bg-neutral-950 text-white'
                        : 'text-stone-600 hover:text-neutral-950'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {rackItems.map((item) => {
                const isEquipped = currentOutfitItems.some((c) => c.id === item.id);
                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => {
                      setDraggedItem(item);
                      setActiveSlot(item.category);
                    }}
                    onDragEnd={() => {
                      setDraggedItem(null);
                      setDragOverSlot(null);
                    }}
                    onClick={() => assignToSlot(item, activeSlot)}
                    className={`group p-2 rounded-xl border transition-all cursor-grab active:cursor-grabbing flex items-center gap-2 ${
                      isEquipped
                        ? 'bg-[#f5ecda]/50 border-[#a67c37] ring-1 ring-[#a67c37]/40'
                        : 'bg-white border-[#e5dfd3] hover:border-neutral-950'
                    }`}
                  >
                    <div className="w-11 h-12 rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-100 relative">
                      <WardrobeImage
                        src={getWardrobeImage(item)}
                        alt={item.name}
                        category={item.category}
                        color={item.color}
                        name={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-neutral-900 truncate">{item.name}</p>
                      <p className="text-[10px] text-stone-400 truncate flex items-center gap-1">
                        <GripVertical className="w-2.5 h-2.5 shrink-0 opacity-60" />
                        {item.color} · {item.versatility_score}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Live AI Verdict + Interactive Color Harmony Wheel */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#fffdf9] rounded-3xl border border-[#dfd8cc] p-5 sm:p-6 shadow-[0_4px_20px_rgba(20,20,19,0.04)] space-y-5">
            <div className="flex items-center justify-between border-b border-[#eee9e0] pb-3">
              <h3 className="text-base font-bold text-neutral-950 font-serif flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#a67c37]" />
                Stylist Verdict
              </h3>
              <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500">Live Score</span>
            </div>

            {/* Big Editorial Score Card */}
            <div className="flex items-center gap-4 bg-[#141413] text-white p-4 rounded-2xl border border-stone-800">
              <div className="w-16 h-16 rounded-2xl bg-white/10 border border-[#d6b87c]/40 flex flex-col items-center justify-center font-mono shrink-0">
                <span className="text-2xl font-bold font-serif text-[#d6b87c] leading-none">{totalScore}</span>
                <span className="text-[8px] uppercase tracking-widest text-stone-300 mt-1">Match %</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold font-serif text-white leading-snug">
                  {totalScore >= 90
                    ? 'Editorial Grade Pairing'
                    : totalScore >= 80
                    ? 'Sharp Everyday Cohesion'
                    : 'Experimental Contrast'}
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  {targetOccasion} · {targetStyle} · Formality {avgFormality}/10
                </p>
              </div>
            </div>

            {/* Metric Meters */}
            <div className="space-y-3">
              {[
                { label: 'Color Harmony', value: colorHarmony, display: `${colorHarmony}%`, pct: colorHarmony },
                { label: 'Occasion Fit', value: occasionMatch, display: `${occasionMatch}%`, pct: occasionMatch },
                { label: 'Style Alignment', value: styleMatch, display: `${styleMatch}%`, pct: styleMatch },
                { label: 'Formality Rating', value: avgFormality, display: `${avgFormality}/10`, pct: avgFormality * 10 },
              ].map((metric) => (
                <div key={metric.label}>
                  <div className="flex justify-between text-xs font-medium text-stone-600 mb-1">
                    <span>{metric.label}</span>
                    <span className="font-mono text-neutral-900 font-semibold">{metric.display}</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#eee9e0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-neutral-950 rounded-full transition-all duration-500"
                      style={{ width: `${metric.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Rationale Box */}
            <div className="p-3.5 rounded-2xl bg-[#f5ecda]/45 border border-[#e6d5b2] text-xs text-stone-700 leading-relaxed flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#a67c37] shrink-0 mt-0.5" />
              <p className="font-serif italic">{aiExplanation}</p>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button
                onClick={handleWear}
                variant="outline"
                className="h-11 rounded-xl text-xs font-semibold gap-1.5 bg-white border-[#d4cbba]"
              >
                {isWorn ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    Logged!
                  </>
                ) : (
                  'Wear Today'
                )}
              </Button>

              <Button
                onClick={handleSave}
                className="h-11 rounded-xl text-xs font-semibold bg-neutral-950 hover:bg-black text-white gap-1.5"
              >
                {isSaved ? (
                  <>
                    <Check className="w-4 h-4 text-[#d6b87c]" />
                    Saved!
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-4 h-4 text-[#d6b87c]" />
                    Save Look
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Interactive Live Palette Harmony Wheel */}
          <ColorPaletteWheel
            items={currentOutfitItems}
            title="Outfit Color Geometry"
            subtitle="Hover or tap any hue to inspect harmony balance"
            mode="outfit"
            compact
          />
        </div>
      </div>
    </div>
  );
}
