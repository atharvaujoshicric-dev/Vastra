'use client';

import React, { useState } from 'react';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { getWardrobeImage } from '@/lib/wardrobe/imageHelper';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { Sparkles, CheckCircle2, Trash2, Plus, Calendar } from 'lucide-react';
import Link from 'next/link';

const WEEKDAYS = [
  { key: 'Mon', label: 'Monday', vibe: 'Office Sharp' },
  { key: 'Tue', label: 'Tuesday', vibe: 'Smart Rotation' },
  { key: 'Wed', label: 'Wednesday', vibe: 'Midweek Ease' },
  { key: 'Thu', label: 'Thursday', vibe: 'Refined Layer' },
  { key: 'Fri', label: 'Friday', vibe: 'Office → Dinner' },
  { key: 'Sat', label: 'Saturday', vibe: 'Weekend Studio' },
  { key: 'Sun', label: 'Sunday', vibe: 'Relaxed Minimal' },
];

export function WeeklyPlanner() {
  const { outfits, weeklyPlan, assignOutfitToDay, autoFillWeeklyPlan, clearWeeklyPlan, markOutfitWorn } =
    useWardrobe();
  const { showToast } = useToast();
  const [pickingDay, setPickingDay] = useState<string | null>(null);

  const todayKey = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  const plannedCount = WEEKDAYS.filter((d) => weeklyPlan[d.key] && outfits.some((o) => o.id === weeklyPlan[d.key])).length;

  const handleWearDay = async (dayKey: string, outfitId: string, name: string, occasion?: string) => {
    await markOutfitWorn(outfitId, occasion, `Planned for ${dayKey}`);
    showToast(`Logged "${name}" for ${dayKey}!`, 'success');
  };

  return (
    <div className="space-y-5 animate-in fade-in">
      {/* Editorial Studio Toolbar */}
      <div className="bg-[#141413] text-white rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-stone-800 shadow-lg">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#d6b87c] font-semibold flex items-center gap-1.5 mb-1">
            <Calendar className="w-3.5 h-3.5" />
            WEEKLY LOOKBOOK SCHEDULE
          </span>
          <h3 className="text-xl sm:text-2xl font-bold font-serif">
            Plan your 7-day rotation
          </h3>
          <p className="text-xs text-stone-400 mt-0.5">
            {plannedCount} of 7 days styled from your saved outfits · Zero morning decision fatigue
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {plannedCount > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={clearWeeklyPlan}
              className="bg-white/5 border-white/20 text-stone-200 hover:bg-white/15 hover:text-white h-9 text-xs gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </Button>
          )}
          <Button
            size="sm"
            variant="primary"
            onClick={autoFillWeeklyPlan}
            className="bg-[#d6b87c] text-[#141413] hover:bg-[#e3c88f] border-[#d6b87c] font-bold h-9 text-xs gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Auto-Fill Week</span>
          </Button>
        </div>
      </div>

      {outfits.length === 0 ? (
        <div className="bg-[#fffdf9] rounded-3xl border border-dashed border-[#d4cbba] p-12 text-center space-y-3">
          <p className="text-sm font-bold font-serif text-neutral-900">No saved outfits to schedule yet</p>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Generate or compose looks in the AI Stylist first, then assign them across your week.
          </p>
          <Link href="/stylist" className="inline-block pt-1">
            <Button size="sm" variant="primary">Open AI Stylist</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {WEEKDAYS.map((day) => {
            const assignedId = weeklyPlan[day.key];
            const outfit = assignedId ? outfits.find((o) => o.id === assignedId) : null;
            const isToday = day.key === todayKey;

            return (
              <div
                key={day.key}
                className={`rounded-2xl border p-3.5 flex flex-col justify-between transition-all min-h-[250px] ${
                  isToday
                    ? 'bg-[#fffdf9] border-[#a67c37] ring-1 ring-[#a67c37]/40 shadow-md'
                    : 'bg-[#fffdf9] border-[#dfd8cc] hover:border-neutral-900 shadow-[0_2px_10px_rgba(20,20,19,0.03)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#eee9e0]">
                    <div>
                      <span className="text-xs font-bold font-serif text-neutral-950 block leading-none">
                        {day.key}
                      </span>
                      <span className="text-[10px] text-stone-400">{day.vibe}</span>
                    </div>
                    {isToday && (
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#f5ecda] text-[#7c5a20]">
                        Today
                      </span>
                    )}
                  </div>

                  {outfit ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-2 gap-1.5">
                        {outfit.items?.filter(Boolean).slice(0, 4).map((item) => (
                          <div
                            key={item.id}
                            className="aspect-[4/5] rounded-lg overflow-hidden bg-stone-100 border border-[#e5dfd3]"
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
                      </div>
                      <div>
                        <p className="text-xs font-bold font-serif text-neutral-950 line-clamp-2 leading-snug">
                          {outfit.name}
                        </p>
                        <p className="text-[10px] text-[#a67c37] font-mono mt-0.5">
                          {outfit.style_match_score}% MATCH
                        </p>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPickingDay(day.key)}
                      className="w-full h-36 rounded-xl border border-dashed border-[#d4cbba] hover:border-[#a67c37] hover:bg-[#f5ecda]/30 transition-colors flex flex-col items-center justify-center gap-1.5 text-stone-400 hover:text-[#7c5a20] cursor-pointer"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-[11px] font-medium">Assign Look</span>
                    </button>
                  )}
                </div>

                {outfit && (
                  <div className="pt-2.5 mt-2.5 border-t border-[#eee9e0] flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleWearDay(day.key, outfit.id, outfit.name, outfit.occasion)}
                      className="flex-1 h-7 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-white text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      title="Mark worn today"
                    >
                      <CheckCircle2 className="w-3 h-3 text-[#d6b87c]" />
                      Worn
                    </button>
                    <button
                      type="button"
                      onClick={() => setPickingDay(day.key)}
                      className="h-7 px-2 rounded-lg border border-[#dfd8cc] hover:border-neutral-900 text-[10px] font-semibold text-stone-600 cursor-pointer"
                    >
                      Swap
                    </button>
                    <button
                      type="button"
                      onClick={() => assignOutfitToDay(day.key, null)}
                      className="h-7 px-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      aria-label={`Remove outfit from ${day.label}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Day Picker Drawer / Panel */}
      {pickingDay && (
        <div className="bg-[#fffdf9] rounded-3xl border border-[#a67c37] p-5 shadow-lg space-y-3 animate-in slide-in-from-top-2">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#a67c37] font-semibold">
                Choose Saved Outfit
              </span>
              <h4 className="text-base font-bold font-serif text-neutral-950">
                Assign look for {WEEKDAYS.find((d) => d.key === pickingDay)?.label}
              </h4>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setPickingDay(null)} className="text-xs">
              Close
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
            {outfits.map((outfit) => {
              const isCurrent = weeklyPlan[pickingDay] === outfit.id;
              return (
                <button
                  key={outfit.id}
                  type="button"
                  onClick={() => {
                    assignOutfitToDay(pickingDay, outfit.id);
                    showToast(`Scheduled "${outfit.name}" for ${pickingDay}.`, 'success');
                    setPickingDay(null);
                  }}
                  className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-neutral-950 bg-[#f5ecda]/40 ring-1 ring-neutral-950'
                      : 'border-[#dfd8cc] bg-white hover:border-[#a67c37]'
                  }`}
                >
                  <div className="flex -space-x-2 shrink-0">
                    {outfit.items?.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="w-10 h-12 rounded-lg overflow-hidden border border-white shadow-xs bg-stone-100"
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
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold font-serif text-neutral-950 truncate">{outfit.name}</p>
                    <p className="text-[10px] text-stone-500">{outfit.occasion} · {outfit.style_match_score}%</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
