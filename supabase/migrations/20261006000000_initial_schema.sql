-- ==============================================================================
-- VASTYLE DATABASE SCHEMA & ROW LEVEL SECURITY
-- ==============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL DEFAULT '',
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. STYLE PROFILES
CREATE TABLE IF NOT EXISTS public.style_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
    age INT DEFAULT 27,
    height_cm INT DEFAULT 173,
    build TEXT DEFAULT 'Average',
    preferred_styles TEXT[] DEFAULT ARRAY['Smart Casual', 'Minimal', 'Casual', 'Streetwear'],
    primary_occasions TEXT[] DEFAULT ARRAY['Office', 'Casual', 'Dinner', 'Date', 'Travel'],
    style_goal TEXT DEFAULT 'Look more stylish, mature and well put together without buying unnecessary clothes.',
    preferred_colors TEXT[] DEFAULT ARRAY['Black', 'White', 'Navy', 'Beige', 'Grey', 'Olive'],
    avoid_colors TEXT[] DEFAULT ARRAY['Neon Green', 'Hot Pink', 'Bright Yellow'],
    style_score INT DEFAULT 78,
    versatility_score INT DEFAULT 82,
    color_score INT DEFAULT 74,
    fit_score INT DEFAULT 71,
    variety_score INT DEFAULT 86,
    efficiency_score INT DEFAULT 79,
    ai_insight TEXT DEFAULT 'Your wardrobe has plenty of neutral tops but could benefit from 1–2 versatile statement layers.',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
    provider TEXT NOT NULL DEFAULT 'mock',
    customer_id TEXT,
    subscription_id TEXT,
    status TEXT NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'past_due', 'canceled', 'expired')),
    plan TEXT NOT NULL DEFAULT 'pro',
    trial_start TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    trial_end TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now() + interval '7 days'),
    current_period_start TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    current_period_end TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now() + interval '7 days'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. WARDROBE ITEMS
CREATE TABLE IF NOT EXISTS public.wardrobe_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('tops', 'bottoms', 'shoes', 'outerwear', 'accessories')),
    subcategory TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL,
    secondary_color TEXT,
    pattern TEXT NOT NULL DEFAULT 'Solid',
    material TEXT,
    fit TEXT NOT NULL DEFAULT 'Regular',
    style TEXT NOT NULL DEFAULT 'Smart Casual',
    formality INT NOT NULL DEFAULT 5 CHECK (formality >= 1 AND formality <= 10),
    season TEXT[] NOT NULL DEFAULT ARRAY['All Season'],
    condition TEXT NOT NULL DEFAULT 'Good' CHECK (condition IN ('Excellent', 'Good', 'Fair', 'Worn')),
    brand TEXT,
    purchase_price NUMERIC(10, 2),
    purchase_date DATE,
    last_worn TIMESTAMPTZ,
    wear_count INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'donated', 'consignment')),
    versatility_score INT NOT NULL DEFAULT 80 CHECK (versatility_score >= 1 AND versatility_score <= 100),
    image_url TEXT NOT NULL DEFAULT '',
    ai_analysis JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. WARDROBE ITEM IMAGES
