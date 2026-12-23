import { WardrobeItem, GeneratedOutfit, StylistRequest, WardrobeGap } from '@/types';
import { OutfitScoreBreakdown } from './types';

function normalizeColor(color: string = ''): string {
  const norm = color.toLowerCase().trim();
  if (norm === 'gray') return 'grey';
  if (norm === 'charcoal') return 'black';
  if (norm === 'khaki' || norm === 'sand' || norm === 'tan') return 'beige';
  if (norm === 'light blue' || norm === 'sky blue') return 'light blue';
  if (norm === 'dark blue' || norm === 'indigo') return 'navy';
  return norm;
}

// Symmetric editorial color compatibility matrix
const BASE_COLOR_PAIRS: Record<string, string[]> = {
  white: ['black', 'navy', 'beige', 'cream', 'grey', 'olive', 'blue', 'light blue', 'brown', 'maroon', 'silver', 'gold'],
  black: ['white', 'grey', 'beige', 'cream', 'olive', 'blue', 'light blue', 'navy', 'maroon', 'silver', 'gold'],
  navy: ['white', 'beige', 'cream', 'grey', 'brown', 'black', 'light blue', 'olive', 'maroon', 'silver', 'gold'],
  beige: ['navy', 'white', 'cream', 'black', 'olive', 'blue', 'light blue', 'brown', 'grey', 'maroon', 'gold'],
  cream: ['navy', 'white', 'black', 'olive', 'brown', 'beige', 'grey', 'blue', 'gold'],
  grey: ['black', 'navy', 'white', 'olive', 'maroon', 'blue', 'light blue', 'beige', 'brown', 'silver'],
  olive: ['white', 'cream', 'black', 'beige', 'grey', 'navy', 'brown', 'light blue', 'gold'],
  blue: ['white', 'beige', 'cream', 'grey', 'black', 'brown', 'navy', 'olive', 'silver'],
  'light blue': ['white', 'navy', 'beige', 'cream', 'grey', 'black', 'brown', 'olive', 'silver'],
  brown: ['white', 'cream', 'navy', 'beige', 'blue', 'light blue', 'grey', 'olive', 'gold'],
  maroon: ['black', 'grey', 'white', 'navy', 'beige', 'silver', 'gold'],
  silver: ['white', 'black', 'navy', 'grey', 'blue', 'light blue', 'maroon'],
  gold: ['white', 'black', 'navy', 'beige', 'cream', 'olive', 'brown', 'maroon'],
};

function areColorsCompatible(rawA: string, rawB: string): boolean {
  const c1 = normalizeColor(rawA);
  const c2 = normalizeColor(rawB);
  if (!c1 || !c2) return true;
  if (c1 === c2) return true;
  return Boolean(
    BASE_COLOR_PAIRS[c1]?.includes(c2) || BASE_COLOR_PAIRS[c2]?.includes(c1)
  );
}

/**
 * Calculates color harmony score (0-100) between items in an outfit
 */
export function calculateColorHarmony(items: WardrobeItem[]): number {
  if (items.length <= 1) return 90;
  let score = 90;
  const colors = items.map((i) => normalizeColor(i.color));

  for (let i = 0; i < colors.length; i++) {
    for (let j = i + 1; j < colors.length; j++) {
      const c1 = colors[i];
      const c2 = colors[j];
      if (c1 === c2) {
        score += 1;
      } else if (areColorsCompatible(c1, c2)) {
        score += 2;
      } else {
        score -= 5;
      }
    }
  }

  // Editorial 3-color rule (metals like silver/gold count as subtle accents)
  const coreColors = new Set(colors.filter((c) => c !== 'silver' && c !== 'gold'));
  if (coreColors.size > 3) {
    score -= (coreColors.size - 3) * 6;
  }

  return Math.min(99, Math.max(60, Math.round(score)));
}

/**
 * Calculates formality / occasion match (0-100)
 */
