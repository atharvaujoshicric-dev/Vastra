'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  WardrobeItem,
  Outfit,
  OutfitHistoryRecord,
  WardrobeAuditItem,
  WardrobeGap,
  StyleLesson,
  Profile,
  StyleProfile,
  Subscription,
  GeneratedOutfit,
} from '@/types';
import {
  DEMO_PROFILE,
  DEMO_STYLE_PROFILE,
  DEMO_SUBSCRIPTION,
  DEMO_WARDROBE_ITEMS,
  DEMO_OUTFITS,
  DEMO_OUTFIT_HISTORY,
  DEMO_AUDIT_ITEMS,
  DEMO_WARDROBE_GAPS,
  DEMO_STYLE_LESSONS,
  DEMO_USER_ID,
} from './sampleData';
import { trackEvent } from '@/lib/analytics/events';

interface WardrobeContextType {
  items: WardrobeItem[];
  outfits: Outfit[];
  outfitHistory: OutfitHistoryRecord[];
  audits: WardrobeAuditItem[];
  gaps: WardrobeGap[];
  lessons: StyleLesson[];
  profile: Profile;
  styleProfile: StyleProfile;
  subscription: Subscription;
  isLoading: boolean;
  addItem: (itemData: Partial<WardrobeItem>) => Promise<WardrobeItem>;
  updateItem: (id: string, updates: Partial<WardrobeItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  saveOutfit: (outfit: GeneratedOutfit | Outfit) => Promise<Outfit>;
  deleteOutfit: (id: string) => Promise<void>;
  markOutfitWorn: (outfitId: string, occasion?: string, notes?: string) => Promise<void>;
  toggleFavoriteOutfit: (outfitId: string) => Promise<void>;
  updateAuditStatus: (auditId: string, action: 'kept' | 'reviewed_later' | 'marked_removal') => Promise<void>;
  resetDemoData: () => void;
}

const WardrobeContext = createContext<WardrobeContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'vastyle_v1_';

function getInitialStoredState<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(`${STORAGE_KEY_PREFIX}${key}`);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

export function WardrobeProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WardrobeItem[]>(() =>
    getInitialStoredState('items', DEMO_WARDROBE_ITEMS)
  );
  const [outfits, setOutfits] = useState<Outfit[]>(() =>
    getInitialStoredState('outfits', DEMO_OUTFITS)
  );
  const [outfitHistory, setOutfitHistory] = useState<OutfitHistoryRecord[]>(() =>
    getInitialStoredState('history', DEMO_OUTFIT_HISTORY)
  );
  const [audits, setAudits] = useState<WardrobeAuditItem[]>(() =>
    getInitialStoredState('audits', DEMO_AUDIT_ITEMS)
  );
  const [gaps] = useState<WardrobeGap[]>(DEMO_WARDROBE_GAPS);
  const [lessons] = useState<StyleLesson[]>(DEMO_STYLE_LESSONS);
  const [profile, setProfile] = useState<Profile>(() =>
    getInitialStoredState('profile', DEMO_PROFILE)
  );
  const [styleProfile, setStyleProfile] = useState<StyleProfile>(DEMO_STYLE_PROFILE);
  const [subscription, setSubscription] = useState<Subscription>(DEMO_SUBSCRIPTION);
  const [isLoading] = useState<boolean>(false);

