'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
  DEMO_STYLE_LESSONS,
  DEMO_USER_ID,
} from './sampleData';
import { analyzeWardrobeGaps, calculateWardrobeHealth } from '@/lib/ai/stylist';
import { trackEvent } from '@/lib/analytics/events';
import { useAuth } from '@/lib/auth/authContext';
import { useToast } from '@/components/ui/toast';

interface WardrobeContextType {
  items: WardrobeItem[];
  outfits: Outfit[];
  outfitHistory: OutfitHistoryRecord[];
  audits: WardrobeAuditItem[];
  gaps: WardrobeGap[];
  lessons: StyleLesson[];
  completedLessonIds: string[];
  toggleLessonComplete: (lessonId: string) => void;
  weeklyPlan: Record<string, string>;
  assignOutfitToDay: (day: string, outfitId: string | null) => void;
  autoFillWeeklyPlan: () => void;
  clearWeeklyPlan: () => void;
  activeRotationPct: number;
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
  const { updateUserMetadata } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState<WardrobeItem[]>(DEMO_WARDROBE_ITEMS);
  const [outfits, setOutfits] = useState<Outfit[]>(DEMO_OUTFITS);
  const [outfitHistory, setOutfitHistory] = useState<OutfitHistoryRecord[]>(DEMO_OUTFIT_HISTORY);
  const [audits, setAudits] = useState<WardrobeAuditItem[]>(DEMO_AUDIT_ITEMS);
  const [lessons] = useState<StyleLesson[]>(DEMO_STYLE_LESSONS);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [weeklyPlan, setWeeklyPlan] = useState<Record<string, string>>({});
  const [profile, setProfile] = useState<Profile>(DEMO_PROFILE);
  const [rawStyleProfile, setRawStyleProfile] = useState<StyleProfile>(DEMO_STYLE_PROFILE);
  const [subscription, setSubscription] = useState<Subscription>(DEMO_SUBSCRIPTION);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  const hasHydratedRef = useRef(false);
  const quotaWarnedRef = useRef(false);
  const outfitsRef = useRef<Outfit[]>(outfits);

  useEffect(() => {
    outfitsRef.current = outfits;
  }, [outfits]);

  // Safe client-side hydration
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
        const storedLessons = localStorage.getItem(`${STORAGE_KEY_PREFIX}completedLessons`);
        const storedWeeklyPlan = localStorage.getItem(`${STORAGE_KEY_PREFIX}weeklyPlan`);

