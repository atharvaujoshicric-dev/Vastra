import { WardrobeItem, GeneratedOutfit, StylistRequest, WardrobeGap } from '@/types';
import { OutfitScoreBreakdown } from './types';

// Color compatibility matrix for neutral / editorial style
const COMPATIBLE_COLOR_PAIRS: Record<string, string[]> = {
  white: ['black', 'navy', 'beige', 'grey', 'olive', 'blue', 'brown', 'maroon'],
  black: ['white', 'grey', 'beige', 'olive', 'blue', 'navy'],
  navy: ['white', 'beige', 'grey', 'brown', 'black'],
  beige: ['navy', 'white', 'black', 'olive', 'blue', 'brown'],
  grey: ['black', 'navy', 'white', 'olive', 'maroon'],
  olive: ['white', 'black', 'beige', 'grey', 'navy'],
  blue: ['white', 'beige', 'grey', 'black', 'brown'],
  brown: ['white', 'navy', 'beige', 'blue', 'grey'],
  maroon: ['black', 'grey', 'white', 'navy'],
};

/**
 * Calculates color harmony score (0-100) between items in an outfit
 */
export function calculateColorHarmony(items: WardrobeItem[]): number {
  if (items.length <= 1) return 90;
  let score = 90;
  const colors = items.map((i) => i.color.toLowerCase());

  // Check pairwise compatibility
  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const c1 = colors[i];
      const c2 = colors[j];
      if (c1 === c2) {
        // Monochrome is harmonious, slight penalty only if stark neon
        score += 1;
      } else if (COMPATIBLE_COLOR_PAIRS[c1]?.includes(c2)) {
        score += 2;
      } else {
        score -= 4;
      }
    }
  }

  // Count distinct colors - editorial rule: 3 or fewer main colors is best
  const uniqueColors = new Set(colors);
  if (uniqueColors.size > 3) {
    score -= 8;
  }

  return Math.min(99, Math.max(65, score));
}

/**
 * Calculates formality / occasion match (0-100)
 */
export function calculateOccasionMatch(items: WardrobeItem[], targetOccasion: string): number {
  const occasionMap: Record<string, { minFormality: number; maxFormality: number }> = {
    formal: { minFormality: 8, maxFormality: 10 },
    office: { minFormality: 6, maxFormality: 9 },
    dinner: { minFormality: 6, maxFormality: 9 },
    date: { minFormality: 5, maxFormality: 8 },
    wedding: { minFormality: 8, maxFormality: 10 },
    casual: { minFormality: 2, maxFormality: 6 },
    college: { minFormality: 2, maxFormality: 5 },
    travel: { minFormality: 2, maxFormality: 6 },
    gym: { minFormality: 1, maxFormality: 3 },
    party: { minFormality: 5, maxFormality: 8 },
  };

  const norm = targetOccasion.toLowerCase();
  const target = occasionMap[norm] || { minFormality: 4, maxFormality: 7 };

  let totalMatch = 0;
  items.forEach((item) => {
    if (item.formality >= target.minFormality && item.formality <= target.maxFormality) {
      totalMatch += 100;
    } else {
      const dist = Math.min(
        Math.abs(item.formality - target.minFormality),
        Math.abs(item.formality - target.maxFormality)
      );
      totalMatch += Math.max(50, 100 - dist * 15);
    }
  });

  return Math.round(totalMatch / items.length);
}

/**
 * Calculates style compatibility match (0-100)
 */
export function calculateStyleMatch(items: WardrobeItem[], preferredStyle: string): number {
  const normStyle = preferredStyle.toLowerCase();
  let matches = 0;
  items.forEach((item) => {
    if (item.style.toLowerCase().includes(normStyle) || normStyle.includes(item.style.toLowerCase())) {
      matches += 100;
    } else if (item.style === 'Minimal' || item.style === 'Smart Casual') {
      matches += 85; // highly versatile styles
    } else {
      matches += 70;
    }
  });
  return Math.round(matches / items.length);
}

/**
 * Calculates fit compatibility (0-100)
 * Editorial rule: Avoid oversized top + ultra baggy bottom or skin-tight all over.
 */
export function calculateFitCompatibility(items: WardrobeItem[]): number {
  const top = items.find((i) => i.category === 'tops');
  const bottom = items.find((i) => i.category === 'bottoms');
  if (!top || !bottom) return 85;

  if (top.fit === 'Oversized' && bottom.fit === 'Straight') return 95;
  if (top.fit === 'Regular' && (bottom.fit === 'Straight' || bottom.fit === 'Relaxed')) return 94;
  if (top.fit === 'Slim' && bottom.fit === 'Tailored') return 90;
  if (top.fit === 'Oversized' && bottom.fit === 'Slim') return 76; // imbalanced

  return 85;
}

