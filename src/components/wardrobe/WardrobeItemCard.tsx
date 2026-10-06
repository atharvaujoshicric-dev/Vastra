'use client';

import React from 'react';
import { WardrobeItem } from '@/types';
import { getWardrobeImage, getColorHex, getCategoryBadgeClass } from '@/lib/wardrobe/imageHelper';
import { timeAgo } from '@/lib/utils';
import { Sparkles } from 'lucide-react';
import { WardrobeImage } from '@/components/ui/WardrobeImage';

interface WardrobeItemCardProps {
  item: WardrobeItem;
  onClick: () => void;
}

export function WardrobeItemCard({ item, onClick }: WardrobeItemCardProps) {
  const imageUrl = getWardrobeImage(item);
  const colorHex = getColorHex(item.color);

  return (
    <div
      onClick={onClick}
      className="group relative bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md hover:border-neutral-400 transition-all duration-200 cursor-pointer flex flex-col"
    >
      {/* Clothing Imagery */}
      <div className="relative aspect-[4/5] w-full bg-stone-100 overflow-hidden">
        <WardrobeImage
          src={imageUrl}
          alt={item.name}
          category={item.category}
          color={item.color}
          name={item.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />

        {/* Versatility Badge */}
        <div className="absolute top-2 right-2 bg-neutral-950/80 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-semibold px-1.5 sm:px-2 py-0.5 rounded-full flex items-center gap-0.5 sm:gap-1 shadow-xs">
          <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-400" />
          <span>{item.versatility_score}%</span>
        </div>

        {/* Category Pill */}
        <div className="absolute top-2 left-2">
          <span
            className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-md border ${getCategoryBadgeClass(
              item.category
            )}`}
          >
            {item.category}
          </span>
        </div>
      </div>

      {/* Item Metadata */}
      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
              style={{ backgroundColor: colorHex }}
              title={item.color}
            />
            <span className="text-[11px] sm:text-xs text-stone-500 font-medium truncate">
              {item.color} • {item.fit}
            </span>
          </div>
          <h4 className="text-xs sm:text-sm font-semibold text-neutral-900 group-hover:text-neutral-950 line-clamp-1">
            {item.name}
          </h4>
        </div>

        <div className="mt-2 sm:mt-3 pt-2 sm:pt-2.5 border-t border-stone-100 flex items-center justify-between text-[10px] sm:text-[11px] text-stone-400 font-medium">
          <span className="truncate">{timeAgo(item.last_worn)}</span>
          <span className="text-stone-600 font-semibold shrink-0 ml-1">{item.wear_count}w</span>
        </div>
      </div>
    </div>
  );
}