        if (storedItems) setItems(JSON.parse(storedItems));
        if (storedOutfits) setOutfits(JSON.parse(storedOutfits));
        if (storedHistory) setOutfitHistory(JSON.parse(storedHistory));
        if (storedAudits) setAudits(JSON.parse(storedAudits));
        if (storedProfile) setProfile(JSON.parse(storedProfile));
        if (storedStyleProfile) setRawStyleProfile(JSON.parse(storedStyleProfile));
        if (storedSub) setSubscription(JSON.parse(storedSub));
        if (storedLessons) setCompletedLessonIds(JSON.parse(storedLessons));
        if (storedWeeklyPlan) setWeeklyPlan(JSON.parse(storedWeeklyPlan));
      }
    } catch {
      // Fallback gracefully to default data
    } finally {
      hasHydratedRef.current = true;
      setIsLoading(false);
    }
  }, []);

  // Single authoritative persistence effect after hydration so concurrent updates never overwrite each other
  useEffect(() => {
    if (!hasHydratedRef.current || typeof window === 'undefined') return;
    try {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}items`, JSON.stringify(items));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}outfits`, JSON.stringify(outfits));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}history`, JSON.stringify(outfitHistory));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}audits`, JSON.stringify(audits));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}profile`, JSON.stringify(profile));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}styleProfile`, JSON.stringify(rawStyleProfile));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}subscription`, JSON.stringify(subscription));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}completedLessons`, JSON.stringify(completedLessonIds));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}weeklyPlan`, JSON.stringify(weeklyPlan));
      quotaWarnedRef.current = false;
    } catch {
      if (!quotaWarnedRef.current) {
        quotaWarnedRef.current = true;
        showToast(
          'Browser storage is nearly full. Newer photos may not persist across reloads.',
          'error'
        );
      }
    }
  }, [items, outfits, outfitHistory, audits, profile, rawStyleProfile, subscription, completedLessonIds, weeklyPlan, showToast]);

  // Dynamically computed wardrobe health & gaps derived from real owned items
  const wardrobeHealth = useMemo(() => calculateWardrobeHealth(items), [items]);
  const gaps = useMemo(() => analyzeWardrobeGaps(items), [items]);

  const styleProfile: StyleProfile = useMemo(
    () => ({
      ...rawStyleProfile,
      style_score: wardrobeHealth.styleScore,
      versatility_score: wardrobeHealth.versatilityScore,
      color_score: wardrobeHealth.colorScore,
      fit_score: wardrobeHealth.fitScore,
      variety_score: wardrobeHealth.varietyScore,
      efficiency_score: wardrobeHealth.efficiencyScore,
      ai_insight: wardrobeHealth.aiInsight,
    }),
    [rawStyleProfile, wardrobeHealth]
  );

  const openAddModal = useCallback(() => setIsAddModalOpen(true), []);
  const closeAddModal = useCallback(() => setIsAddModalOpen(false), []);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    setCompletedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  }, []);

  const assignOutfitToDay = useCallback((day: string, outfitId: string | null) => {
    setWeeklyPlan((prev) => {
      const next = { ...prev };
      if (!outfitId) {
        delete next[day];
      } else {
        next[day] = outfitId;
      }
      return next;
    });
  }, []);

  const autoFillWeeklyPlan = useCallback(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const pool = outfitsRef.current;
    if (pool.length === 0) {
      showToast('Save at least one outfit before auto-filling your week.', 'info');
      return;
    }
    const next: Record<string, string> = {};
    days.forEach((day, idx) => {
      next[day] = pool[idx % pool.length].id;
    });
    setWeeklyPlan(next);
    showToast('Weekly lookbook filled across Monday–Sunday!', 'success');
  }, [showToast]);

  const clearWeeklyPlan = useCallback(() => {
    setWeeklyPlan({});
    showToast('Cleared weekly outfit plan.', 'info');
  }, [showToast]);

  const addItem = useCallback(async (itemData: Partial<WardrobeItem>): Promise<WardrobeItem> => {
    const newItem: WardrobeItem = {
      id: `item-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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

    setItems((prev) => [newItem, ...prev]);
    trackEvent('wardrobe_item_added', { category: newItem.category, name: newItem.name });
    return newItem;
  }, [profile.id]);

  const updateItem = useCallback(async (id: string, updates: Partial<WardrobeItem>): Promise<void> => {
    const nowIso = new Date().toISOString();

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates, updated_at: nowIso } : item))
    );

    setOutfits((prev) =>
      prev.map((outfit) => {
        if (!outfit.items?.some((i) => i.id === id)) return outfit;
        return {
          ...outfit,
          items: (outfit.items || []).map((i) => (i.id === id ? { ...i, ...updates } : i)),
        };
      })
    );

    setOutfitHistory((prev) =>
      prev.map((hist) => {
        if (!hist.outfit?.items?.some((i) => i.id === id)) return hist;
        return {
          ...hist,
          outfit: {
            ...hist.outfit,
            items: (hist.outfit.items || []).map((i) => (i.id === id ? { ...i, ...updates } : i)),
          },
        };
      })
    );

    setAudits((prev) =>
      prev.map((audit) =>
        audit.item_id === id && audit.item ? { ...audit, item: { ...audit.item, ...updates } } : audit
      )
    );

    trackEvent('wardrobe_item_updated', { itemId: id });
  }, []);

  const deleteItem = useCallback(async (id: string): Promise<void> => {
    setItems((prev) => prev.filter((item) => item.id !== id));

    setOutfits((prev) =>
      prev
        .map((outfit) => ({
          ...outfit,
          items: outfit.items?.filter((i) => i.id !== id) || [],
        }))
        .filter((outfit) => (outfit.items?.length || 0) > 0)
    );

    setAudits((prev) => prev.filter((audit) => audit.item_id !== id));
    trackEvent('wardrobe_item_deleted', { itemId: id });
  }, []);

  const saveOutfit = useCallback(
    async (
      generated: GeneratedOutfit | Outfit | (Partial<Outfit> & { name: string; items: WardrobeItem[] })
    ): Promise<Outfit> => {
      const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const rawId = 'id' in generated && generated.id ? generated.id : `outfit-${uniqueSuffix}`;
      const newOutfit: Outfit = {
        id: rawId.startsWith('gen_') ? `outfit-${uniqueSuffix}` : rawId,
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

      setOutfits((prev) => {
        const next = [newOutfit, ...prev.filter((o) => o.id !== newOutfit.id)];
        outfitsRef.current = next;
        return next;
      });
      trackEvent('outfit_saved', { outfitId: newOutfit.id });
      return newOutfit;
    },
    [profile.id]
  );

  const updateOutfit = useCallback(async (id: string, updates: Partial<Outfit>): Promise<void> => {
    setOutfits((prev) => prev.map((o) => (o.id === id ? { ...o, ...updates } : o)));
    trackEvent('outfit_updated', { outfitId: id });
  }, []);

  const deleteOutfit = useCallback(async (id: string): Promise<void> => {
    setOutfits((prev) => prev.filter((o) => o.id !== id));
    setWeeklyPlan((prev) => {
      const next: Record<string, string> = {};
      for (const [day, outfitId] of Object.entries(prev)) {
        if (outfitId !== id) next[day] = outfitId;
      }
      return next;
    });
  }, []);

  const markOutfitWorn = useCallback(
    async (outfitId: string, occasion?: string, notes?: string): Promise<void> => {
      const targetOutfit = outfitsRef.current.find((o) => o.id === outfitId);
      const nowIso = new Date().toISOString();
      const todayDate = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;

      const updatedTargetSnapshot: Outfit | undefined = targetOutfit
        ? {
            ...targetOutfit,
            last_worn: nowIso,
            wear_count: (targetOutfit.wear_count || 0) + 1,
            is_today_pick: true,
          }
        : undefined;

      setOutfits((prev) =>
        prev.map((o) =>
          o.id === outfitId
            ? {
                ...o,
                last_worn: nowIso,
                wear_count: (o.wear_count || 0) + 1,
                is_today_pick: true,
              }
            : { ...o, is_today_pick: false }
        )
      );

      const itemIds = new Set(targetOutfit?.items?.map((i) => i.id) || []);
      if (itemIds.size > 0) {
        setItems((prev) =>
          prev.map((item) =>
            itemIds.has(item.id)
              ? {
                  ...item,
                  last_worn: nowIso,
                  wear_count: (item.wear_count || 0) + 1,
                }
              : item
          )
        );
      }

      const newHistoryRecord: OutfitHistoryRecord = {
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: profile.id || DEMO_USER_ID,
        outfit_id: outfitId,
        worn_date: todayDate,
        occasion: occasion || targetOutfit?.occasion || 'Daily Wear',
        rating: 5,
        notes: notes || 'Worn today with confidence.',
        outfit: updatedTargetSnapshot,
        created_at: nowIso,
      };

      setOutfitHistory((prev) => [newHistoryRecord, ...prev]);
      trackEvent('outfit_worn', { outfitId });
    },
    [profile.id]
  );

  const toggleFavoriteOutfit = useCallback(async (outfitId: string): Promise<void> => {
    setOutfits((prev) =>
      prev.map((o) => (o.id === outfitId ? { ...o, is_favorite: !o.is_favorite } : o))
    );
  }, []);

  const updateAuditStatus = useCallback(
    async (auditId: string, action: 'kept' | 'reviewed_later' | 'marked_removal'): Promise<void> => {
      setAudits((prev) =>
        prev.map((a) =>
          a.id === auditId ? { ...a, action_taken: action, updated_at: new Date().toISOString() } : a
        )
      );
      trackEvent('audit_completed', { auditId, action });
    },
    []
  );

  const updateProfile = useCallback(
    async (updates: Partial<Profile>): Promise<void> => {
      setProfile((prev) => ({ ...prev, ...updates, updated_at: new Date().toISOString() }));
      if (updates.full_name !== undefined || updates.phone_number !== undefined) {
        updateUserMetadata({
          ...(updates.full_name !== undefined ? { full_name: updates.full_name } : {}),
          ...(updates.phone_number !== undefined ? { phone_number: updates.phone_number ?? undefined } : {}),
        });
      }
      trackEvent('profile_updated', { userId: profile.id });
    },
    [profile.id, updateUserMetadata]
  );

  const updateStyleProfile = useCallback(
    async (updates: Partial<StyleProfile>): Promise<void> => {
      setRawStyleProfile((prev) => ({ ...prev, ...updates, updated_at: new Date().toISOString() }));
      trackEvent('style_profile_updated', { userId: profile.id });
    },
    [profile.id]
  );

  const resetDemoData = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}items`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}outfits`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}history`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}audits`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}profile`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}styleProfile`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}subscription`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}completedLessons`);
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}weeklyPlan`);
    }
    setItems(DEMO_WARDROBE_ITEMS);
    setOutfits(DEMO_OUTFITS);
    setOutfitHistory(DEMO_OUTFIT_HISTORY);
    setAudits(DEMO_AUDIT_ITEMS);
    setProfile(DEMO_PROFILE);
    setRawStyleProfile(DEMO_STYLE_PROFILE);
    setSubscription(DEMO_SUBSCRIPTION);
    setCompletedLessonIds([]);
    setWeeklyPlan({});
    showToast('Wardrobe data reset to default studio collection.', 'info');
  }, [showToast]);

  return (
    <WardrobeContext.Provider
      value={{
        items,
        outfits,
        outfitHistory,
        audits,
        gaps,
        lessons,
        completedLessonIds,
        toggleLessonComplete,
        weeklyPlan,
        assignOutfitToDay,
        autoFillWeeklyPlan,
        clearWeeklyPlan,
        activeRotationPct: wardrobeHealth.activeRotationPct,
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
