'use client';

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { WardrobeItem } from '@/types';
import { getWardrobeImage } from '@/lib/wardrobe/imageHelper';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Luggage,
  Plane,
  Sparkles,
  Calendar,
  CheckSquare,
  Square,
  Copy,
  Check,
} from 'lucide-react';
import { scoreOutfit, explainOutfit } from '@/lib/ai/stylist';
import { useToast } from '@/components/ui/toast';

interface DailyScheduleItem {
  dayNumber: number;
  title: string;
  occasion: string;
  items: WardrobeItem[];
  score: number;
  colorHarmony: number;
  explanation: string;
}

export default function CapsuleTravelPage() {
  const { items, saveOutfit } = useWardrobe();
  const { showToast } = useToast();

  // Generator inputs
  const [tripName, setTripName] = useState('48-Hour City Getaway');
  const [destination, setDestination] = useState('Milan & Lake Como');
  const [tripDays, setTripDays] = useState<number>(3);
  const [climate, setClimate] = useState<'mild' | 'warm' | 'cool'>('mild');
  const [vibe, setVibe] = useState<'smart-casual' | 'casual' | 'minimal' | 'formal'>('smart-casual');
  const [luggageType, setLuggageType] = useState<'carry-on' | 'checked'>('carry-on');

  // Selected capsule items
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [capsuleItems, setCapsuleItems] = useState<WardrobeItem[]>([]);
  const [dailySchedule, setDailySchedule] = useState<DailyScheduleItem[]>([]);
  const [packedItemIds, setPackedItemIds] = useState<Set<string>>(new Set());
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [savedDayNumbers, setSavedDayNumbers] = useState<Set<number>>(new Set());
  const [isSavingAll, setIsSavingAll] = useState(false);

  const handleSaveDayOutfit = async (day: DailyScheduleItem) => {
    await saveOutfit({
      name: `${tripName}: Day ${day.dayNumber} (${day.title})`,
      occasion: day.occasion,
      style:
        vibe === 'smart-casual'
          ? 'Smart Casual'
          : vibe === 'casual'
          ? 'Casual'
          : vibe === 'formal'
          ? 'Formal'
          : 'Minimal',
      items: day.items,
      style_match_score: day.score,
      color_harmony_score: day.colorHarmony,
      explanation: day.explanation,
      is_favorite: false,
    });
    setSavedDayNumbers((prev) => new Set([...prev, day.dayNumber]));
    showToast(`Saved Day ${day.dayNumber} outfit!`, 'success');
  };

  const handleSaveAllItinerary = async () => {
    setIsSavingAll(true);
    const resolvedStyle =
      vibe === 'smart-casual'
        ? 'Smart Casual'
        : vibe === 'casual'
        ? 'Casual'
        : vibe === 'formal'
        ? 'Formal'
        : 'Minimal';
    let newlySaved = 0;
    for (const day of dailySchedule) {
      if (!savedDayNumbers.has(day.dayNumber)) {
        await saveOutfit({
          name: `${tripName}: Day ${day.dayNumber} (${day.title})`,
          occasion: day.occasion,
          style: resolvedStyle,
          items: day.items,
          style_match_score: day.score,
          color_harmony_score: day.colorHarmony,
          explanation: day.explanation,
          is_favorite: false,
        });
        newlySaved += 1;
      }
    }
    setSavedDayNumbers(new Set(dailySchedule.map((d) => d.dayNumber)));
    setIsSavingAll(false);
    showToast(`Saved ${newlySaved} trip outfit${newlySaved === 1 ? '' : 's'} to your collection.`, 'success');
  };

  // Generate Capsule algorithm respecting duration, luggage format, climate, and aesthetic
  const handleGenerateCapsule = () => {
    setIsGenerating(true);

    setTimeout(() => {
      const rankItem = (item: WardrobeItem) => {
        let score = item.versatility_score || 75;
        const itemStyle = (item.style || '').toLowerCase();
        if (vibe === 'smart-casual' && (itemStyle.includes('smart casual') || itemStyle.includes('minimal'))) score += 12;
        if (vibe === 'casual' && (itemStyle.includes('casual') || itemStyle.includes('streetwear'))) score += 12;
        if (vibe === 'minimal' && itemStyle.includes('minimal')) score += 15;
        if (vibe === 'formal' && (itemStyle.includes('formal') || item.formality >= 7)) score += 15;

        const seasons = (item.season || ['All Season']).map((s) => s.toLowerCase());
        const isAll = seasons.some((s) => s.includes('all'));
        if (!isAll) {
          if (climate === 'warm' && seasons.some((s) => s.includes('summer') || s.includes('spring'))) score += 10;
          if (climate === 'warm' && seasons.some((s) => s.includes('winter'))) score -= 12;
          if (climate === 'cool' && seasons.some((s) => s.includes('winter') || s.includes('fall'))) score += 10;
        }
        return score;
      };

      const sortByFit = (list: WardrobeItem[]) =>
        [...list].sort((a, b) => rankItem(b) - rankItem(a));

      const activeTops = sortByFit(items.filter((i) => i.category === 'tops' && i.status === 'active'));
      const activeBottoms = sortByFit(items.filter((i) => i.category === 'bottoms' && i.status === 'active'));
      const activeShoes = sortByFit(items.filter((i) => i.category === 'shoes' && i.status === 'active'));
      const activeOuterwear = sortByFit(items.filter((i) => i.category === 'outerwear' && i.status === 'active'));
      const activeAccessories = sortByFit(items.filter((i) => i.category === 'accessories' && i.status === 'active'));

      if (activeTops.length === 0 || activeBottoms.length === 0) {
        setIsGenerating(false);
        showToast('Add at least one top and one bottom to build a travel capsule.', 'info');
        return;
      }

      const extraForChecked = luggageType === 'checked' ? 1 : 0;
      const topCount = (tripDays <= 3 ? 3 : tripDays <= 5 ? 4 : 5) + extraForChecked;
      const bottomCount = (tripDays <= 3 ? 2 : 3) + (luggageType === 'checked' && tripDays >= 5 ? 1 : 0);
      const shoeCount = (tripDays <= 3 ? 1 : 2) + (luggageType === 'checked' ? 1 : 0);
      const outerCount = climate === 'warm' ? 0 : climate === 'cool' ? Math.min(2, 1 + extraForChecked) : 1;
      const accCount = 2;

      const chosenTops = activeTops.slice(0, topCount);
      const chosenBottoms = activeBottoms.slice(0, bottomCount);
      const chosenShoes = activeShoes.slice(0, shoeCount);
      const chosenOuter = activeOuterwear.slice(0, outerCount);
      const chosenAcc = activeAccessories.slice(0, accCount);

      const allCapsule = [
        ...chosenTops,
        ...chosenBottoms,
        ...chosenShoes,
        ...chosenOuter,
        ...chosenAcc,
      ];

      setCapsuleItems(allCapsule);

      const resolvedStyle =
        vibe === 'smart-casual'
          ? 'Smart Casual'
          : vibe === 'casual'
          ? 'Casual'
          : vibe === 'formal'
          ? 'Formal'
          : 'Minimal';

      const itineraryTitles = [
        { title: 'Travel & Arrival Day', occasion: 'Travel' },
        { title: 'Exploration & City Walk', occasion: 'Casual' },
        { title: 'Dinner & Evening Out', occasion: 'Dinner' },
        { title: 'Gallery Visit & Meetings', occasion: 'Office' },
        { title: 'Leisure Day & Café Hopping', occasion: 'Casual' },
        { title: 'Weekend Social Dinner', occasion: 'Party' },
        { title: 'Departure & Journey Back', occasion: 'Travel' },
      ];

      const days: DailyScheduleItem[] = [];
      for (let day = 1; day <= tripDays; day++) {
        const top = chosenTops[(day - 1) % chosenTops.length];
        const bottom = chosenBottoms[(day - 1) % chosenBottoms.length];
        const shoe = chosenShoes.length > 0 ? chosenShoes[(day - 1) % chosenShoes.length] : null;
        const outer =
          chosenOuter.length > 0 && (climate === 'cool' || day % 2 === 1)
            ? chosenOuter[(day - 1) % chosenOuter.length]
            : null;
        const acc = chosenAcc.length > 0 ? chosenAcc[(day - 1) % chosenAcc.length] : null;

        const dayItems = [top, bottom, shoe, outer, acc].filter(Boolean) as WardrobeItem[];
        const itin = itineraryTitles[day - 1] || { title: `Day ${day} Itinerary`, occasion: 'Casual' };

        const scoreInfo = scoreOutfit(dayItems, {
          occasion: itin.occasion,
          style: resolvedStyle,
          weather: climate === 'warm' ? 'Warm & Sunny' : climate === 'cool' ? 'Cool / Breezy' : 'Mild',
          formality: vibe === 'formal' ? 8 : vibe === 'casual' ? 4 : 6,
        });

        days.push({
          dayNumber: day,
          title: itin.title,
          occasion: itin.occasion,
          items: dayItems,
          score: scoreInfo.totalScore,
          colorHarmony: scoreInfo.colorHarmony,
          explanation: explainOutfit(dayItems, itin.occasion, resolvedStyle),
        });
      }

      setDailySchedule(days);
      setPackedItemIds(new Set());
      setSavedDayNumbers(new Set());
      setHasGenerated(true);
      setIsGenerating(false);
    }, 600);
  };

  const togglePacked = (id: string) => {
    setPackedItemIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const checkAllItems = () => {
    if (packedItemIds.size === capsuleItems.length) {
      setPackedItemIds(new Set());
    } else {
      setPackedItemIds(new Set(capsuleItems.map((i) => i.id)));
    }
  };

  // Luggage efficiency metric (declared before handleCopyPackingList for React Compiler)
  const luggageEfficiency = useMemo(() => {
    if (capsuleItems.length === 0) return 0;
    const topsCount = capsuleItems.filter((i) => i.category === 'tops').length;
    const bottomsCount = capsuleItems.filter((i) => i.category === 'bottoms').length;
    const shoesCount = Math.max(1, capsuleItems.filter((i) => i.category === 'shoes').length);
    const possibleOutfits = topsCount * bottomsCount * shoesCount;
    return Math.min(98, Math.round(75 + possibleOutfits * 1.5));
  }, [capsuleItems]);

  const handleCopyPackingList = async () => {
    const listText = `VASTYLE CAPSULE PACKING LIST: ${tripName} (${destination})\n` +
      `Duration: ${tripDays} Days | Climate: ${climate} | Format: ${luggageType}\n\n` +
      capsuleItems
        .map(
          (item) =>
            `[${packedItemIds.has(item.id) ? 'X' : ' '}] ${item.name} (${item.category.toUpperCase()} - ${item.color})`
        )
        .join('\n') +
      `\n\nTotal Items: ${capsuleItems.length} pieces | Luggage Efficiency: ${luggageEfficiency}%`;

    try {
      await navigator.clipboard.writeText(listText);
      setCopiedSuccess(true);
      showToast('Packing list copied to clipboard!', 'success');
      setTimeout(() => setCopiedSuccess(false), 2000);
    } catch {
      showToast('Could not copy automatically. Please select and copy manually.', 'error');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in pb-12">
        {/* Header Section */}
        <div className="pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="editorial">Travel & Capsule Generator</Badge>
            <span className="text-xs text-stone-400">Minimal Luggage • Maximum Versatility</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
            Capsule Wardrobe & Packing Studio
          </h1>
          <p className="text-sm text-stone-500 mt-1 max-w-2xl">
            Pack light without repeating outfits. VASTYLE selects the minimal subset of your own clothes
            that harmonizes across every day of your itinerary.
          </p>
        </div>

        {/* TRIP CONFIGURATION CARD */}
        <div className="bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-900 border-b border-stone-100 pb-3">
            <Plane className="w-4 h-4 text-neutral-950" />
            <span>Plan Your Journey</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">Trip Name</label>
              <Input
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
                placeholder="e.g. Weekend in Milan"
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">Destination</label>
              <Input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Paris / Tokyo"
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">Duration</label>
              <div className="grid grid-cols-3 gap-1 bg-stone-100 p-1 rounded-xl">
                {[3, 5, 7].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setTripDays(days)}
                    className={`py-1 rounded-lg text-xs font-semibold transition-colors ${
                      tripDays === days
                        ? 'bg-white text-neutral-950 shadow-xs'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1">Luggage Format</label>
              <div className="grid grid-cols-2 gap-1 bg-stone-100 p-1 rounded-xl">
                {(['carry-on', 'checked'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setLuggageType(type)}
                    className={`py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                      luggageType === type
                        ? 'bg-white text-neutral-950 shadow-xs'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                Climate & Weather
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'mild', label: 'Mild (18-24°C)' },
                  { key: 'warm', label: 'Warm & Sunny' },
                  { key: 'cool', label: 'Cool & Breezy' },
                ].map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setClimate(c.key as 'mild' | 'warm' | 'cool')}
                    className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold border transition-all ${
                      climate === c.key
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700 block mb-1.5">
                Primary Aesthetic
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'smart-casual', label: 'Smart Casual' },
                  { key: 'casual', label: 'Casual Relaxed' },
                  { key: 'minimal', label: 'Minimalist' },
                  { key: 'formal', label: 'Formal' },
                ].map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => setVibe(v.key as 'smart-casual' | 'casual' | 'minimal' | 'formal')}
                    className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-semibold border transition-all ${
                      vibe === v.key
                        ? 'border-neutral-950 bg-neutral-950 text-white'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              size="lg"
              variant="primary"
              onClick={handleGenerateCapsule}
              isLoading={isGenerating}
              className="w-full sm:w-auto gap-2 shadow-md bg-neutral-950 hover:bg-neutral-800 text-white h-11"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Generate Travel Capsule ({tripDays} Days)</span>
            </Button>
          </div>
        </div>

        {/* RESULTS SECTION */}
        {hasGenerated && (
          <div className="space-y-6 sm:space-y-8 animate-in slide-in-from-bottom-4">
            {/* Capsule Overview Metric Banner */}
            <div className="bg-neutral-950 text-white rounded-2xl p-4 sm:p-7 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider bg-white/10 px-2.5 py-0.5 rounded-full text-amber-300">
                    {tripDays}-Day {luggageType === 'carry-on' ? 'Carry-On Capsule' : 'Checked Wardrobe'}
                  </span>
                  <span className="text-xs text-stone-400">{destination}</span>
                </div>
                <h2 className="text-xl sm:text-3xl font-bold font-serif">
                  {capsuleItems.length} Garments = {dailySchedule.length} Complete Outfits
                </h2>
                <p className="text-xs text-stone-400 mt-1 max-w-lg">
                  Every top pairs with multiple bottoms. Clean silhouettes and harmonious palette allow
                  zero outfit repetition with 100% owned clothes.
                </p>
              </div>

              <div className="flex items-center justify-around w-full md:w-auto gap-4 sm:gap-6 bg-white/5 border border-white/10 p-3 sm:p-4 rounded-xl shrink-0">
                <div className="text-center">
                  <span className="text-2xl sm:text-3xl font-bold text-amber-400 font-serif">
                    {luggageEfficiency}%
                  </span>
                  <span className="text-[10px] uppercase font-semibold text-stone-400 block mt-0.5">
                    Luggage Efficiency
                  </span>
                </div>
                <div className="w-px h-10 bg-white/10" />
                <div className="text-center">
                  <span className="text-2xl sm:text-3xl font-bold text-white font-serif">
                    {capsuleItems.length}
                  </span>
                  <span className="text-[10px] uppercase font-semibold text-stone-400 block mt-0.5">
                    Total Pieces
                  </span>
                </div>
              </div>
            </div>

            {/* TWO COLUMNS: Capsule Items Checklist + Daily Schedule */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Packing Checklist */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <div>
                      <h3 className="font-bold text-neutral-950 font-serif text-lg flex items-center gap-2">
                        <Luggage className="w-4 h-4 text-stone-800" />
                        Packing Checklist
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {packedItemIds.size} of {capsuleItems.length} packed into luggage
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCopyPackingList}
                        className="h-8 text-xs gap-1 border-stone-200"
                        title="Copy text list"
                      >
                        {copiedSuccess ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-stone-600" />
                            <span>Copy</span>
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={checkAllItems}
                        className="h-8 text-xs text-stone-600"
                      >
                        {packedItemIds.size === capsuleItems.length ? 'Clear' : 'All'}
                      </Button>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-neutral-950 h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${capsuleItems.length ? (packedItemIds.size / capsuleItems.length) * 100 : 0}%`,
                      }}
                    />
                  </div>

                  {/* Garments by Category */}
                  <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                    {capsuleItems.map((item) => {
                      const isPacked = packedItemIds.has(item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => togglePacked(item.id)}
                          className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isPacked
                              ? 'bg-stone-50/80 border-stone-200 text-stone-400'
                              : 'bg-white border-stone-200/90 text-neutral-900 hover:border-neutral-900'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                togglePacked(item.id);
                              }}
                              className="text-stone-400 hover:text-neutral-950 shrink-0"
                            >
                              {isPacked ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Square className="w-4 h-4 text-stone-300" />
                              )}
                            </button>

                            <div className="w-9 h-11 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                              <WardrobeImage
                                src={getWardrobeImage(item)}
                                alt={item.name}
                                category={item.category}
                                color={item.color}
                                name={item.name}
                                className={`w-full h-full object-cover ${isPacked ? 'opacity-60' : ''}`}
                              />
                            </div>

                            <div className="min-w-0">
                              <h5
                                className={`text-xs font-semibold truncate ${
                                  isPacked ? 'line-through text-stone-400' : 'text-neutral-900'
                                }`}
                              >
                                {item.name}
                              </h5>
                              <p className="text-[10px] text-stone-500 uppercase tracking-wider">
                                {item.category} • {item.color}
                              </p>
                            </div>
                          </div>

                          <span className="text-[10px] font-semibold text-stone-400 bg-stone-100 px-2 py-0.5 rounded-md shrink-0">
                            {item.fit}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Day-by-Day Outfit Itinerary */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-stone-200 gap-3">
                  <div>
                    <h3 className="font-bold text-neutral-950 font-serif text-lg flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-stone-800" />
                      Daily Outfit Itinerary
                    </h3>
                    <p className="text-xs text-stone-500">
                      Curated daily looks using only the {capsuleItems.length} packed items
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold bg-stone-100 text-stone-700 px-3 py-1 rounded-full border border-stone-200">
                      {dailySchedule.length} Days Planned
                    </span>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={handleSaveAllItinerary}
                      isLoading={isSavingAll}
                      disabled={savedDayNumbers.size === dailySchedule.length}
                      className="text-xs gap-1.5 bg-neutral-950 hover:bg-neutral-800 text-white"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>
                        {savedDayNumbers.size === dailySchedule.length
                          ? 'All Saved to Outfits'
                          : 'Save All to Outfits'}
                      </span>
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  {dailySchedule.map((day) => (
                    <div
                      key={day.dayNumber}
                      className="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-2xs space-y-3.5 hover:border-neutral-900 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-neutral-950 text-white font-bold text-xs flex items-center justify-center">
                            {day.dayNumber}
                          </span>
                          <div>
                            <h4 className="text-sm font-bold text-neutral-950 font-serif">
                              Day {day.dayNumber}: {day.title}
                            </h4>
                            <span className="text-[11px] text-stone-400">
                              Occasion: {day.occasion}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          <span className="bg-amber-50 text-amber-900 border border-amber-200 font-semibold px-2 py-0.5 rounded-md text-[11px] flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            {day.score}% Match
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleSaveDayOutfit(day)}
                            disabled={savedDayNumbers.has(day.dayNumber)}
                            className="h-7 text-xs px-2.5 text-stone-600 hover:text-neutral-950 hover:bg-stone-100"
                          >
                            {savedDayNumbers.has(day.dayNumber) ? (
                              <span className="text-emerald-600 font-medium flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" />
                                Saved
                              </span>
                            ) : (
                              <span>Save Outfit</span>
                            )}
                          </Button>
                        </div>
                      </div>

                      {/* Items Row */}
                      <div
                        className={`grid gap-2.5 pt-1 ${
                          day.items.length >= 5
                            ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                            : day.items.length === 3
                            ? 'grid-cols-3'
                            : 'grid-cols-2 sm:grid-cols-4'
                        }`}
                      >
                        {day.items.map((item) => (
                          <div
                            key={item.id}
                            className="p-2 rounded-xl bg-stone-50 border border-stone-200/70 flex flex-col items-center text-center"
                          >
                            <div className="w-full aspect-[4/5] rounded-lg overflow-hidden bg-stone-100 mb-1.5">
                              <WardrobeImage
                                src={getWardrobeImage(item)}
                                alt={item.name}
                                category={item.category}
                                color={item.color}
                                name={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="text-[9px] uppercase tracking-wider font-bold text-stone-400">
                              {item.category}
                            </span>
                            <span className="text-[11px] font-semibold text-neutral-900 line-clamp-1">
                              {item.name}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Day Rationale */}
                      <p className="text-xs text-stone-600 bg-stone-50 p-2.5 rounded-xl border border-stone-100 leading-relaxed">
                        {day.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