CREATE TABLE IF NOT EXISTS public.wardrobe_item_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES public.wardrobe_items(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    public_url TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. OUTFITS
CREATE TABLE IF NOT EXISTS public.outfits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    occasion TEXT NOT NULL,
    style TEXT NOT NULL,
    style_match_score INT NOT NULL DEFAULT 90,
    color_harmony_score INT NOT NULL DEFAULT 90,
    weather_suitability TEXT NOT NULL DEFAULT 'Excellent',
    explanation TEXT NOT NULL,
    is_favorite BOOLEAN NOT NULL DEFAULT false,
    is_today_pick BOOLEAN NOT NULL DEFAULT false,
    last_worn TIMESTAMPTZ,
    wear_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. OUTFIT ITEMS (Pivot)
CREATE TABLE IF NOT EXISTS public.outfit_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    outfit_id UUID NOT NULL REFERENCES public.outfits(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.wardrobe_items(id) ON DELETE CASCADE,
    layer_order INT NOT NULL DEFAULT 0,
    slot TEXT NOT NULL DEFAULT 'top',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 8. OUTFIT HISTORY
CREATE TABLE IF NOT EXISTS public.outfit_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    outfit_id UUID REFERENCES public.outfits(id) ON DELETE SET NULL,
    worn_date DATE NOT NULL DEFAULT CURRENT_DATE,
    occasion TEXT NOT NULL,
    rating INT NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 9. WARDROBE AUDITS
CREATE TABLE IF NOT EXISTS public.wardrobe_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id UUID NOT NULL REFERENCES public.wardrobe_items(id) ON DELETE CASCADE,
    audit_status TEXT NOT NULL CHECK (audit_status IN ('keep', 'review', 'replace')),
    versatility_score INT NOT NULL DEFAULT 75,
    style_compatibility_score INT NOT NULL DEFAULT 75,
    frequency_of_use TEXT NOT NULL DEFAULT 'Regular',
    outfit_combinations_count INT NOT NULL DEFAULT 10,
    reason TEXT NOT NULL,
    action_taken TEXT NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. WARDROBE GAPS
CREATE TABLE IF NOT EXISTS public.wardrobe_gaps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_name TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('HIGH', 'MEDIUM', 'LOW')),
    outfits_unlocked INT NOT NULL DEFAULT 5,
    compatible_tops_count INT NOT NULL DEFAULT 3,
    compatible_shoes_count INT NOT NULL DEFAULT 2,
    why_recommended TEXT NOT NULL,
    sample_color TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. STYLE FEEDBACK (Selfie critique)
CREATE TABLE IF NOT EXISTS public.style_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    color_coordination_score INT NOT NULL DEFAULT 85,
    fit_silhouette_score INT NOT NULL DEFAULT 85,
    proportion_score INT NOT NULL DEFAULT 85,
    occasion_suitability_score INT NOT NULL DEFAULT 85,
    footwear_score INT NOT NULL DEFAULT 85,
    accessories_score INT NOT NULL DEFAULT 85,
    one_change_recommendation TEXT NOT NULL,
    detailed_critique JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 12. FAVORITES
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL CHECK (item_type IN ('outfit', 'item', 'lesson')),
    target_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(user_id, item_type, target_id)
);

