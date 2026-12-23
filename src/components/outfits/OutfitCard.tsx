'use client';

import React, { useState } from 'react';
import { Outfit, GeneratedOutfit, WardrobeItem } from '@/types';
import { Button } from '@/components/ui/button';
import { getWardrobeImage } from '@/lib/wardrobe/imageHelper';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import {
  Sparkles,
  Heart,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
  CloudSun,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

interface OutfitCardProps {
  outfit: Outfit | GeneratedOutfit;
  lookNumber?: number;
  onWear?: () => void;
  onSave?: () => void;
  onDelete?: () => void;
  onChangeItem?: (slot: string) => void;
  isSaved?: boolean;
}

export function OutfitCard({
  outfit,
  lookNumber,
  onWear,
  onSave,
  onDelete,
  onChangeItem,
  isSaved = true,
}: OutfitCardProps) {
  const { toggleFavoriteOutfit, markOutfitWorn } = useWardrobe();
  const [showExplanation, setShowExplanation] = useState(false);
  const [isWornSuccess, setIsWornSuccess] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const styleMatch =
    'styleMatchScore' in outfit ? outfit.styleMatchScore : outfit.style_match_score;
  const colorHarmony =
    'colorHarmonyScore' in outfit ? outfit.colorHarmonyScore : outfit.color_harmony_score;
  const weatherSuitability =
    'weatherSuitability' in outfit ? outfit.weatherSuitability : outfit.weather_suitability;
  const isFav = 'is_favorite' in outfit ? Boolean(outfit.is_favorite) : false;

  const items: WardrobeItem[] = outfit.items || [];

  const handleWearClick = async () => {
    if (onWear) {
      onWear();
    } else {
      await markOutfitWorn(outfit.id, outfit.occasion);
    }
    setIsWornSuccess(true);
    setTimeout(() => setIsWornSuccess(false), 2500);
  };

  const handleDeleteClick = () => {
    if (showDeleteConfirm) {
      if (onDelete) onDelete();
      setShowDeleteConfirm(false);
    } else {
      setShowDeleteConfirm(true);
    }
  };

  return (
    <div className="bg-[#fffdf9] rounded-3xl border border-[#dfd8cc] shadow-[0_4px_20px_rgba(20,20,19,0.035)] overflow-hidden flex flex-col justify-between transition-all hover:border-[#a67c37]">
      <div>
        {/* Lookbook Card Header */}
        <div className="p-4 sm:p-5 border-b border-[#eee9e0] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {typeof lookNumber === 'number' && (
                <>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#a67c37]">
                    LOOK {String(lookNumber).padStart(2, '0')}
                  </span>
                  <span className="text-stone-300">·</span>
                </>
              )}
              <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-stone-500">
                {outfit.occasion}
              </span>
              <span className="text-stone-300">•</span>
              <span className="text-xs font-medium text-stone-600">{outfit.style}</span>
            </div>
            <h3 className="text-base font-bold text-neutral-950 font-serif line-clamp-1">
              {outfit.name}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200/80 px-2 sm:px-2.5 py-1 rounded-full text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{styleMatch}% Match</span>
            </div>

            {'is_favorite' in outfit && (
              <button
                type="button"
                onClick={() => toggleFavoriteOutfit(outfit.id)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-400 hover:text-rose-500 transition-colors"
                title="Favorite"
              >
                <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            )}

            {onDelete && (
              <div className="relative">
                {showDeleteConfirm ? (
                  <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-lg p-1 text-[11px] animate-in fade-in">
                    <span className="text-rose-700 font-semibold px-1">Delete?</span>
                    <button
                      type="button"
                      onClick={handleDeleteClick}
                      className="px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold hover:bg-rose-700"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-1.5 py-0.5 rounded text-stone-500 hover:bg-stone-200"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleDeleteClick}
                    className="p-1.5 rounded-full hover:bg-rose-50 text-stone-400 hover:text-rose-600 transition-colors"
                    title="Delete outfit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Clothing Items Grid Collage */}
        <div className="p-4 sm:p-5 bg-stone-50/50">
          <div
            className={`grid grid-cols-2 gap-2.5 ${
              items.length === 5 ? 'sm:grid-cols-3 lg:grid-cols-5' : 'sm:grid-cols-4'
            }`}
          >
            {items.map((item, idx) => (
              <div
                key={item.id || idx}
                onClick={() => onChangeItem && onChangeItem(item.category)}
                className={`group relative rounded-xl overflow-hidden bg-white border border-stone-200/80 p-2 flex flex-col items-center text-center shadow-2xs hover:border-neutral-900 transition-colors ${
                  onChangeItem ? 'cursor-pointer hover:shadow-xs' : ''
                }`}
              >
                <div className="w-full aspect-[4/5] rounded-lg overflow-hidden bg-stone-100 mb-2">
                  <WardrobeImage
                    src={getWardrobeImage(item)}
                    alt={item.name}
                    category={item.category}
                    color={item.color}
                    name={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  {item.category}
                </span>
                <span className="text-xs font-semibold text-neutral-900 line-clamp-1">
                  {item.name}
                </span>
                <span className="text-[11px] text-stone-500">{item.color}</span>

                {onChangeItem && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChangeItem(item.category);
                    }}
                    className="absolute top-2 right-2 p-1 rounded-md bg-white/95 text-stone-700 hover:text-neutral-950 sm:opacity-0 sm:group-hover:opacity-100 opacity-90 transition-opacity shadow-xs text-[10px] flex items-center gap-0.5 border border-stone-200/70"
                    title="Change this piece"
                  >
                    <RefreshCw className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-3.5 pt-3 border-t border-stone-200/60 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Color Harmony: <strong>{colorHarmony}%</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <CloudSun className="w-3.5 h-3.5 text-blue-600" />
              <span>Weather: <strong>{weatherSuitability || 'Optimal'}</strong></span>
            </div>
          </div>
        </div>

        {/* Why It Works Collapsible */}
        <div className="px-4 sm:px-5 py-3 border-t border-stone-100 bg-white">
          <button
            type="button"
            onClick={() => setShowExplanation(!showExplanation)}
            className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 hover:text-neutral-950 transition-colors w-full justify-between"
          >
            <span className="flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
              Why this outfit works
            </span>
            <span className="text-[11px] text-stone-400 font-normal">
              {showExplanation ? 'Hide rationale ↑' : 'Read rationale ↓'}
            </span>
          </button>

          {showExplanation && (
            <div className="mt-2.5 p-3 rounded-xl bg-stone-100/70 border border-stone-200/80 text-xs text-stone-700 leading-relaxed animate-in fade-in">
              <p>{outfit.explanation || ('whyItWorks' in outfit ? outfit.whyItWorks : '')}</p>
            </div>
          )}
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="p-3 sm:p-5 border-t border-stone-100 bg-stone-50/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3">
        <Button
          variant={isWornSuccess ? 'subtle' : 'primary'}
          size="sm"
          onClick={handleWearClick}
          className="w-full sm:flex-1 h-9 gap-1.5 text-xs font-semibold"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{isWornSuccess ? 'Recorded in History!' : 'Wear This'}</span>
        </Button>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {onChangeItem && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onChangeItem(items[0]?.category || 'tops')}
              className="flex-1 sm:flex-initial h-9 gap-1.5 text-xs"
              title="Swap any item in this outfit"
            >
              <RefreshCw className="w-3.5 h-3.5 text-stone-600" />
              <span>Change Item</span>
            </Button>
          )}

          {!isSaved && onSave && (
            <Button
              variant="outline"
              size="sm"
              onClick={onSave}
              className="flex-1 sm:flex-initial h-9 gap-1.5 text-xs"
            >
              <Heart className="w-3.5 h-3.5 text-rose-500" />
              <span>Save</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
