'use client';

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { OutfitCard } from '@/components/outfits/OutfitCard';
import { Button } from '@/components/ui/button';
import { getWardrobeImage } from '@/lib/wardrobe/imageHelper';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import {
  Calendar as CalendarIcon,
  Layers,
  Heart,
  Trash2,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';

export default function OutfitsPage() {
  const { outfits, outfitHistory, deleteOutfit } = useWardrobe();
  const [activeTab, setActiveTab] = useState<'saved' | 'calendar' | 'favorites'>('saved');

  const favoriteOutfits = outfits.filter((o) => o.is_favorite);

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
        <div className="flex items-center gap-2 border-b border-stone-200/60 pb-2">
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'saved'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'bg-white text-stone-600 hover:text-neutral-950 border border-stone-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Saved Outfits ({outfits.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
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
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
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
            {outfits.map((outfit) => (
              <div key={outfit.id} className="relative group">
                <OutfitCard outfit={outfit} isSaved={true} />
                <button
                  onClick={() => {
                    if (confirm('Delete this outfit from saved collection?')) {
                      deleteOutfit(outfit.id);
                    }
                  }}
                  className="absolute bottom-4 right-4 text-stone-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors text-xs flex items-center gap-1 z-10"
                  title="Delete outfit"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              </div>
            ))}
          </div>
        )}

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
                            new Date(hist.worn_date)
                          )}
                        </span>
                        <span className="text-base font-bold leading-none">
                          {new Intl.DateTimeFormat('en-US', { day: 'numeric' }).format(
                            new Date(hist.worn_date)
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
              favoriteOutfits.map((outfit) => (
                <OutfitCard key={outfit.id} outfit={outfit} isSaved={true} />
              ))
            ) : (
              <div className="col-span-2 bg-white rounded-2xl border border-dashed border-stone-300 p-12 text-center">
                <Heart className="w-8 h-8 text-stone-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-neutral-900">No favorite outfits yet</h4>
                <p className="text-xs text-stone-500 mt-1">
                  Click the heart icon on any outfit card to bookmark your best looks.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
