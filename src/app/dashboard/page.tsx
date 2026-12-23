'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { useAuth } from '@/lib/auth/authContext';
import { getWardrobeImage } from '@/lib/wardrobe/imageHelper';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  Plus,
  Compass,
  ShieldCheck,
  Luggage,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  Lightbulb,
  ChevronRight,
} from 'lucide-react';
import { WardrobeItemDetailModal } from '@/components/wardrobe/WardrobeItemDetailModal';
import { ColorPaletteWheel } from '@/components/stylist/ColorPaletteWheel';
import { useToast } from '@/components/ui/toast';
import { getTimeGreeting } from '@/lib/utils';
import { WardrobeItem } from '@/types';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    items,
    outfits,
    styleProfile,
    markOutfitWorn,
    openAddModal,
  } = useWardrobe();

  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null);
  const [isWornTodaySuccess, setIsWornTodaySuccess] = useState(false);
  const [todayOutfitIndex, setTodayOutfitIndex] = useState(0);
  const [wornRecentId, setWornRecentId] = useState<string | null>(null);

  // Active outfit for today (clamped in case outfits are deleted)
  const safeIndex = outfits.length > 0 ? todayOutfitIndex % outfits.length : 0;
  const currentTodayOutfit = outfits[safeIndex] || null;

  const handleWearToday = async () => {
    if (currentTodayOutfit) {
      await markOutfitWorn(currentTodayOutfit.id, currentTodayOutfit.occasion);
      setIsWornTodaySuccess(true);
      showToast(`Logged "${currentTodayOutfit.name}" for today!`, 'success');
      setTimeout(() => setIsWornTodaySuccess(false), 3000);
    }
  };

  const handleWearAgain = async (outfitId: string, name: string, occasion?: string) => {
    await markOutfitWorn(outfitId, occasion);
    setWornRecentId(outfitId);
    showToast(`Logged "${name}" in your wear history.`, 'success');
    setTimeout(() => setWornRecentId(null), 2000);
  };

  const handleCycleOutfit = () => {
    if (outfits.length > 1) {
      setTodayOutfitIndex((prev) => (prev + 1) % outfits.length);
    }
  };

  // Wardrobe category counts
  const totalItemsSafe = Math.max(1, items.length);
  const categoryCounts = {
    tops: items.filter((i) => i.category === 'tops').length,
    bottoms: items.filter((i) => i.category === 'bottoms').length,
    shoes: items.filter((i) => i.category === 'shoes').length,
    outerwear: items.filter((i) => i.category === 'outerwear').length,
    accessories: items.filter((i) => i.category === 'accessories').length,
  };

  const userName = (user?.user_metadata?.full_name || 'there').split(' ')[0];
  const greeting = getTimeGreeting();

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in duration-300">
        {/* Editorial Greeting Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-stone-200/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="editorial">Personal AI Wardrobe</Badge>
              <span className="text-xs text-stone-400">
                {new Intl.DateTimeFormat('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                }).format(new Date())}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
              {greeting}, {userName}
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Let&apos;s find something great to wear today.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link href="/stylist">
              <Button size="md" variant="primary" className="gap-2">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Ask AI Stylist</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* HERO SECTION: TODAY'S OUTFIT */}
        {currentTodayOutfit ? (
          <section className="bg-gradient-to-br from-stone-900 via-neutral-900 to-stone-950 rounded-2xl sm:rounded-3xl text-white p-4 sm:p-8 shadow-xl relative overflow-hidden">
            {/* Ambient aesthetic glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#d6b87c] font-semibold font-mono">
                      LOOK {String(safeIndex + 1).padStart(2, '0')} / {String(outfits.length).padStart(2, '0')}
                    </span>
                    <span className="text-stone-500">•</span>
                    <span className="text-xs text-stone-300">
                      {currentTodayOutfit.occasion || 'Office → Dinner'}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-3xl font-bold tracking-tight font-serif text-white">
                    {currentTodayOutfit.name}
                  </h2>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="bg-white/10 backdrop-blur-md border border-white/15 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl flex items-center gap-1.5 sm:gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <div>
                      <span className="text-[9px] sm:text-[10px] text-stone-300 uppercase block font-semibold leading-tight">
                        Style Match
                      </span>
                      <span className="text-sm sm:text-base font-bold text-white leading-none">
                        {currentTodayOutfit.style_match_score || 92}%
                      </span>
                    </div>
                  </div>

                  <div className="hidden md:flex bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1.5 rounded-2xl items-center gap-2">
                    <div>
                      <span className="text-[10px] text-stone-300 uppercase block font-semibold leading-tight">
                        Weather Suitability
                      </span>
                      <span className="text-sm font-semibold text-emerald-300 leading-none">
                        {currentTodayOutfit.weather_suitability || 'Excellent'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Garment Visual Collage */}
              <div
                className={`grid gap-2 sm:gap-4 my-4 sm:my-6 ${
                  (currentTodayOutfit.items?.length || 0) >= 5
                    ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                    : (currentTodayOutfit.items?.length || 0) === 3
                    ? 'grid-cols-3'
                    : 'grid-cols-2 sm:grid-cols-4'
                }`}
              >
                {currentTodayOutfit.items?.filter(Boolean).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-400/50 rounded-xl sm:rounded-2xl p-2 sm:p-3 backdrop-blur-md transition-all cursor-pointer flex flex-col items-center text-center"
                  >
                    <div className="w-full aspect-[4/5] rounded-lg sm:rounded-xl overflow-hidden bg-stone-800 mb-1.5 sm:mb-2 relative">
                      <WardrobeImage
                        src={getWardrobeImage(item)}
                        alt={item.name}
                        category={item.category}
                        color={item.color}
                        name={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-1 left-1 sm:bottom-1.5 sm:left-1.5 text-[8px] sm:text-[9px] font-bold uppercase tracking-wider bg-black/60 text-stone-200 px-1.5 py-0.5 rounded backdrop-blur-xs">
                        {item.category}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-white line-clamp-1">
                      {item.name}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-stone-400">{item.color}</span>
                  </div>
                ))}
              </div>

              {/* Rationale & Action Buttons */}
              <div className="pt-3.5 sm:pt-4 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
                <p className="text-xs text-stone-300 max-w-xl leading-relaxed italic">
                  &ldquo;{currentTodayOutfit.explanation}&rdquo;
                </p>

                <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3 w-full sm:w-auto shrink-0">
                  <Button
                    size="md"
                    variant="outline"
                    onClick={handleCycleOutfit}
                    className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white h-9 sm:h-10 text-xs sm:text-sm justify-center"
                  >
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                    <span>Change</span>
                  </Button>

                  <Button
                    size="md"
                    variant="primary"
                    onClick={handleWearToday}
                    className="bg-amber-400 text-neutral-950 hover:bg-amber-300 font-bold border-amber-400 shadow-lg h-9 sm:h-10 text-xs sm:text-sm justify-center"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                    <span>{isWornTodaySuccess ? 'Logged!' : 'Wear This'}</span>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="bg-gradient-to-br from-stone-900 via-neutral-900 to-stone-950 rounded-3xl text-white p-8 shadow-xl text-center space-y-3">
            <span className="text-xs uppercase tracking-widest text-amber-300 font-semibold font-mono block">
              NO SAVED OUTFITS YET
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif">
              Ready to build your first look?
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 max-w-md mx-auto">
              Let the AI Stylist assemble complete outfits using strictly what you own.
            </p>
            <div className="pt-2">
              <Link href="/stylist">
                <Button size="md" variant="primary" className="bg-amber-400 text-neutral-950 hover:bg-amber-300 font-bold border-amber-400 gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Open AI Stylist</span>
                </Button>
              </Link>
            </div>
          </section>
        )}

        {/* QUICK ACTIONS */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Quick Actions
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <button
              onClick={openAddModal}
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-stone-200/80 hover:border-neutral-900 hover:shadow-xs transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-stone-100 group-hover:bg-neutral-950 group-hover:text-white text-neutral-900 flex items-center justify-center shrink-0 transition-colors">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-semibold text-neutral-900 block">Add Clothes</span>
                <span className="text-[11px] text-stone-400">Scan & categorize</span>
              </div>
            </button>

            <Link
              href="/stylist"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-stone-200/80 hover:border-neutral-900 hover:shadow-xs transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 group-hover:bg-amber-400 group-hover:text-neutral-950 text-amber-700 flex items-center justify-center shrink-0 transition-colors">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-semibold text-neutral-900 block">AI Stylist</span>
                <span className="text-[11px] text-stone-400">Generate looks</span>
              </div>
            </Link>

            <Link
              href="/capsule"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-stone-200/80 hover:border-neutral-900 hover:shadow-xs transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-50 group-hover:bg-purple-600 group-hover:text-white text-purple-700 flex items-center justify-center shrink-0 transition-colors">
                <Luggage className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-semibold text-neutral-900 block">Travel Capsule</span>
                <span className="text-[11px] text-stone-400">Packing list studio</span>
              </div>
            </Link>

            <Link
              href="/audit"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-stone-200/80 hover:border-neutral-900 hover:shadow-xs transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 group-hover:bg-blue-600 group-hover:text-white text-blue-700 flex items-center justify-center shrink-0 transition-colors">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-semibold text-neutral-900 block">Audit Wardrobe</span>
                <span className="text-[11px] text-stone-400">Keep / review</span>
              </div>
            </Link>

            <Link
              href="/gaps"
              className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-stone-200/80 hover:border-neutral-900 hover:shadow-xs transition-all text-left group col-span-2 sm:col-span-1"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 group-hover:bg-emerald-600 group-hover:text-white text-emerald-700 flex items-center justify-center shrink-0 transition-colors">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <span className="text-sm font-semibold text-neutral-900 block">Wardrobe Gaps</span>
                <span className="text-[11px] text-stone-400">High-ROI essentials</span>
              </div>
            </Link>
          </div>
        </section>

        {/* WARDROBE OVERVIEW & STYLE SCORE (2-Column Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Wardrobe Overview (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-neutral-900">Wardrobe Overview</h3>
                <p className="text-xs text-stone-400">{items.length} items digitized</p>
              </div>
              <Link
                href="/wardrobe"
                className="text-xs font-semibold text-neutral-900 hover:underline flex items-center gap-1"
              >
                <span>View All Items</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
              {[
                { label: 'Tops', count: categoryCounts.tops, key: 'tops' },
                { label: 'Bottoms', count: categoryCounts.bottoms, key: 'bottoms' },
                { label: 'Shoes', count: categoryCounts.shoes, key: 'shoes' },
                { label: 'Outerwear', count: categoryCounts.outerwear, key: 'outerwear' },
                { label: 'Accessories', count: categoryCounts.accessories, key: 'accessories' },
              ].map((cat, idx) => (
                <Link
                  key={cat.label}
                  href={`/wardrobe?category=${cat.key}`}
                  className={`p-2.5 sm:p-3.5 rounded-xl bg-stone-50 hover:bg-stone-100/80 border border-stone-200/70 transition-colors flex flex-col justify-between ${
                    idx === 3 || idx === 4 ? 'col-span-1 sm:col-span-1' : ''
                  }`}
                >
                  <span className="text-[11px] sm:text-xs font-semibold text-stone-600 truncate">{cat.label}</span>
                  <span className="text-xl sm:text-2xl font-bold text-neutral-950 font-serif mt-1 sm:mt-2">
                    {cat.count}
                  </span>
                </Link>
              ))}
            </div>

            {/* Quick breakdown progress bar */}
            <div className="mt-4 pt-3 border-t border-stone-100">
              <div className="h-2 w-full rounded-full bg-stone-100 flex overflow-hidden">
                <div
                  style={{ width: `${(categoryCounts.tops / totalItemsSafe) * 100}%` }}
                  className="bg-stone-800 transition-all duration-500"
                  title="Tops"
                />
                <div
                  style={{ width: `${(categoryCounts.bottoms / totalItemsSafe) * 100}%` }}
                  className="bg-blue-600 transition-all duration-500"
                  title="Bottoms"
                />
                <div
                  style={{ width: `${(categoryCounts.shoes / totalItemsSafe) * 100}%` }}
                  className="bg-amber-500 transition-all duration-500"
                  title="Shoes"
                />
                <div
                  style={{ width: `${(categoryCounts.outerwear / totalItemsSafe) * 100}%` }}
                  className="bg-emerald-600 transition-all duration-500"
                  title="Outerwear"
                />
                <div
                  style={{ width: `${(categoryCounts.accessories / totalItemsSafe) * 100}%` }}
                  className="bg-purple-500 transition-all duration-500"
                  title="Accessories"
                />
              </div>
            </div>
          </div>

          {/* STYLE SCORE CARD (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-6 shadow-2xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-neutral-900">Style Score</h3>
                  <p className="text-xs text-stone-400">Wardrobe health & balance</p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-bold font-serif text-neutral-950">
                    {styleProfile?.style_score || 78}
                  </span>
                  <span className="text-xs text-stone-400 font-medium">/100</span>
                </div>
              </div>

              {/* Breakdown Bars */}
              <div className="space-y-3 text-xs">
                {[
                  { label: 'Wardrobe Versatility', score: styleProfile?.versatility_score || 82 },
                  { label: 'Color Coordination', score: styleProfile?.color_score || 74 },
                  { label: 'Fit Consistency', score: styleProfile?.fit_score || 71 },
                  { label: 'Outfit Variety', score: styleProfile?.variety_score || 86 },
                  { label: 'Wardrobe Efficiency', score: styleProfile?.efficiency_score || 79 },
                ].map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between font-medium">
                      <span className="text-stone-600">{item.label}</span>
                      <span className="text-neutral-900 font-semibold">{item.score}</span>
                    </div>
                    <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-neutral-900 rounded-full transition-all duration-500"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100">
              <Link
                href="/audit"
                className="text-xs font-semibold text-neutral-900 hover:underline flex items-center justify-between"
              >
                <span>Run full wardrobe audit</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* INTERACTIVE PALETTE DNA & QUICK LINKS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7">
            <ColorPaletteWheel
              items={items}
              title="Wardrobe Chromatic Balance"
              subtitle={`Visualizing every hue across your ${items.length} digitized garments`}
              mode="wardrobe"
            />
          </div>

          <div className="lg:col-span-5 bg-[#141413] text-white rounded-3xl border border-stone-800 p-6 flex flex-col justify-between shadow-lg relative overflow-hidden">
            <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#a67c37]/20 blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#d6b87c] font-semibold">
                INTERACTIVE STUDIO
              </span>
              <h3 className="text-2xl font-bold font-serif leading-tight">
                Remix looks on the flat-lay board & plan your week.
              </h3>
              <p className="text-xs text-stone-300 leading-relaxed">
                Drag garments straight from your wardrobe rack onto the styling moodboard, watch color geometry update live, and lock in Monday–Sunday looks.
              </p>
            </div>
            <div className="relative z-10 grid grid-cols-2 gap-2.5 pt-5">
              <Link href="/stylist?mode=canvas">
                <Button size="sm" variant="primary" className="w-full bg-[#d6b87c] text-[#141413] hover:bg-[#e3c88f] border-[#d6b87c] font-bold h-10 text-xs">
                  Flat-Lay Studio
                </Button>
              </Link>
              <Link href="/outfits">
                <Button size="sm" variant="outline" className="w-full bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white h-10 text-xs">
                  Weekly Planner
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* RECENT OUTFITS & HISTORY */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-neutral-900 font-serif">Recent Outfits</h3>
              <p className="text-xs text-stone-400">Previously worn and saved combinations</p>
            </div>
            <Link
              href="/outfits"
              className="text-xs font-semibold text-neutral-900 hover:underline flex items-center gap-1"
            >
              <span>View Outfit Calendar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {outfits.slice(0, 3).map((outfit) => (
              <div
                key={outfit.id}
                className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-2xs hover:border-neutral-900 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                      {outfit.occasion}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {outfit.style_match_score}% Match
                    </Badge>
                  </div>
                  <h4 className="text-sm font-bold text-neutral-900 font-serif line-clamp-1 mb-3">
                    {outfit.name}
                  </h4>

                  <div className="grid grid-cols-4 gap-1.5 mb-3">
                    {outfit.items?.filter(Boolean).slice(0, 4).map((i) => (
                      <div
                        key={i.id}
                        className="aspect-square rounded-lg overflow-hidden bg-stone-100 border border-stone-200/60"
                        title={i.name}
                      >
                        <WardrobeImage
                          src={getWardrobeImage(i)}
                          alt={i.name}
                          category={i.category}
                          color={i.color}
                          name={i.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                  <span className="text-stone-400">{outfit.wear_count} times worn</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleWearAgain(outfit.id, outfit.name, outfit.occasion)}
                    className={`h-7 text-xs px-2 ${wornRecentId === outfit.id ? 'text-emerald-700 font-semibold' : ''}`}
                  >
                    {wornRecentId === outfit.id ? 'Logged!' : 'Wear Again'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* AI INSIGHT BANNER */}
        <section className="bg-amber-50/80 border border-amber-200/70 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
            <Lightbulb className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Stylist Insight
              </span>
              <span className="text-[10px] bg-amber-200/60 text-amber-900 px-2 py-0.5 rounded-full font-medium">
                Personalized
              </span>
            </div>
            <p className="text-sm text-stone-800 leading-relaxed font-serif font-medium">
              &ldquo;{styleProfile?.ai_insight ||
                'Your wardrobe has plenty of neutral tops but could benefit from 1–2 versatile statement layers.'}&rdquo;
            </p>
          </div>
          <Link href="/gaps" className="shrink-0 hidden sm:inline-block">
            <Button size="sm" variant="outline" className="border-amber-300 text-amber-950 bg-white">
              Explore Gaps
            </Button>
          </Link>
        </section>
      </div>

      {/* Modals */}
      <WardrobeItemDetailModal
        item={selectedItem}
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
      />
    </AppLayout>
  );
}
