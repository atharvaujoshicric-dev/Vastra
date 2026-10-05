import { WardrobeCategory, ClothingCondition } from '@/types';

export interface VisionDetectionResult {
  detectedName: string;
  category: WardrobeCategory;
  subcategory: string;
  color: string;
  secondaryColor?: string | null;
  pattern: string;
  material: string;
  fit: string;
  style: string;
  formality: number; // 1-10
  versatilityScore: number; // 1-100
  season: string[];
  suggestedCondition: ClothingCondition;
  stylingTips: string;
  dominantColorHex: string;
}

export interface OutfitScoreBreakdown {
  totalScore: number;
  colorHarmony: number;
  occasionMatch: number;
  styleMatch: number;
  versatility: number;
  fitCompatibility: number;
  weatherSuitability: number;
}
