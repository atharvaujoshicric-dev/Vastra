import { WardrobeItem } from '@/types';

/**
 * Returns a reliable image URL for a wardrobe item.
 * Clean abstraction allowing later replacement with Supabase Storage assets or CDNs.
 * Provides guaranteed editorial SVG fallbacks if image fails or is empty.
 */
export function getWardrobeImage(
  item: Partial<WardrobeItem> & { name?: string; category?: string; color?: string }
): string {
  if (item.image_url && item.image_url.trim() !== '') {
    return item.image_url;
  }

  // Fallback to high-quality category default photo
  const categoryDefaults: Record<string, string> = {
    tops: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
    bottoms: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80',
    shoes: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=600&q=80',
    outerwear: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
    accessories: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80',
  };

  const cat = (item.category || 'tops').toLowerCase();
  return categoryDefaults[cat] || categoryDefaults.tops;
}

export function getCategoryBadgeClass(category: string): string {
  switch (category.toLowerCase()) {
    case 'tops':
      return 'bg-stone-100 text-stone-800 border-stone-200';
    case 'bottoms':
      return 'bg-blue-50 text-blue-900 border-blue-200';
    case 'shoes':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'outerwear':
      return 'bg-zinc-100 text-zinc-900 border-zinc-300';
    case 'accessories':
      return 'bg-purple-50 text-purple-900 border-purple-200';
    default:
      return 'bg-stone-100 text-stone-700 border-stone-200';
  }
}

export function getColorHex(colorName: string): string {
  const map: Record<string, string> = {
    white: '#FFFFFF',
    black: '#18181B',
    navy: '#1E293B',
    beige: '#D6C7B2',
    grey: '#9CA3AF',
    olive: '#4D5D43',
    blue: '#3B82F6',
    brown: '#78350F',
    maroon: '#881337',
    silver: '#CBD5E1',
    gold: '#F59E0B',
  };
  return map[colorName.toLowerCase()] || '#A1A1AA';
}
