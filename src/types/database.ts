// Database and entity types for VASTYLE

export type WardrobeCategory = 'tops' | 'bottoms' | 'shoes' | 'outerwear' | 'accessories';

export type ClothingCondition = 'Excellent' | 'Good' | 'Fair' | 'Worn';

export type WardrobeItemStatus = 'active' | 'archived' | 'donated' | 'consignment';

export type AuditStatus = 'keep' | 'review' | 'replace';

export type GapPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string | null;
  avatar_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface StyleProfile {
  id: string;
  user_id: string;
  age: number;
  height_cm: number;
  build: string;
  preferred_styles: string[];
  primary_occasions: string[];
  style_goal: string;
  preferred_colors: string[];
  avoid_colors: string[];
  style_score: number;
  versatility_score: number;
  color_score: number;
  fit_score: number;
  variety_score: number;
  efficiency_score: number;
  ai_insight: string;
  created_at?: string;
  updated_at?: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  provider: string;
  customer_id?: string | null;
  subscription_id?: string | null;
  status: SubscriptionStatus;
  plan: string;
  trial_start: string;
  trial_end: string;
  current_period_start: string;
  current_period_end: string;
  created_at?: string;
  updated_at?: string;
}

export interface WardrobeItem {
  id: string;
  user_id: string;
  name: string;
  category: WardrobeCategory;
  subcategory: string;
  color: string;
  secondary_color?: string | null;
  pattern: string;
  material?: string | null;
  fit: string;
  style: string;
  formality: number; // 1-10
  season: string[];
  condition: ClothingCondition;
  brand?: string | null;
  purchase_price?: number | null;
  purchase_date?: string | null;
  last_worn?: string | null;
  wear_count: number;
  status: WardrobeItemStatus;
  versatility_score: number; // 1-100
  image_url: string | null;
  ai_analysis?: {
    dominant_color_hex?: string;
    detected_features?: string[];
    styling_tips?: string;
    formality_label?: string;
  } | null;
  created_at?: string;
  updated_at?: string;
}

export interface Outfit {
  id: string;
  user_id: string;
  name: string;
  occasion: string;
  style: string;
  style_match_score: number;
  color_harmony_score: number;
  weather_suitability: string;
  explanation: string;
  is_favorite: boolean;
  is_today_pick: boolean;
  last_worn?: string | null;
  wear_count: number;
  items?: WardrobeItem[];
  created_at?: string;
  updated_at?: string;
}

export interface OutfitItemPivot {
  id: string;
  outfit_id: string;
  item_id: string;
  layer_order: number;
  slot: string;
  created_at?: string;
  item?: WardrobeItem;
}

export interface OutfitHistoryRecord {
  id: string;
  user_id: string;
  outfit_id?: string | null;
  worn_date: string;
  occasion: string;
  rating: number;
  notes?: string | null;
  outfit?: Outfit;
  created_at?: string;
}

export interface WardrobeAuditItem {
  id: string;
  user_id: string;
  item_id: string;
  item?: WardrobeItem;
  audit_status: AuditStatus;
  versatility_score: number;
  style_compatibility_score: number;
  frequency_of_use: string;
  outfit_combinations_count: number;
  reason: string;
  action_taken: 'pending' | 'kept' | 'reviewed_later' | 'marked_removal';
  created_at?: string;
  updated_at?: string;
}

export interface WardrobeGap {
  id: string;
  user_id: string;
  item_name: string;
  category: WardrobeCategory;
  priority: GapPriority;
  outfits_unlocked: number;
  compatible_tops_count: number;
  compatible_shoes_count: number;
  why_recommended: string;
  sample_color: string;
  created_at?: string;
}

export interface StyleFeedbackCritique {
  id: string;
  user_id: string;
  image_url: string;
  color_coordination_score: number;
  fit_silhouette_score: number;
  proportion_score: number;
  occasion_suitability_score: number;
  footwear_score: number;
  accessories_score: number;
  one_change_recommendation: string;
  detailed_critique: {
    strengths: string[];
    weaknesses: string[];
    palette_feedback: string;
    silhouette_tip: string;
  };
  created_at?: string;
}

export interface StyleLesson {
  id: string;
  title: string;
  slug: string;
  category: string;
  read_time: string;
  is_daily_pick: boolean;
  concept: string;
  example_items: string[];
  simple_rule: string;
  challenge: string;
  quiz_question?: string;
  quiz_options?: string[];
  correct_option_index?: number;
  created_at?: string;
}