  // Save changes to localStorage
  const persistState = useCallback(
    (newItems: WardrobeItem[], newOutfits: Outfit[], newHistory: OutfitHistoryRecord[], newAudits: WardrobeAuditItem[]) => {
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem(`${STORAGE_KEY_PREFIX}items`, JSON.stringify(newItems));
          localStorage.setItem(`${STORAGE_KEY_PREFIX}outfits`, JSON.stringify(newOutfits));
          localStorage.setItem(`${STORAGE_KEY_PREFIX}history`, JSON.stringify(newHistory));
          localStorage.setItem(`${STORAGE_KEY_PREFIX}audits`, JSON.stringify(newAudits));
        }
      } catch {
        // Ignore storage errors
      }
    },
    []
  );

  const addItem = async (itemData: Partial<WardrobeItem>): Promise<WardrobeItem> => {
    const newItem: WardrobeItem = {
      id: `item-custom-${Date.now()}`,
      user_id: profile.id || DEMO_USER_ID,
      name: itemData.name || 'Untitled Garment',
      category: itemData.category || 'tops',
      subcategory: itemData.subcategory || '',
      color: itemData.color || 'White',
      secondary_color: itemData.secondary_color || null,
      pattern: itemData.pattern || 'Solid',
      material: itemData.material || 'Cotton',
      fit: itemData.fit || 'Regular',
      style: itemData.style || 'Smart Casual',
      formality: itemData.formality ?? 6,
      season: itemData.season || ['All Season'],
      condition: itemData.condition || 'Excellent',
      brand: itemData.brand || '',
      purchase_price: itemData.purchase_price ?? null,
      purchase_date: itemData.purchase_date || new Date().toISOString().split('T')[0],
      last_worn: null,
      wear_count: 0,
      status: 'active',
      versatility_score: itemData.versatility_score ?? 85,
      image_url: itemData.image_url || '',
      ai_analysis: itemData.ai_analysis || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const updatedItems = [newItem, ...items];
    setItems(updatedItems);
    persistState(updatedItems, outfits, outfitHistory, audits);
    trackEvent('wardrobe_item_added', { category: newItem.category, name: newItem.name });

    return newItem;
  };

  const updateItem = async (id: string, updates: Partial<WardrobeItem>): Promise<void> => {
    const updatedItems = items.map((item) =>
      item.id === id ? { ...item, ...updates, updated_at: new Date().toISOString() } : item
    );
    setItems(updatedItems);
    persistState(updatedItems, outfits, outfitHistory, audits);
    trackEvent('wardrobe_item_updated', { itemId: id });
  };

  const deleteItem = async (id: string): Promise<void> => {
    const updatedItems = items.filter((item) => item.id !== id);
    setItems(updatedItems);
    persistState(updatedItems, outfits, outfitHistory, audits);
    trackEvent('wardrobe_item_deleted', { itemId: id });
  };

  const saveOutfit = async (generated: GeneratedOutfit | Outfit): Promise<Outfit> => {
    const newOutfit: Outfit = {
      id: generated.id.startsWith('gen_') ? `outfit-${Date.now()}` : generated.id,
      user_id: profile.id || DEMO_USER_ID,
      name: generated.name,
      occasion: generated.occasion,
      style: generated.style,
      style_match_score:
        'styleMatchScore' in generated ? generated.styleMatchScore : generated.style_match_score,
      color_harmony_score:
        'colorHarmonyScore' in generated ? generated.colorHarmonyScore : generated.color_harmony_score,
      weather_suitability:
        'weatherSuitability' in generated ? generated.weatherSuitability : generated.weather_suitability,
      explanation: generated.explanation,
      is_favorite: 'is_favorite' in generated ? generated.is_favorite : true,
      is_today_pick: false,
      last_worn: null,
      wear_count: 0,
      items: generated.items,
      created_at: new Date().toISOString(),
    };

    const updatedOutfits = [newOutfit, ...outfits.filter((o) => o.id !== newOutfit.id)];
    setOutfits(updatedOutfits);
    persistState(items, updatedOutfits, outfitHistory, audits);
    trackEvent('outfit_saved', { outfitId: newOutfit.id });
    return newOutfit;
  };

  const deleteOutfit = async (id: string): Promise<void> => {
    const updatedOutfits = outfits.filter((o) => o.id !== id);
    setOutfits(updatedOutfits);
    persistState(items, updatedOutfits, outfitHistory, audits);
  };

  const markOutfitWorn = async (outfitId: string, occasion?: string, notes?: string): Promise<void> => {
    const targetOutfit = outfits.find((o) => o.id === outfitId);
    const nowIso = new Date().toISOString();
    const todayDate = nowIso.split('T')[0];

    const updatedOutfits = outfits.map((o) =>
      o.id === outfitId
        ? {
            ...o,
            last_worn: nowIso,
            wear_count: (o.wear_count || 0) + 1,
            is_today_pick: true,
          }
        : { ...o, is_today_pick: false }
    );

    // Update wear count and last_worn on all items included in this outfit
    const itemIds = new Set(targetOutfit?.items?.map((i) => i.id) || []);
    const updatedItems = items.map((item) => {
      if (itemIds.has(item.id)) {
        return {
          ...item,
          last_worn: nowIso,
          wear_count: (item.wear_count || 0) + 1,
        };
      }
      return item;
    });

    const newHistoryRecord: OutfitHistoryRecord = {
      id: `hist-${Date.now()}`,
      user_id: profile.id || DEMO_USER_ID,
      outfit_id: outfitId,
      worn_date: todayDate,
      occasion: occasion || targetOutfit?.occasion || 'Daily Wear',
      rating: 5,
      notes: notes || 'Worn today with confidence.',
      outfit: targetOutfit,
      created_at: nowIso,
    };

    const updatedHistory = [newHistoryRecord, ...outfitHistory];

    setOutfits(updatedOutfits);
    setItems(updatedItems);
    setOutfitHistory(updatedHistory);
    persistState(updatedItems, updatedOutfits, updatedHistory, audits);
    trackEvent('outfit_worn', { outfitId });
  };

  const toggleFavoriteOutfit = async (outfitId: string): Promise<void> => {
    const updatedOutfits = outfits.map((o) =>
      o.id === outfitId ? { ...o, is_favorite: !o.is_favorite } : o
    );
    setOutfits(updatedOutfits);
    persistState(items, updatedOutfits, outfitHistory, audits);
  };

  const updateAuditStatus = async (
    auditId: string,
    action: 'kept' | 'reviewed_later' | 'marked_removal'
  ): Promise<void> => {
    const updatedAudits = audits.map((a) =>
      a.id === auditId ? { ...a, action_taken: action, updated_at: new Date().toISOString() } : a
    );
    setAudits(updatedAudits);
    persistState(items, outfits, outfitHistory, updatedAudits);
    trackEvent('audit_completed', { auditId, action });
  };

  const resetDemoData = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}items`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}outfits`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}history`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}audits`);
    }
    setItems(DEMO_WARDROBE_ITEMS);
    setOutfits(DEMO_OUTFITS);
    setOutfitHistory(DEMO_OUTFIT_HISTORY);
    setAudits(DEMO_AUDIT_ITEMS);
    setProfile(DEMO_PROFILE);
    setStyleProfile(DEMO_STYLE_PROFILE);
    setSubscription(DEMO_SUBSCRIPTION);
  };

  return (
    <WardrobeContext.Provider
      value={{
        items,
        outfits,
        outfitHistory,
        audits,
        gaps,
        lessons,
        profile,
        styleProfile,
        subscription,
        isLoading,
        addItem,
        updateItem,
        deleteItem,
        saveOutfit,
        deleteOutfit,
        markOutfitWorn,
        toggleFavoriteOutfit,
        updateAuditStatus,
        resetDemoData,
      }}
    >
      {children}
    </WardrobeContext.Provider>
  );
}

export function useWardrobe() {
  const context = useContext(WardrobeContext);
  if (!context) {
    throw new Error('useWardrobe must be used within a WardrobeProvider');
  }
  return context;
}
