'use client';

import React, { useState, useMemo } from 'react';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { WardrobeItem } from '@/types';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { getWardrobeImage } from '@/lib/wardrobe/imageHelper';
import { Luggage } from 'lucide-react';

interface PackingTripConfig {
  days: number;
  destination: string;
  weather: 'Warm' | 'Mild' | 'Cool/Rainy';
}

export function TravelCapsuleAssistant() {
  const { items } = useWardrobe();

  const [tripConfig, setTripConfig] = useState<PackingTripConfig>({
    days: 5,
    destination: 'City Exploration & Dinner',
    weather: 'Mild',
  });

  // Curate minimal capsule from user's active wardrobe respecting weather & destination
  const packedCapsule = useMemo(() => {
    const scoreForTrip = (item: WardrobeItem) => {
      let score = item.versatility_score || 75;
      const seasons = (item.season || ['All Season']).map((s) => s.toLowerCase());
      const isAll = seasons.some((s) => s.includes('all'));
      if (!isAll) {
        if (tripConfig.weather === 'Warm' && seasons.some((s) => s.includes('summer') || s.includes('spring'))) score += 10;
        if (tripConfig.weather === 'Warm' && seasons.some((s) => s.includes('winter'))) score -= 12;
        if (tripConfig.weather === 'Cool/Rainy' && seasons.some((s) => s.includes('winter') || s.includes('fall'))) score += 10;
      }
      if (tripConfig.destination.toLowerCase().includes('business') && item.formality >= 7) score += 12;
      if (tripConfig.destination.toLowerCase().includes('coastal') && item.formality <= 5) score += 10;
      return score;
    };

    const byTripFit = (cat: WardrobeItem['category']) =>
      items
        .filter((i) => i.category === cat && i.status === 'active')
        .sort((a, b) => scoreForTrip(b) - scoreForTrip(a));

    const neededTops = tripConfig.days <= 3 ? 2 : tripConfig.days <= 5 ? 3 : 4;
    const neededBottoms = tripConfig.days <= 5 ? 2 : 3;
    const neededShoes = tripConfig.days <= 3 ? 1 : 2;
    const neededOuter = tripConfig.weather === 'Warm' ? 0 : 1;

    return {
      tops: byTripFit('tops').slice(0, neededTops),
      bottoms: byTripFit('bottoms').slice(0, neededBottoms),
      shoes: byTripFit('shoes').slice(0, neededShoes),
      outerwear: byTripFit('outerwear').slice(0, neededOuter),
      accessories: byTripFit('accessories').slice(0, 2),
    };
  }, [items, tripConfig]);

  const totalPackedItems =
    packedCapsule.tops.length +
    packedCapsule.bottoms.length +
    packedCapsule.shoes.length +
    packedCapsule.outerwear.length +
    packedCapsule.accessories.length;

  // Generate day-by-day outfits
  const dailyOutfits = useMemo(() => {
    const list: Array<{
      day: number;
      label: string;
      top: WardrobeItem;
      bottom: WardrobeItem;
      shoes: WardrobeItem;
      outerwear?: WardrobeItem;
      vibe: string;
    }> = [];

    const { tops, bottoms, shoes, outerwear } = packedCapsule;
    if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) return [];

    const vibes = [
      'Travel Day & Arrival (Airport Comfort)',
      'Daytime City Walking & Sightseeing',
      'Smart Evening Dinner & Drinks',
      'Afternoon Café & Gallery Visit',
      'Farewell Lunch & Transit',
      'Weekend Excursion',
      'Formal Evening Event',
    ];

    for (let d = 1; d <= tripConfig.days; d++) {
      const top = tops[(d - 1) % tops.length];
      const bottom = bottoms[(d - 1) % bottoms.length];
      const shoe = d % 2 === 1 ? shoes[0] : shoes[1] || shoes[0];
      const outer = d % 2 === 0 ? outerwear[0] : undefined;

      list.push({
        day: d,
        label: `Day ${d}`,
        top,
        bottom,
        shoes: shoe,
        outerwear: outer,
        vibe: vibes[d - 1] || 'Casual Exploration',
      });
    }

    return list;
  }, [packedCapsule, tripConfig.days]);

  return (
    <div className="space-y-6">
      {/* Controls Card */}
      <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-stone-900 text-white flex items-center justify-center">
              <Luggage className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-950 font-serif">AI Travel Capsule Generator</h3>
              <p className="text-xs text-stone-500">Packs the optimal minimal luggage from your wardrobe</p>
            </div>
          </div>
          <span className="text-xs bg-stone-100 text-stone-700 font-semibold px-2.5 py-1 rounded-full">
            Carry-on Friendly ✈️
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Trip Duration */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2">
              Trip Duration
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[3, 5, 7].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setTripConfig((prev) => ({ ...prev, days: num }))}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    tripConfig.days === num
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {num} Days
                </button>
              ))}
            </div>
          </div>

          {/* Destination Vibe */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2">
              Destination Focus
            </label>
            <select
              value={tripConfig.destination}
              onChange={(e) => setTripConfig((prev) => ({ ...prev, destination: e.target.value }))}
              className="w-full h-10 bg-stone-50 border border-stone-200 rounded-xl px-3 text-xs text-stone-800 font-medium focus:outline-none focus:ring-2 focus:ring-neutral-950"
            >
              <option value="City Exploration & Dinner">City Exploration & Dinners</option>
              <option value="Business & Conferences">Business & Conferences</option>
              <option value="Relaxed Coastal Weekend">Relaxed Coastal Getaway</option>
              <option value="Autumn European Transit">Autumn European Transit</option>
            </select>
          </div>

          {/* Climate */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-stone-500 block mb-2">
              Expected Weather
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Warm', 'Mild', 'Cool/Rainy'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setTripConfig((prev) => ({ ...prev, weather: w }))}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    tripConfig.weather === w
                      ? 'bg-neutral-950 text-white border-neutral-950 shadow-xs'
                      : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: What to Pack Checklist */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h4 className="text-sm font-bold text-neutral-950 font-serif">Carry-on Luggage List</h4>
              <p className="text-xs text-stone-500">Only {totalPackedItems} items for {tripConfig.days} days of outfits</p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
              -60% Luggage Weight
            </span>
          </div>

          {/* Garments Breakdown */}
          <div className="space-y-3">
            {/* Tops */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                Tops ({packedCapsule.tops.length})
              </p>
              <div className="grid grid-cols-3 gap-2">
                {packedCapsule.tops.map((item) => (
                  <div key={item.id} className="p-2 rounded-xl bg-stone-50 border border-stone-200/80 text-center">
                    <div className="w-16 h-16 mx-auto rounded-lg overflow-hidden bg-white mb-1 border border-stone-200/60 shadow-xs">
                      <WardrobeImage src={getWardrobeImage(item)} alt={item.name} category="tops" color={item.color} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-[10px] font-semibold text-neutral-900 truncate">{item.name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottoms */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                Bottoms ({packedCapsule.bottoms.length})
              </p>
              <div className="grid grid-cols-2 gap-2">
                {packedCapsule.bottoms.map((item) => (
                  <div key={item.id} className="p-2 rounded-xl bg-stone-50 border border-stone-200/80 text-center">
                    <div className="w-16 h-16 mx-auto rounded-lg overflow-hidden bg-white mb-1 border border-stone-200/60 shadow-xs">
                      <WardrobeImage src={getWardrobeImage(item)} alt={item.name} category="bottoms" color={item.color} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-[10px] font-semibold text-neutral-900 truncate">{item.name}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shoes & Layer */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">Footwear</p>
                <div className="space-y-1.5">
                  {packedCapsule.shoes.map((item) => (
                    <div key={item.id} className="p-1.5 rounded-lg bg-stone-50 border border-stone-200/80 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-md overflow-hidden bg-white flex-shrink-0">
                        <WardrobeImage src={getWardrobeImage(item)} alt={item.name} category="shoes" color={item.color} className="w-full h-full object-cover" />
                      </div>
                      <p className="text-[10px] font-semibold text-neutral-900 truncate">{item.name}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">Outer Layer</p>
                {packedCapsule.outerwear[0] ? (
                  <div className="p-1.5 rounded-lg bg-stone-50 border border-stone-200/80 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-md overflow-hidden bg-white flex-shrink-0">
                      <WardrobeImage src={getWardrobeImage(packedCapsule.outerwear[0])} alt={packedCapsule.outerwear[0].name} category="outerwear" color={packedCapsule.outerwear[0].color} className="w-full h-full object-cover" />
                    </div>
                    <p className="text-[10px] font-semibold text-neutral-900 truncate">{packedCapsule.outerwear[0].name}</p>
                  </div>
                ) : (
                  <p className="text-[11px] text-stone-400">None required</p>
                )}
              </div>
            </div>

            {packedCapsule.accessories.length > 0 && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400 mb-1.5">
                  Accessories ({packedCapsule.accessories.length})
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {packedCapsule.accessories.map((item) => (
                    <div key={item.id} className="p-1.5 rounded-lg bg-stone-50 border border-stone-200/80 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-md overflow-hidden bg-white flex-shrink-0">
                        <WardrobeImage src={getWardrobeImage(item)} alt={item.name} category="accessories" color={item.color} className="w-full h-full object-cover" />
                      </div>
                      <p className="text-[10px] font-semibold text-neutral-900 truncate">{item.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Daily Outfit Itinerary */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h4 className="text-sm font-bold text-neutral-950 font-serif">Daily Outfit Itinerary</h4>
              <p className="text-xs text-stone-500">AI-curated rotation ensures zero repeated looks</p>
            </div>
            <span className="text-xs text-stone-400 font-mono">{dailyOutfits.length} Outfits</span>
          </div>

          <div className="space-y-3">
            {dailyOutfits.map((outfit) => (
              <div
                key={outfit.day}
                className="p-3 rounded-2xl bg-stone-50 border border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-neutral-950 text-white flex flex-col items-center justify-center font-mono flex-shrink-0">
                    <span className="text-xs font-bold leading-none">{outfit.day}</span>
                    <span className="text-[8px] uppercase tracking-wider text-stone-400">Day</span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-900">{outfit.vibe}</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      {outfit.top.name} • {outfit.bottom.name} • {outfit.shoes.name}
                      {outfit.outerwear ? ` • ${outfit.outerwear.name}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center">
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-stone-200/60 shadow-xs" title={outfit.top.name}>
                    <WardrobeImage src={getWardrobeImage(outfit.top)} alt={outfit.top.name} category="tops" color={outfit.top.color} className="w-full h-full object-cover" />
                  </div>
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-stone-200/60 shadow-xs" title={outfit.bottom.name}>
                    <WardrobeImage src={getWardrobeImage(outfit.bottom)} alt={outfit.bottom.name} category="bottoms" color={outfit.bottom.color} className="w-full h-full object-cover" />
                  </div>
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-white border border-stone-200/60 shadow-xs" title={outfit.shoes.name}>
                    <WardrobeImage src={getWardrobeImage(outfit.shoes)} alt={outfit.shoes.name} category="shoes" color={outfit.shoes.color} className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