-- 13. STYLE LESSONS (Platform content)
CREATE TABLE IF NOT EXISTS public.style_lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    read_time TEXT NOT NULL DEFAULT '3 min read',
    is_daily_pick BOOLEAN NOT NULL DEFAULT false,
    concept TEXT NOT NULL,
    example_items TEXT[] DEFAULT ARRAY[]::TEXT[],
    simple_rule TEXT NOT NULL,
    challenge TEXT NOT NULL,
    quiz_question TEXT,
    quiz_options TEXT[] DEFAULT ARRAY[]::TEXT[],
    correct_option_index INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- INDEXES
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_wardrobe_items_user_id ON public.wardrobe_items(user_id);
CREATE INDEX IF NOT EXISTS idx_wardrobe_items_category ON public.wardrobe_items(category);
CREATE INDEX IF NOT EXISTS idx_wardrobe_items_status ON public.wardrobe_items(status);
CREATE INDEX IF NOT EXISTS idx_outfits_user_id ON public.outfits(user_id);
CREATE INDEX IF NOT EXISTS idx_outfit_items_outfit_id ON public.outfit_items(outfit_id);
CREATE INDEX IF NOT EXISTS idx_outfit_items_item_id ON public.outfit_items(item_id);
CREATE INDEX IF NOT EXISTS idx_outfit_history_user_id ON public.outfit_history(user_id);
CREATE INDEX IF NOT EXISTS idx_wardrobe_audits_user_id ON public.wardrobe_audits(user_id);
CREATE INDEX IF NOT EXISTS idx_wardrobe_gaps_user_id ON public.wardrobe_gaps(user_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.style_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wardrobe_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wardrobe_item_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfit_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outfit_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wardrobe_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wardrobe_gaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.style_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.style_lessons ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Policies
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- 2. Style Profiles Policies
CREATE POLICY "Users can view their own style profile"
    ON public.style_profiles FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own style profile"
    ON public.style_profiles FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own style profile"
    ON public.style_profiles FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- 3. Subscriptions Policies
CREATE POLICY "Users can view their own subscription"
    ON public.subscriptions FOR SELECT
    USING (auth.uid() = user_id);

-- Subscriptions are managed on server via service role or webhooks, but users can insert initially
CREATE POLICY "Users can insert their own subscription"
    ON public.subscriptions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- 4. Wardrobe Items Policies
CREATE POLICY "Users can view their own wardrobe items"
    ON public.wardrobe_items FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own wardrobe items"
    ON public.wardrobe_items FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own wardrobe items"
    ON public.wardrobe_items FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own wardrobe items"
    ON public.wardrobe_items FOR DELETE
    USING (auth.uid() = user_id);

-- 5. Wardrobe Item Images Policies
CREATE POLICY "Users can view their own item images"
    ON public.wardrobe_item_images FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own item images"
    ON public.wardrobe_item_images FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own item images"
    ON public.wardrobe_item_images FOR DELETE
    USING (auth.uid() = user_id);

-- 6. Outfits Policies
CREATE POLICY "Users can view their own outfits"
    ON public.outfits FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own outfits"
    ON public.outfits FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own outfits"
    ON public.outfits FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own outfits"
    ON public.outfits FOR DELETE
    USING (auth.uid() = user_id);

-- 7. Outfit Items Policies
CREATE POLICY "Users can view outfit items for their outfits"
    ON public.outfit_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.outfits
            WHERE outfits.id = outfit_items.outfit_id
            AND outfits.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert outfit items for their outfits"
    ON public.outfit_items FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.outfits
            WHERE outfits.id = outfit_items.outfit_id
            AND outfits.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete outfit items for their outfits"
    ON public.outfit_items FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.outfits
            WHERE outfits.id = outfit_items.outfit_id
            AND outfits.user_id = auth.uid()
        )
    );

-- 8. Outfit History Policies
CREATE POLICY "Users can view their own outfit history"
    ON public.outfit_history FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own outfit history"
    ON public.outfit_history FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own outfit history"
    ON public.outfit_history FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own outfit history"
    ON public.outfit_history FOR DELETE
    USING (auth.uid() = user_id);

-- 9. Wardrobe Audits Policies
CREATE POLICY "Users can view their own wardrobe audits"
    ON public.wardrobe_audits FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own wardrobe audits"
    ON public.wardrobe_audits FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own wardrobe audits"
    ON public.wardrobe_audits FOR UPDATE
    USING (auth.uid() = user_id);

-- 10. Wardrobe Gaps Policies
CREATE POLICY "Users can view their own wardrobe gaps"
    ON public.wardrobe_gaps FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own wardrobe gaps"
    ON public.wardrobe_gaps FOR ALL
    USING (auth.uid() = user_id);

-- 11. Style Feedback Policies
CREATE POLICY "Users can manage their own style feedback"
    ON public.style_feedback FOR ALL
    USING (auth.uid() = user_id);

-- 12. Favorites Policies
CREATE POLICY "Users can manage their own favorites"
    ON public.favorites FOR ALL
    USING (auth.uid() = user_id);

-- 13. Style Lessons Policies (Public Read)
CREATE POLICY "Anyone can view style lessons"
    ON public.style_lessons FOR SELECT
    USING (true);

-- ==============================================================================
-- AUTOMATIC PROFILE TRIGGER ON AUTH SIGNUP
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', 'Fashion Enthusiast'),
        COALESCE(new.raw_user_meta_data->>'avatar_url', '')
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.style_profiles (user_id)
    VALUES (new.id)
    ON CONFLICT (user_id) DO NOTHING;

    INSERT INTO public.subscriptions (user_id, status, trial_start, trial_end)
    VALUES (
        new.id,
        'trialing',
        now(),
        now() + interval '7 days'
    )
    ON CONFLICT (user_id) DO NOTHING;

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