export function calculateOccasionMatch(
  items: WardrobeItem[],
  targetOccasion: string,
  explicitFormality?: number
): number {
  if (items.length === 0) return 0;

  const occasionMap: Record<string, { minFormality: number; maxFormality: number }> = {
    formal: { minFormality: 8, maxFormality: 10 },
    business: { minFormality: 7, maxFormality: 10 },
    office: { minFormality: 6, maxFormality: 9 },
    'smart casual': { minFormality: 5, maxFormality: 8 },
    dinner: { minFormality: 6, maxFormality: 9 },
    date: { minFormality: 5, maxFormality: 8 },
    brunch: { minFormality: 4, maxFormality: 7 },
    wedding: { minFormality: 8, maxFormality: 10 },
    casual: { minFormality: 2, maxFormality: 6 },
    college: { minFormality: 2, maxFormality: 5 },
    travel: { minFormality: 2, maxFormality: 6 },
    gym: { minFormality: 1, maxFormality: 3 },
    party: { minFormality: 5, maxFormality: 8 },
  };

  const norm = targetOccasion.toLowerCase().trim();
  const baseTarget = occasionMap[norm] || { minFormality: 4, maxFormality: 7 };

  const target =
    typeof explicitFormality === 'number'
      ? {
          minFormality: Math.max(1, Math.round((baseTarget.minFormality + explicitFormality - 1.5) / 2)),
          maxFormality: Math.min(10, Math.round((baseTarget.maxFormality + explicitFormality + 1.5) / 2)),
        }
      : baseTarget;

  let totalMatch = 0;
  items.forEach((item) => {
    if (item.formality >= target.minFormality && item.formality <= target.maxFormality) {
      totalMatch += 100;
    } else {
      const dist = Math.min(
        Math.abs(item.formality - target.minFormality),
        Math.abs(item.formality - target.maxFormality)
      );
      totalMatch += Math.max(45, 100 - dist * 16);
    }
  });

  // Penalize wide formality gap between footwear and bottoms (editorial rule)
  const bottom = items.find((i) => i.category === 'bottoms');
  const shoe = items.find((i) => i.category === 'shoes');
  let penalty = 0;
  if (bottom && shoe) {
    const gap = Math.abs(bottom.formality - shoe.formality);
    if (gap > 3) penalty = (gap - 3) * 4;
  }

  return Math.max(50, Math.round(totalMatch / items.length) - penalty);
}

/**
 * Calculates style compatibility match (0-100)
 */
export function calculateStyleMatch(items: WardrobeItem[], preferredStyle: string): number {
  if (items.length === 0) return 0;
  const normStyle = preferredStyle.toLowerCase().trim();
  let matches = 0;
  items.forEach((item) => {
    const itemStyle = (item.style || '').toLowerCase();
    if (itemStyle.includes(normStyle) || normStyle.includes(itemStyle)) {
      matches += 100;
    } else if (normStyle === 'old money' && ['smart casual', 'minimal', 'formal'].includes(itemStyle)) {
      matches += 92;
    } else if (normStyle === 'athleisure' && ['casual', 'streetwear'].includes(itemStyle)) {
      matches += 82;
    } else if (itemStyle === 'minimal' || itemStyle === 'smart casual') {
      matches += 85;
    } else {
      matches += 70;
    }
  });
  return Math.round(matches / items.length);
}

/**
 * Calculates fit compatibility (0-100)
 */
export function calculateFitCompatibility(items: WardrobeItem[]): number {
  const top = items.find((i) => i.category === 'tops');
  const bottom = items.find((i) => i.category === 'bottoms');
  if (!top || !bottom) return 85;

  if (top.fit === 'Oversized' && (bottom.fit === 'Straight' || bottom.fit === 'Relaxed')) return 95;
  if (top.fit === 'Regular' && (bottom.fit === 'Straight' || bottom.fit === 'Relaxed' || bottom.fit === 'Tailored')) return 94;
  if (top.fit === 'Slim' && (bottom.fit === 'Tailored' || bottom.fit === 'Slim' || bottom.fit === 'Straight')) return 91;
  if (top.fit === 'Oversized' && bottom.fit === 'Slim') return 74;
  if (top.fit === 'Relaxed' && bottom.fit === 'Relaxed') return 88;

  return 85;
}