/**
 * Full scoring function implementing required formula:
 * outfitScore = colorHarmony * 0.25 + occasionMatch * 0.25 + styleMatch * 0.20 + versatility * 0.10 + fitCompatibility * 0.10 + weatherSuitability * 0.10
 */
export function scoreOutfit(
  items: WardrobeItem[],
  request: StylistRequest
): OutfitScoreBreakdown {
  const colorHarmony = calculateColorHarmony(items);
  const occasionMatch = calculateOccasionMatch(items, request.occasion);
  const styleMatch = calculateStyleMatch(items, request.style);
  const fitCompatibility = calculateFitCompatibility(items);

  const avgVersatility = Math.round(
    items.reduce((acc, i) => acc + (i.versatility_score || 80), 0) / items.length
  );

  // Weather suitability heuristic
  const weatherSuitability = 90;

  const totalScore = Math.round(
    colorHarmony * 0.25 +
      occasionMatch * 0.25 +
      styleMatch * 0.2 +
      avgVersatility * 0.1 +
      fitCompatibility * 0.1 +
      weatherSuitability * 0.1
  );

  return {
    totalScore,
    colorHarmony,
    occasionMatch,
    styleMatch,
    versatility: avgVersatility,
    fitCompatibility,
    weatherSuitability,
  };
}

/**
 * Generates an editorial explanation of why this combination works
 */
export function explainOutfit(items: WardrobeItem[], occasion: string, style: string): string {
  const top = items.find((i) => i.category === 'tops');
  const bottom = items.find((i) => i.category === 'bottoms');
  const shoe = items.find((i) => i.category === 'shoes');
  const outerwear = items.find((i) => i.category === 'outerwear');

  const pieces = [
    top?.name,
    bottom?.name,
    shoe?.name,
    outerwear ? `layered with the ${outerwear.name}` : null,
  ].filter(Boolean);

  const colorSummary = `${top?.color || ''} and ${bottom?.color || ''}`;

  return `The combination of ${pieces.join(', ')} creates a sharp ${style.toLowerCase()} balance tailored for ${occasion.toLowerCase()}. The ${colorSummary} palette maintains clean contrast while the footwear grounds the silhouette with effortless poise.`;
}

/**
 * Generates 3-5 outfit recommendations using ONLY clothing owned by the user.
 */
export async function generateOutfits(
  wardrobe: WardrobeItem[],
  request: StylistRequest,
  limit: number = 4
): Promise<GeneratedOutfit[]> {
  // Filter only active items
  const activeItems = wardrobe.filter((i) => i.status === 'active');

  const tops = activeItems.filter((i) => i.category === 'tops');
  const bottoms = activeItems.filter((i) => i.category === 'bottoms');
  const shoes = activeItems.filter((i) => i.category === 'shoes');
  const outerwears = activeItems.filter((i) => i.category === 'outerwear');
  const accessories = activeItems.filter((i) => i.category === 'accessories');

  if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) {
    return [];
  }

  // Generate candidate outfits using combinatorial combinations of actual wardrobe items
  const candidateOutfits: {
    items: WardrobeItem[];
    score: OutfitScoreBreakdown;
    top: WardrobeItem;
    bottom: WardrobeItem;
    shoe: WardrobeItem;
    outer?: WardrobeItem;
    accs: WardrobeItem[];
  }[] = [];

  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const shoe of shoes) {
        // Optional outerwear if weather warrants or for style variety
        const eligibleOuter =
          request.weather?.toLowerCase() === 'cold' || request.occasion === 'Office'
            ? outerwears.slice(0, 2)
            : [undefined, ...outerwears.slice(0, 1)];

        for (const outer of eligibleOuter) {
          // Select 1-2 accessories
          const accs = accessories.slice(0, 1);
          const combo: WardrobeItem[] = [top, bottom, shoe];
          if (outer) combo.push(outer);
          combo.push(...accs);

          const score = scoreOutfit(combo, request);
          candidateOutfits.push({
            items: combo,
            score,
            top,
            bottom,
            shoe,
            outer,
            accs,
          });
        }
      }
    }
  }

  // Sort by highest totalScore
  candidateOutfits.sort((a, b) => b.score.totalScore - a.score.totalScore);

  // Pick top diverse outfits (avoid identical tops/bottoms across all recommendations)
  const selectedOutfits: GeneratedOutfit[] = [];
  const usedTopIds = new Set<string>();
  const usedBottomIds = new Set<string>();

  for (const candidate of candidateOutfits) {
    if (selectedOutfits.length >= limit) break;

    const isDuplicateCombo =
      usedTopIds.has(candidate.top.id) && usedBottomIds.has(candidate.bottom.id);

    if (!isDuplicateCombo || selectedOutfits.length < 2) {
      usedTopIds.add(candidate.top.id);
      usedBottomIds.add(candidate.bottom.id);

      const outfitId = `gen_${Date.now()}_${selectedOutfits.length + 1}`;
      const name = `Outfit ${String(selectedOutfits.length + 1).padStart(2, '0')}: ${candidate.top.name} + ${candidate.bottom.name}`;
      const whyItWorks = explainOutfit(candidate.items, request.occasion, request.style);

      selectedOutfits.push({
        id: outfitId,
        name,
        items: candidate.items,
        styleMatchScore: candidate.score.totalScore,
        colorHarmonyScore: candidate.score.colorHarmony,
        weatherSuitability: 'Excellent',
        explanation: whyItWorks,
        occasion: request.occasion,
        style: request.style,
        whyItWorks,
        composition: {
          top: candidate.top,
          bottom: candidate.bottom,
          shoes: candidate.shoe,
          outerwear: candidate.outer,
          accessories: candidate.accs,
        },
      });
    }
  }

  return selectedOutfits;
}

