export * from './database';

export interface WardrobeFilterOptions {
  category?: string;
  color?: string;
  style?: string;
  fit?: string;
  season?: string;
  formality?: number;
  condition?: string;
  status?: string;
  search?: string;
  sortBy?: 'recent' | 'wear_count' | 'least_worn' | 'versatility' | 'name';
}

export interface StylistRequest {
  occasion: string;
  style: string;
  weather?: string;
  colorPreference?: string;
  formality?: number;
  comfortLevel?: number;
  experimentLevel?: number;
}

export interface GeneratedOutfit {
  id: string;
  name: string;
  items: import('./database').WardrobeItem[];
  styleMatchScore: number;
  colorHarmonyScore: number;
  weatherSuitability: string;
  explanation: string;
  occasion: string;
  style: string;
  whyItWorks: string;
  composition: {
    top?: import('./database').WardrobeItem;
    bottom?: import('./database').WardrobeItem;
    shoes?: import('./database').WardrobeItem;
    outerwear?: import('./database').WardrobeItem;
    accessories?: import('./database').WardrobeItem[];
  };
}
