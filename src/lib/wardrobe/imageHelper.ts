import { WardrobeItem } from '@/types';

/**
 * Generates an elegant editorial SVG placeholder as a data URI.
 * Guaranteed to display instantly even with network blocks or offline mode.
 */
export function generateFallbackSvg(category: string = 'tops', color: string = 'Black', name: string = 'Garment'): string {
  const bgHex = getColorHex(color);
  const isLight = ['#ffffff', '#fafafa', '#d6c7b2', '#bae6fd', '#cbd5e1'].includes(bgHex.toLowerCase());
  const textHex = isLight ? '#18181b' : '#fafafa';
  const subtextHex = isLight ? '#71717a' : '#a1a1aa';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
    <rect width="400" height="500" fill="#F4F4F5"/>
    <rect x="24" y="24" width="352" height="452" rx="20" fill="${bgHex}" stroke="#E4E4E7" stroke-width="2"/>
    <circle cx="200" cy="200" r="70" fill="${textHex}" fill-opacity="0.08"/>
    <text x="200" y="208" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="36" font-weight="700" fill="${textHex}" text-anchor="middle" letter-spacing="-0.02em">
      ${category.toUpperCase().slice(0, 3)}
    </text>
    <text x="200" y="320" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="600" fill="${textHex}" text-anchor="middle">
      ${name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}
    </text>
    <text x="200" y="345" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="12" font-weight="500" fill="${subtextHex}" text-anchor="middle">
      ${color} • ${category}
    </text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Returns a reliable image URL for a wardrobe item.
 * Clean abstraction allowing later replacement with Supabase Storage assets or CDNs.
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
  return categoryDefaults[cat] || generateFallbackSvg(item.category, item.color, item.name);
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

export function getColorHex(colorName: string = ''): string {
  const map: Record<string, string> = {
    white: '#FFFFFF',
    black: '#18181B',
    navy: '#1E293B',
    beige: '#D6C7B2',
    grey: '#9CA3AF',
    gray: '#9CA3AF',
    olive: '#4D5D43',
    blue: '#3B82F6',
    brown: '#78350F',
    maroon: '#881337',
    silver: '#CBD5E1',
    gold: '#F59E0B',
  };
  return map[colorName.toLowerCase()] || '#D4D4D8';
}