/**
 * Calculates real weather suitability based on item seasons and layering.
 */
export function calculateWeatherSuitability(items: WardrobeItem[], weather?: string): number {
  if (items.length === 0) return 0;
  const w = (weather || 'mild').toLowerCase();
  const hasOuterwear = items.some((i) => i.category === 'outerwear');

  let score = 88;
  items.forEach((item) => {
    const seasons = (item.season || ['All Season']).map((s) => s.toLowerCase());
    const allSeason = seasons.some((s) => s.includes('all'));
    if (allSeason) return;

    if (w.includes('warm') || w.includes('sunny')) {
      if (seasons.some((s) => s.includes('summer') || s.includes('spring'))) score += 3;
      else if (seasons.some((s) => s.includes('winter'))) score -= 8;
    } else if (w.includes('cold') || w.includes('winter')) {
      if (seasons.some((s) => s.includes('winter') || s.includes('fall'))) score += 3;
      else if (seasons.some((s) => s.includes('summer'))) score -= 6;
    } else if (w.includes('cool') || w.includes('breezy') || w.includes('rain')) {
      if (seasons.some((s) => s.includes('fall') || s.includes('spring') || s.includes('winter'))) score += 2;
    }
  });

  if (w.includes('cold')) {
    score += hasOuterwear ? 7 : -14;
  } else if (w.includes('cool') || w.includes('breezy')) {
    score += hasOuterwear ? 5 : -4;
  } else if (w.includes('warm') && hasOuterwear) {
    score -= 8;
  }

  return Math.min(98, Math.max(58, Math.round(score)));
}

export function getWeatherSuitabilityLabel(score: number, weather?: string, hasOuterwear?: boolean): string {
  const w = (weather || '').toLowerCase();
  if (w.includes('cold') && !hasOuterwear) return 'Add Layer';
  if (w.includes('warm') && hasOuterwear) return 'Warm Layer';
  if (score >= 92) return 'Optimal';
  if (score >= 82) return 'Great';
  if (score >= 72) return 'Good';
  return 'Fair';
}

/**
 * Full scoring function implementing formula:
 * outfitScore = colorHarmony * 0.25 + occasionMatch * 0.25 + styleMatch * 0.20 + versatility * 0.10 + fitCompatibility * 0.10 + weatherSuitability * 0.10
 */