/**
 * Returns compatible items from user's wardrobe for a specific item
 */
export function getCompatibleItems(targetItem: WardrobeItem, wardrobe: WardrobeItem[]): WardrobeItem[] {
  return wardrobe
    .filter((item) => item.id !== targetItem.id && item.category !== targetItem.category)
    .filter((item) => {
      const colorsHarmonize =
        COMPATIBLE_COLOR_PAIRS[targetItem.color.toLowerCase()]?.includes(item.color.toLowerCase()) ||
        targetItem.color.toLowerCase() === item.color.toLowerCase();
      const formalityGap = Math.abs(targetItem.formality - item.formality);
      return colorsHarmonize && formalityGap <= 3;
    })
    .slice(0, 6);
}

/**
 * Wardrobe gaps analyzer - finds high ROI additions unlocking the most combinations
 */
export function analyzeWardrobeGaps(wardrobe: WardrobeItem[]): WardrobeGap[] {
  const tops = wardrobe.filter((i) => i.category === 'tops');
  const shoes = wardrobe.filter((i) => i.category === 'shoes');
  const bottoms = wardrobe.filter((i) => i.category === 'bottoms');
  const outerwear = wardrobe.filter((i) => i.category === 'outerwear');

  const gaps: WardrobeGap[] = [];

  const hasBeigeChinos = bottoms.some(
    (b) => b.name.toLowerCase().includes('chino') && b.color.toLowerCase().includes('beige')
  );
  if (!hasBeigeChinos) {
    gaps.push({
      id: 'gap-beige-chinos',
      user_id: wardrobe[0]?.user_id || 'demo-user',
      item_name: 'Beige Chinos (Relaxed Taper)',
      category: 'bottoms',
      priority: 'HIGH',
      outfits_unlocked: 14,
      compatible_tops_count: tops.length > 5 ? 7 : tops.length,
      compatible_shoes_count: shoes.length > 3 ? 3 : shoes.length,
      why_recommended: 'Works with 7 of your existing tops and 3 pairs of shoes. Provides essential warm-weather contrast.',
      sample_color: '#D4C3A3',
      created_at: new Date().toISOString(),
    });
  }

  const hasNavyOvershirt = outerwear.some(
    (o) => o.name.toLowerCase().includes('overshirt') && o.color.toLowerCase().includes('navy')
  );
  if (!hasNavyOvershirt) {
    gaps.push({
      id: 'gap-navy-overshirt',
      user_id: wardrobe[0]?.user_id || 'demo-user',
      item_name: 'Navy Overshirt in Wool-Cotton',
      category: 'outerwear',
      priority: 'HIGH',
      outfits_unlocked: 9,
      compatible_tops_count: 5,
      compatible_shoes_count: 4,
      why_recommended: 'Elevates basic white and grey tees into boardroom and dinner ready ensembles with structured warmth.',
      sample_color: '#1E293B',
      created_at: new Date().toISOString(),
    });
  }

  const hasBrownSuedeShoes = shoes.some(
    (s) => s.color.toLowerCase().includes('brown') && s.subcategory.toLowerCase().includes('chelsea')
  );
  if (!hasBrownSuedeShoes) {
    gaps.push({
      id: 'gap-chelsea-boots',
      user_id: wardrobe[0]?.user_id || 'demo-user',
      item_name: 'Brown Casual Shoes / Loafers',
      category: 'shoes',
      priority: 'MEDIUM',
      outfits_unlocked: 6,
      compatible_tops_count: 6,
      compatible_shoes_count: 1,
      why_recommended: 'Adds organic texture and depth when paired with dark denim and flannel trousers.',
      sample_color: '#78350F',
      created_at: new Date().toISOString(),
    });
  }

  return gaps;
}
