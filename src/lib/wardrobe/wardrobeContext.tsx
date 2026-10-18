'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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
  isAddModalOpen: boolean;
  openAddModal: () => void;
  closeAddModal: () => void;
  addItem: (itemData: Partial<WardrobeItem>) => Promise<WardrobeItem>;
  updateItem: (id: string, updates: Partial<WardrobeItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  saveOutfit: (outfit: GeneratedOutfit | Outfit | (Partial<Outfit> & { name: string; items: WardrobeItem[] })) => Promise<Outfit>;
  updateOutfit: (id: string, updates: Partial<Outfit>) => Promise<void>;
  deleteOutfit: (id: string) => Promise<void>;
  markOutfitWorn: (outfitId: string, occasion?: string, notes?: string) => Promise<void>;
  toggleFavoriteOutfit: (outfitId: string) => Promise<void>;
  updateAuditStatus: (auditId: string, action: 'kept' | 'reviewed_later' | 'marked_removal') => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  updateStyleProfile: (updates: Partial<StyleProfile>) => Promise<void>;
  resetDemoData: () => void;
}

const WardrobeContext = createContext<WardrobeContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'vastyle_v1_';

export function WardrobeProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WardrobeItem[]>(DEMO_WARDROBE_ITEMS);
  const [outfits, setOutfits] = useState<Outfit[]>(DEMO_OUTFITS);
  const [outfitHistory, setOutfitHistory] = useState<OutfitHistoryRecord[]>(DEMO_OUTFIT_HISTORY);
  const [audits, setAudits] = useState<WardrobeAuditItem[]>(DEMO_AUDIT_ITEMS);
  const [gaps] = useState<WardrobeGap[]>(DEMO_WARDROBE_GAPS);
  const [lessons] = useState<StyleLesson[]>(DEMO_STYLE_LESSONS);
  const [profile, setProfile] = useState<Profile>(DEMO_PROFILE);
  const [styleProfile, setStyleProfile] = useState<StyleProfile>(DEMO_STYLE_PROFILE);
  const [subscription, setSubscription] = useState<Subscription>(DEMO_SUBSCRIPTION);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // Safe client-side hydration: load stored state after mount to avoid SSR mismatches
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const storedItems = localStorage.getItem(`${STORAGE_KEY_PREFIX}items`);
        const storedOutfits = localStorage.getItem(`${STORAGE_KEY_PREFIX}outfits`);
        const storedHistory = localStorage.getItem(`${STORAGE_KEY_PREFIX}history`);
        const storedAudits = localStorage.getItem(`${STORAGE_KEY_PREFIX}audits`);
        const storedProfile = localStorage.getItem(`${STORAGE_KEY_PREFIX}profile`);
        const storedStyleProfile = localStorage.getItem(`${STORAGE_KEY_PREFIX}styleProfile`);
        const storedSub = localStorage.getItem(`${STORAGE_KEY_PREFIX}subscription`);

        if (storedItems) setItems(JSON.parse(storedItems));
        if (storedOutfits) setOutfits(JSON.parse(storedOutfits));
        if (storedHistory) setOutfitHistory(JSON.parse(storedHistory));
        if (storedAudits) setAudits(JSON.parse(storedAudits));
        if (storedProfile) setProfile(JSON.parse(storedProfile));
        if (storedStyleProfile) setStyleProfile(JSON.parse(storedStyleProfile));
        if (storedSub) setSubscription(JSON.parse(storedSub));
      }
    } catch {
      // Fallback gracefully to default demo state
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save changes to localStorage
  const persistState = useCallback(
    (
      newItems: WardrobeItem[],
      newOutfits: Outfit[],
      newHistory: OutfitHistoryRecord[],
      newAudits: WardrobeAuditItem[],
      newProfile?: Profile,
      newStyleProfile?: StyleProfile
    ) => {
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem(`${STORAGE_KEY_PREFIX}items`, JSON.stringify(newItems));
          localStorage.setItem(`${STORAGE_KEY_PREFIX}outfits`, JSON.stringify(newOutfits));
          localStorage.setItem(`${STORAGE_KEY_PREFIX}history`, JSON.stringify(newHistory));
          localStorage.setItem(`${STORAGE_KEY_PREFIX}audits`, JSON.stringify(newAudits));
          if (newProfile) localStorage.setItem(`${STORAGE_KEY_PREFIX}profile`, JSON.stringify(newProfile));
          if (newStyleProfile) localStorage.setItem(`${STORAGE_KEY_PREFIX}styleProfile`, JSON.stringify(newStyleProfile));
        }
      } catch {
        // Ignore storage write errors (e.g. quota limits)
      }
    },
    []
  );

  const openAddModal = useCallback(() => setIsAddModalOpen(true), []);
  const closeAddModal = useCallback(() => setIsAddModalOpen(false), []);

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
    persistState(updatedItems, outfits, outfitHistory, audits, profile, styleProfile);
    trackEvent('wardrobe_item_added', { category: newItem.category, name: newItem.name });

    return newItem;
  };

  const updateItem = async (id: string, updates: Partial<WardrobeItem>): Promise<void> => {
    const updatedItems = items.map((item) =>
      item.id === id ? { ...item, ...updates, updated_at: new Date().toISOString() } : item
    );

    // Cascade item updates to outfits containing this item
    const updatedOutfits = outfits.map((outfit) => {
      const hasItem = outfit.items?.some((i) => i.id === id);
      if (!hasItem) return outfit;
      return {
        ...outfit,
        items: (outfit.items || []).map((i) => (i.id === id ? { ...i, ...updates } : i)),
      };
    });

    // Cascade to outfit history
    const updatedHistory = outfitHistory.map((hist) => {
      if (!hist.outfit?.items?.some((i) => i.id === id)) return hist;
      return {
        ...hist,
        outfit: {
          ...hist.outfit,
          items: (hist.outfit.items || []).map((i) => (i.id === id ? { ...i, ...updates } : i)),
        },
      };
    });

    // Cascade to audits
    const updatedAudits = audits.map((audit) => {
      if (audit.item_id === id && audit.item) {
        return { ...audit, item: { ...audit.item, ...updates } };
      }
      return audit;
    });

    setItems(updatedItems);
    setOutfits(updatedOutfits);
    setOutfitHistory(updatedHistory);
    setAudits(updatedAudits);
    persistState(updatedItems, updatedOutfits, updatedHistory, updatedAudits, profile, styleProfile);
    trackEvent('wardrobe_item_updated', { itemId: id });
  };

  const deleteItem = async (id: string): Promise<void> => {
    const updatedItems = items.filter((item) => item.id !== id);

    // Remove deleted item from existing outfits
    const updatedOutfits = outfits
      .map((outfit) => ({
        ...outfit,
        items: outfit.items?.filter((i) => i.id !== id) || [],
      }))
      .filter((outfit) => (outfit.items?.length || 0) > 0);

    // Remove from audits
    const updatedAudits = audits.filter((audit) => audit.item_id !== id);

    setItems(updatedItems);
    setOutfits(updatedOutfits);
    setAudits(updatedAudits);
    persistState(updatedItems, updatedOutfits, outfitHistory, updatedAudits, profile, styleProfile);
    trackEvent('wardrobe_item_deleted', { itemId: id });
  };

  const saveOutfit = async (
    generated: GeneratedOutfit | Outfit | (Partial<Outfit> & { name: string; items: WardrobeItem[] })
  ): Promise<Outfit> => {
    const rawId = 'id' in generated && generated.id ? generated.id : `outfit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newOutfit: Outfit = {
      id: rawId.startsWith('gen_') ? `outfit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` : rawId,
      user_id: profile.id || DEMO_USER_ID,
      name: generated.name,
      occasion: generated.occasion || 'Smart Casual',
      style: generated.style || 'Smart Casual',
      style_match_score:
        'styleMatchScore' in generated
          ? (generated as GeneratedOutfit).styleMatchScore
          : 'style_match_score' in generated && typeof generated.style_match_score === 'number'
          ? generated.style_match_score
          : 90,
      color_harmony_score:
        'colorHarmonyScore' in generated
          ? (generated as GeneratedOutfit).colorHarmonyScore
          : 'color_harmony_score' in generated && typeof generated.color_harmony_score === 'number'
          ? generated.color_harmony_score
          : 90,
      weather_suitability:
        'weatherSuitability' in generated
          ? (generated as GeneratedOutfit).weatherSuitability
          : 'weather_suitability' in generated && typeof generated.weather_suitability === 'string'
          ? generated.weather_suitability
          : 'Suitable',
      explanation: generated.explanation || 'Curated outfit tailored to your wardrobe.',
      is_favorite: 'is_favorite' in generated && typeof generated.is_favorite === 'boolean' ? generated.is_favorite : false,
      is_today_pick: false,
      last_worn: 'last_worn' in generated ? generated.last_worn : null,
      wear_count: 'wear_count' in generated && typeof generated.wear_count === 'number' ? generated.wear_count : 0,
      items: generated.items,
      created_at: new Date().toISOString(),
    };

    const updatedOutfits = [newOutfit, ...outfits.filter((o) => o.id !== newOutfit.id)];
    setOutfits(updatedOutfits);
    persistState(items, updatedOutfits, outfitHistory, audits, profile, styleProfile);
    trackEvent('outfit_saved', { outfitId: newOutfit.id });
    return newOutfit;
  };

  const updateOutfit = async (id: string, updates: Partial<Outfit>): Promise<void> => {
    const updatedOutfits = outfits.map((o) =>
      o.id === id ? { ...o, ...updates } : o
    );
    setOutfits(updatedOutfits);
    persistState(items, updatedOutfits, outfitHistory, audits, profile, styleProfile);
    trackEvent('outfit_updated', { outfitId: id });
  };

  const deleteOutfit = async (id: string): Promise<void> => {
    const updatedOutfits = outfits.filter((o) => o.id !== id);
    setOutfits(updatedOutfits);
    persistState(items, updatedOutfits, outfitHistory, audits, profile, styleProfile);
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
    persistState(updatedItems, updatedOutfits, updatedHistory, audits, profile, styleProfile);
    trackEvent('outfit_worn', { outfitId });
  };

  const toggleFavoriteOutfit = async (outfitId: string): Promise<void> => {
    const updatedOutfits = outfits.map((o) =>
      o.id === outfitId ? { ...o, is_favorite: !o.is_favorite } : o
    );
    setOutfits(updatedOutfits);
    persistState(items, updatedOutfits, outfitHistory, audits, profile, styleProfile);
  };

  const updateAuditStatus = async (
    auditId: string,
    action: 'kept' | 'reviewed_later' | 'marked_removal'
  ): Promise<void> => {
    const updatedAudits = audits.map((a) =>
      a.id === auditId ? { ...a, action_taken: action, updated_at: new Date().toISOString() } : a
    );
    setAudits(updatedAudits);
    persistState(items, outfits, outfitHistory, updatedAudits, profile, styleProfile);
    trackEvent('audit_completed', { auditId, action });
  };

  const updateProfile = async (updates: Partial<Profile>): Promise<void> => {
    const updatedProfile = { ...profile, ...updates, updated_at: new Date().toISOString() };
    setProfile(updatedProfile);
    persistState(items, outfits, outfitHistory, audits, updatedProfile, styleProfile);
    trackEvent('profile_updated', { userId: updatedProfile.id });
  };

  const updateStyleProfile = async (updates: Partial<StyleProfile>): Promise<void> => {
    const updatedStyleProfile = { ...styleProfile, ...updates, updated_at: new Date().toISOString() };
    setStyleProfile(updatedStyleProfile);
    persistState(items, outfits, outfitHistory, audits, profile, updatedStyleProfile);
    trackEvent('style_profile_updated', { userId: profile.id });
  };

  const resetDemoData = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}items`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}outfits`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}history`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}audits`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}profile`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}styleProfile`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}subscription`);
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
        isAddModalOpen,
        openAddModal,
        closeAddModal,
        addItem,
        updateItem,
        deleteItem,
        saveOutfit,
        updateOutfit,
        deleteOutfit,
        markOutfitWorn,
        toggleFavoriteOutfit,
        updateAuditStatus,
        updateProfile,
        updateStyleProfile,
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