export function scoreOutfit(
  items: WardrobeItem[],
  request: StylistRequest
): OutfitScoreBreakdown {
  if (items.length === 0) {
    return {
      totalScore: 0,
      colorHarmony: 0,
      occasionMatch: 0,
      styleMatch: 0,
      versatility: 0,
      fitCompatibility: 0,
      weatherSuitability: 0,
    };
  }

  const colorHarmony = calculateColorHarmony(items);
  const occasionMatch = calculateOccasionMatch(items, request.occasion, request.formality);
  const styleMatch = calculateStyleMatch(items, request.style);
  const fitCompatibility = calculateFitCompatibility(items);
  const weatherSuitability = calculateWeatherSuitability(items, request.weather);

  const avgVersatility = Math.round(
    items.reduce((acc, i) => acc + (i.versatility_score || 80), 0) / items.length
  );

  let colorBonus = 0;
  if (request.colorPreference) {
    const pref = normalizeColor(request.colorPreference);
    if (items.some((i) => normalizeColor(i.color) === pref)) {
      colorBonus = 3;
    }
  }

  const totalScore = Math.min(
    99,
    Math.round(
      colorHarmony * 0.25 +
        occasionMatch * 0.25 +
        styleMatch * 0.2 +
        avgVersatility * 0.1 +
        fitCompatibility * 0.1 +
        weatherSuitability * 0.1
    ) + colorBonus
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
  if (items.length === 0) {
    return 'Select pieces from your wardrobe to receive live styling feedback.';
  }
  const top = items.find((i) => i.category === 'tops');
  const bottom = items.find((i) => i.category === 'bottoms');
  const shoe = items.find((i) => i.category === 'shoes');
  const outerwear = items.find((i) => i.category === 'outerwear');
  const acc = items.find((i) => i.category === 'accessories');

  const pieces = [
    top?.name,
    bottom?.name,
    shoe?.name,
    outerwear ? `layered with the ${outerwear.name}` : null,
  ].filter(Boolean);

  const colors = Array.from(new Set(items.slice(0, 3).map((i) => i.color).filter(Boolean)));
  const colorSummary =
    colors.length >= 2 ? colors.join(' and ') : colors[0] || 'balanced neutral';

  const accNote = acc ? ` Finished with the ${acc.name} for subtle intentional detail.` : '';

  return `The combination of ${pieces.join(', ')} creates a sharp ${style.toLowerCase()} balance tailored for ${occasion.toLowerCase()}. The ${colorSummary} palette maintains clean contrast while the footwear grounds the silhouette with effortless poise.${accNote}`;
}

/**
 * Generates 3-5 outfit recommendations using ONLY clothing owned by the user.
 */
export async function generateOutfits(
  wardrobe: WardrobeItem[],
  request: StylistRequest,
  limit: number = 4
): Promise<GeneratedOutfit[]> {
  const activeItems = wardrobe.filter((i) => i.status === 'active');

  const tops = activeItems.filter((i) => i.category === 'tops');
  const bottoms = activeItems.filter((i) => i.category === 'bottoms');
  const shoes = activeItems.filter((i) => i.category === 'shoes');
  const outerwears = activeItems.filter((i) => i.category === 'outerwear');
  const accessories = activeItems.filter((i) => i.category === 'accessories');

  if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) {
    return [];
  }

  const weatherLower = (request.weather || 'mild').toLowerCase();
  const occLower = (request.occasion || '').toLowerCase();
  const expLevel = request.experimentLevel ?? 5; // 2=safe, 5=balanced, 8=adventurous

  const requireOuter = weatherLower.includes('cold');
  const preferOuter = weatherLower.includes('cool') || weatherLower.includes('breezy') || occLower === 'office';
  const avoidOuter = weatherLower.includes('warm') || weatherLower.includes('sunny');

  const eligibleOuters: (WardrobeItem | undefined)[] = avoidOuter
    ? [undefined]
    : requireOuter && outerwears.length > 0
    ? outerwears
    : preferOuter && outerwears.length > 0
    ? [undefined, ...outerwears]
    : [undefined, ...outerwears];

  const candidateOutfits: {
    items: WardrobeItem[];
    score: OutfitScoreBreakdown;
    rankScore: number;
    top: WardrobeItem;
    bottom: WardrobeItem;
    shoe: WardrobeItem;
    outer?: WardrobeItem;
    accs: WardrobeItem[];
  }[] = [];

  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const shoe of shoes) {
        // Pick best outerwear or none
        for (const outer of eligibleOuters.slice(0, 4)) {
          // Pick matching accessory (prioritize color/leather harmony)
          const matchingAcc = accessories.find(
            (a) =>
              (a.subcategory.toLowerCase().includes('belt') || a.name.toLowerCase().includes('belt')) &&
              normalizeColor(a.color) === normalizeColor(shoe.color)
          ) || accessories.find((a) => areColorsCompatible(a.color, top.color) && areColorsCompatible(a.color, bottom.color))
          || accessories[0];

          const accs = matchingAcc ? [matchingAcc] : [];
          const combo: WardrobeItem[] = [top, bottom, shoe];
          if (outer) combo.push(outer);
          combo.push(...accs);

          const score = scoreOutfit(combo, request);

          // Adjust ranking based on experimentLevel:
          // Adventurous rewards less-worn items and distinct hues slightly;
          // Safe rewards proven high-harmony staples.
          const avgWears = combo.reduce((s, i) => s + (i.wear_count || 0), 0) / combo.length;
          let rankScore = score.totalScore;
          if (expLevel >= 7) {
            // Boost underutilized pieces + subtle variety bonus
            rankScore += Math.max(0, 8 - avgWears * 0.15);
            const uniqueColors = new Set(combo.map((i) => normalizeColor(i.color))).size;
            if (uniqueColors === 3) rankScore += 3;
          } else if (expLevel <= 3) {
            rankScore += (score.colorHarmony - 80) * 0.25;
            rankScore += Math.min(4, avgWears * 0.08);
          }

          candidateOutfits.push({
            items: combo,
            score,
            rankScore,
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

  candidateOutfits.sort((a, b) => b.rankScore - a.rankScore);

  const selectedOutfits: GeneratedOutfit[] = [];
  const usedTopIds = new Set<string>();
  const usedBottomIds = new Set<string>();
  const usedShoeIds = new Set<string>();

  for (const candidate of candidateOutfits) {
    if (selectedOutfits.length >= limit) break;

    const topUsed = usedTopIds.has(candidate.top.id);
    const bottomUsed = usedBottomIds.has(candidate.bottom.id);
    const shoeUsed = usedShoeIds.has(candidate.shoe.id);

    // Prefer fresh tops & bottoms for maximum diversity across generated looks
    const isTooSimilar =
      selectedOutfits.length < Math.min(tops.length, bottoms.length)
        ? topUsed || bottomUsed
        : topUsed && bottomUsed && shoeUsed;

    if (!isTooSimilar) {
      usedTopIds.add(candidate.top.id);
      usedBottomIds.add(candidate.bottom.id);
      usedShoeIds.add(candidate.shoe.id);

      const outfitId = `gen_${Date.now()}_${selectedOutfits.length + 1}`;
      const name = `${candidate.top.name} + ${candidate.bottom.name}`;
      const whyItWorks = explainOutfit(candidate.items, request.occasion, request.style);
      const weatherLabel = getWeatherSuitabilityLabel(
        candidate.score.weatherSuitability,
        request.weather,
        Boolean(candidate.outer)
      );

      selectedOutfits.push({
        id: outfitId,
        name,
        items: candidate.items,
        styleMatchScore: candidate.score.totalScore,
        colorHarmonyScore: candidate.score.colorHarmony,
        weatherSuitability: weatherLabel,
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

  // Fallback fill if strict diversity left fewer than requested
  if (selectedOutfits.length < limit) {
    for (const candidate of candidateOutfits) {
      if (selectedOutfits.length >= limit) break;
      const alreadyPicked = selectedOutfits.some(
        (s) =>
          s.composition.top?.id === candidate.top.id &&
          s.composition.bottom?.id === candidate.bottom.id &&
          s.composition.shoes?.id === candidate.shoe.id
      );
      if (!alreadyPicked) {
        const outfitId = `gen_${Date.now()}_${selectedOutfits.length + 1}`;
        const name = `${candidate.top.name} + ${candidate.bottom.name}`;
        const whyItWorks = explainOutfit(candidate.items, request.occasion, request.style);
        selectedOutfits.push({
          id: outfitId,
          name,
          items: candidate.items,
          styleMatchScore: candidate.score.totalScore,
          colorHarmonyScore: candidate.score.colorHarmony,
          weatherSuitability: getWeatherSuitabilityLabel(
            candidate.score.weatherSuitability,
            request.weather,
            Boolean(candidate.outer)
          ),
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
  }

  return selectedOutfits;
}

/**
 * Returns compatible items from user's wardrobe for a specific item
 */
export function getCompatibleItems(targetItem: WardrobeItem, wardrobe: WardrobeItem[]): WardrobeItem[] {
  return wardrobe
    .filter(
      (item) =>
        item.status === 'active' &&
        item.id !== targetItem.id &&
        item.category !== targetItem.category
    )
    .filter((item) => {
      const colorsHarmonize = areColorsCompatible(targetItem.color, item.color);
      const formalityGap = Math.abs(targetItem.formality - item.formality);
      return colorsHarmonize && formalityGap <= 3;
    })
    .slice(0, 6);
}

/**
 * Dynamic Wardrobe Health Calculator — computes real metrics from actual owned items.
 */
export function calculateWardrobeHealth(items: WardrobeItem[]): {
  styleScore: number;
  versatilityScore: number;
  colorScore: number;
  fitScore: number;
  varietyScore: number;
  efficiencyScore: number;
  activeRotationPct: number;
  aiInsight: string;
} {
  const active = items.filter((i) => i.status === 'active');
  if (active.length === 0) {
    return {
      styleScore: 0,
      versatilityScore: 0,
      colorScore: 0,
      fitScore: 0,
      varietyScore: 0,
      efficiencyScore: 0,
      activeRotationPct: 0,
      aiInsight: 'Add a few garments to your wardrobe to unlock personalized style health scoring.',
    };
  }

  const versatilityScore = Math.round(
    active.reduce((sum, i) => sum + (i.versatility_score || 75), 0) / active.length
  );

  // Color harmony across all neutral/core pieces
  const neutrals = new Set(['white', 'black', 'navy', 'beige', 'cream', 'grey', 'olive', 'brown', 'silver', 'gold']);
  const neutralRatio = active.filter((i) => neutrals.has(normalizeColor(i.color))).length / active.length;
  const uniqueColors = new Set(active.map((i) => normalizeColor(i.color))).size;
  const colorScore = Math.min(98, Math.max(55, Math.round(neutralRatio * 75 + Math.min(uniqueColors, 8) * 3)));

  // Fit consistency: modern straight/regular/relaxed/tailored mix
  const preferredFits = new Set(['Regular', 'Straight', 'Relaxed', 'Tailored', 'Oversized']);
  const fitRatio = active.filter((i) => preferredFits.has(i.fit)).length / active.length;
  const fitScore = Math.min(96, Math.max(55, Math.round(58 + fitRatio * 34)));

  // Category variety
  const catCounts = {
    tops: active.filter((i) => i.category === 'tops').length,
    bottoms: active.filter((i) => i.category === 'bottoms').length,
    shoes: active.filter((i) => i.category === 'shoes').length,
    outerwear: active.filter((i) => i.category === 'outerwear').length,
    accessories: active.filter((i) => i.category === 'accessories').length,
  };
  const presentCats = Object.values(catCounts).filter((c) => c > 0).length;
  const styleSet = new Set(active.map((i) => i.style)).size;
  const varietyScore = Math.min(96, Math.round(presentCats * 13 + Math.min(styleSet, 5) * 6));

  // Efficiency: percentage of pieces worn at least once & with good versatility
  const activeRotated = active.filter((i) => (i.wear_count || 0) > 0 && (i.versatility_score || 0) >= 75).length;
  const activeRotationPct = Math.round((activeRotated / active.length) * 100);
  const efficiencyScore = Math.min(98, Math.max(50, Math.round(activeRotationPct * 0.65 + versatilityScore * 0.35)));

  const styleScore = Math.round(
    versatilityScore * 0.25 +
      colorScore * 0.2 +
      fitScore * 0.2 +
      varietyScore * 0.15 +
      efficiencyScore * 0.2
  );

  // Personalized insight
  let aiInsight = 'Your wardrobe is well-balanced across neutral foundations and versatile silhouettes.';
  if (catCounts.outerwear < 3) {
    aiInsight = 'Adding 1–2 structured layers (like a navy overshirt or tailored blazer) would dramatically multiply your outfit depth.';
  } else if (catCounts.shoes < 3) {
    aiInsight = 'Footwear sets the tone of every look—one extra versatile pair unlocks dozens of fresh combinations.';
  } else if (catCounts.tops > catCounts.bottoms * 2) {
    aiInsight = 'You have plenty of great tops—focus on versatile relaxed-taper bottoms to balance your rotation.';
  } else if (activeRotationPct < 70) {
    aiInsight = `About ${100 - activeRotationPct}% of your pieces are underutilized. Try the AI Stylist in Adventurous mode to rotate them in.`;
  } else if (neutralRatio >= 0.85) {
    aiInsight = `Strong neutral discipline (${Math.round(neutralRatio * 100)}% core hues) gives your wardrobe effortless cross-compatibility.`;
  }

  return {
    styleScore,
    versatilityScore,
    colorScore,
    fitScore,
    varietyScore,
    efficiencyScore,
    activeRotationPct,
    aiInsight,
  };
}

/**
 * Dynamic wardrobe gaps analyzer — computes real missing high-ROI additions
 * and accurate compatible counts directly from the user's actual inventory.
 */
export function analyzeWardrobeGaps(wardrobe: WardrobeItem[]): WardrobeGap[] {
  const active = wardrobe.filter((i) => i.status === 'active');
  const tops = active.filter((i) => i.category === 'tops');
  const bottoms = active.filter((i) => i.category === 'bottoms');
  const shoes = active.filter((i) => i.category === 'shoes');
  const outerwear = active.filter((i) => i.category === 'outerwear');

  const userId = active[0]?.user_id || 'local-user';

  const candidates: Array<{
    id: string;
    item_name: string;
    category: WardrobeGap['category'];
    color: string;
    formality: number;
    sample_color: string;
    isOwned: () => boolean;
    whyTemplate: (compatTops: number, compatBottoms: number, compatShoes: number) => string;
  }> = [
    {
      id: 'gap-beige-chinos',
      item_name: 'Beige Chinos (Relaxed Taper)',
      category: 'bottoms',
      color: 'Beige',
      formality: 6,
      sample_color: '#D4C3A3',
      isOwned: () =>
        bottoms.some(
          (b) =>
            b.name.toLowerCase().includes('chino') &&
            normalizeColor(b.color) === 'beige'
        ),
      whyTemplate: (t, _b, s) =>
        `Harmonizes with ${t} of your tops and ${s} pairs of shoes. Provides crisp warm-weather contrast against dark layers.`,
    },
    {
      id: 'gap-navy-overshirt',
      item_name: 'Navy Overshirt in Wool-Cotton',
      category: 'outerwear',
      color: 'Navy',
      formality: 6,
      sample_color: '#1E293B',
      isOwned: () =>
        outerwear.some(
          (o) =>
            o.name.toLowerCase().includes('overshirt') &&
            normalizeColor(o.color) === 'navy'
        ),
      whyTemplate: (t, b, s) =>
        `Layers effortlessly over ${t} of your tops and pairs with ${b} bottoms and ${s} shoes—ideal bridge between office and dinner.`,
    },
    {
      id: 'gap-chelsea-boots',
      item_name: 'Brown Suede Chelsea Boots',
      category: 'shoes',
      color: 'Brown',
      formality: 7,
      sample_color: '#78350F',
      isOwned: () =>
        shoes.some(
          (s) =>
            s.name.toLowerCase().includes('chelsea') ||
            s.name.toLowerCase().includes('boot')
        ),
      whyTemplate: (t, b) =>
        `Adds rich organic texture alongside ${b} of your trousers/denim and elevates ${t} tops for cooler evenings.`,
    },
    {
      id: 'gap-charcoal-blazer',
      item_name: 'Unstructured Grey Knit Blazer',
      category: 'outerwear',
      color: 'Grey',
      formality: 8,
      sample_color: '#4B5563',
      isOwned: () =>
        outerwear.some(
          (o) =>
            o.name.toLowerCase().includes('blazer') ||
            o.name.toLowerCase().includes('sport coat')
        ),
      whyTemplate: (t, b) =>
        `Instantly upgrades ${t} shirts/tees and ${b} trousers into client-meeting and wedding-guest ensembles without rigid structure.`,
    },
    {
      id: 'gap-cream-knit',
      item_name: 'Cream Merino Crewneck Sweater',
      category: 'tops',
      color: 'Cream',
      formality: 6,
      sample_color: '#EDE6DB',
      isOwned: () =>
        tops.some(
          (t) =>
            t.name.toLowerCase().includes('sweater') ||
            t.name.toLowerCase().includes('knit') ||
            t.name.toLowerCase().includes('jumper')
        ),
      whyTemplate: (_t, b, s) =>
        `Softens dark winter silhouettes and unlocks elevated tonal layering across ${b} bottoms and ${s} pairs of shoes.`,
    },
    {
      id: 'gap-white-sneakers',
      item_name: 'White Minimalist Leather Sneakers',
      category: 'shoes',
      color: 'White',
      formality: 5,
      sample_color: '#E7E5E4',
      isOwned: () =>
        shoes.some(
          (s) =>
            s.name.toLowerCase().includes('sneaker') &&
            normalizeColor(s.color) === 'white'
        ),
      whyTemplate: (t, b) =>
        `The highest-ROI footwear staple—works with ${t} of your tops and ${b} of your bottoms year-round.`,
    },
  ];

  const gaps: WardrobeGap[] = [];

  for (const cand of candidates) {
    if (cand.isOwned()) continue;

    const compatTops = tops.filter(
      (t) => areColorsCompatible(t.color, cand.color) && Math.abs(t.formality - cand.formality) <= 3
    ).length;
    const compatBottoms = bottoms.filter(
      (b) => areColorsCompatible(b.color, cand.color) && Math.abs(b.formality - cand.formality) <= 3
    ).length;
    const compatShoes = shoes.filter(
      (s) => areColorsCompatible(s.color, cand.color) && Math.abs(s.formality - cand.formality) <= 3
    ).length;

    let outfitsUnlocked = 0;
    if (cand.category === 'outerwear') {
      outfitsUnlocked = Math.max(4, Math.min(18, compatTops * Math.max(1, Math.min(compatBottoms, 3))));
    } else if (cand.category === 'bottoms') {
      outfitsUnlocked = Math.max(4, Math.min(20, compatTops * Math.max(1, Math.min(compatShoes, 3))));
    } else if (cand.category === 'shoes') {
      outfitsUnlocked = Math.max(4, Math.min(16, compatBottoms * Math.max(1, Math.min(compatTops, 2))));
    } else {
      outfitsUnlocked = Math.max(4, Math.min(16, compatBottoms * Math.max(1, Math.min(compatShoes, 3))));
    }

    const priority: WardrobeGap['priority'] =
      outfitsUnlocked >= 12 ? 'HIGH' : outfitsUnlocked >= 8 ? 'MEDIUM' : 'LOW';

    gaps.push({
      id: cand.id,
      user_id: userId,
      item_name: cand.item_name,
      category: cand.category,
      priority,
      outfits_unlocked: outfitsUnlocked,
      compatible_tops_count: compatTops,
      compatible_shoes_count: compatShoes,
      why_recommended: cand.whyTemplate(compatTops, compatBottoms, compatShoes),
      sample_color: cand.sample_color,
      created_at: new Date().toISOString(),
    });
  }

  return gaps
    .sort((a, b) => b.outfits_unlocked - a.outfits_unlocked)
    .slice(0, 4);
}
