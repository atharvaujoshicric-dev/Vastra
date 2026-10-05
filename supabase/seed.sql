-- ==============================================================================
-- VASTYLE SQL SEED SCRIPT (supabase/seed.sql)
-- Idempotent initial seed for demo user and wardrobe dataset
-- ==============================================================================

-- 1. Create Demo User Auth (or link to existing)
-- UUID for Atharva: e99e4159-8308-4268-907f-vastyleuser01
DO $$
DECLARE
    demo_uid UUID := 'e99e4159-8308-4268-907f-vastyleuser01';
BEGIN
    -- Insert demo user profile
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        demo_uid,
        'demo@vastyle.app',
        'Atharva',
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        avatar_url = EXCLUDED.avatar_url;

    -- Insert Style Profile
    INSERT INTO public.style_profiles (
        user_id, age, height_cm, build, preferred_styles, primary_occasions,
        style_goal, preferred_colors, avoid_colors, style_score, versatility_score,
        color_score, fit_score, variety_score, efficiency_score, ai_insight
    )
    VALUES (
        demo_uid,
        27,
        173,
        'Average',
        ARRAY['Smart Casual', 'Minimal', 'Casual', 'Streetwear'],
        ARRAY['Office', 'Casual', 'Dinner', 'Date', 'Travel'],
        'Look more stylish, mature and well put together without buying unnecessary clothes.',
        ARRAY['Black', 'White', 'Navy', 'Beige', 'Grey', 'Olive'],
        ARRAY['Neon Green', 'Hot Pink', 'Bright Yellow'],
        78,
        82,
        74,
        71,
        86,
        79,
        'Your wardrobe has plenty of neutral tops but could benefit from 1–2 versatile statement layers.'
    )
    ON CONFLICT (user_id) DO UPDATE SET
        style_score = EXCLUDED.style_score,
        ai_insight = EXCLUDED.ai_insight;

    -- Insert 7-day Trial Subscription
    INSERT INTO public.subscriptions (
        user_id, status, plan, trial_start, trial_end, current_period_start, current_period_end
    )
    VALUES (
        demo_uid,
        'trialing',
        'pro',
        now(),
        now() + interval '7 days',
        now(),
        now() + interval '7 days'
    )
    ON CONFLICT (user_id) DO NOTHING;
END $$;

-- 2. Insert Wardrobe Items
INSERT INTO public.wardrobe_items (
    id, user_id, name, category, subcategory, color, secondary_color,
    pattern, material, fit, style, formality, season, condition, brand,
    purchase_price, wear_count, status, versatility_score, image_url
)
VALUES
    ('item-top-01', 'e99e4159-8308-4268-907f-vastyleuser01', 'White Oxford Shirt', 'tops', 'Button-Down Shirt', 'White', NULL, 'Solid', '100% Oxford Cotton', 'Regular', 'Smart Casual', 7, ARRAY['All Season'], 'Excellent', 'Arket', 3490.00, 38, 'active', 95, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80'),
    ('item-top-02', 'e99e4159-8308-4268-907f-vastyleuser01', 'Black Oversized T-Shirt', 'tops', 'Heavyweight T-Shirt', 'Black', NULL, 'Solid', '280 GSM Cotton', 'Oversized', 'Streetwear', 3, ARRAY['All Season'], 'Good', 'COS', 2490.00, 42, 'active', 86, 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80'),
    ('item-top-03', 'e99e4159-8308-4268-907f-vastyleuser01', 'White Regular Fit T-Shirt', 'tops', 'Essential Crewneck', 'White', NULL, 'Solid', '100% Pima Cotton', 'Regular', 'Minimal', 4, ARRAY['All Season'], 'Excellent', 'Uniqlo U', 1490.00, 45, 'active', 96, 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80'),
    ('item-bottom-01', 'e99e4159-8308-4268-907f-vastyleuser01', 'Black Straight Jeans', 'bottoms', 'Denim Jeans', 'Black', NULL, 'Solid', '13oz Selvedge Denim', 'Straight', 'Minimal', 5, ARRAY['All Season'], 'Excellent', 'Levi''s 501', 4990.00, 48, 'active', 94, 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80'),
    ('item-bottom-04', 'e99e4159-8308-4268-907f-vastyleuser01', 'Beige Chinos', 'bottoms', 'Tailored Chinos', 'Beige', NULL, 'Solid', 'Cotton Twill', 'Slim', 'Smart Casual', 7, ARRAY['Spring/Summer', 'Fall'], 'Excellent', 'Mango Man', 3490.00, 27, 'active', 92, 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80'),
    ('item-bottom-06', 'e99e4159-8308-4268-907f-vastyleuser01', 'Navy Trousers', 'bottoms', 'Pleated Trousers', 'Navy', NULL, 'Solid', 'Tropical Wool Blend', 'Relaxed', 'Smart Casual', 8, ARRAY['All Season'], 'Excellent', 'COS', 5490.00, 33, 'active', 93, 'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?auto=format&fit=crop&w=600&q=80'),
    ('item-shoe-01', 'e99e4159-8308-4268-907f-vastyleuser01', 'White Sneakers', 'shoes', 'Low-Top Sneakers', 'White', NULL, 'Solid', 'Full Grain Leather', 'Regular', 'Minimal', 5, ARRAY['All Season'], 'Excellent', 'Common Projects', 14990.00, 52, 'active', 98, 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=600&q=80'),
    ('item-shoe-03', 'e99e4159-8308-4268-907f-vastyleuser01', 'Brown Loafers', 'shoes', 'Penny Loafers', 'Brown', NULL, 'Solid', 'Calfskin Leather', 'Regular', 'Smart Casual', 8, ARRAY['Spring/Summer', 'Fall'], 'Excellent', 'G.H. Bass', 9990.00, 22, 'active', 89, 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=600&q=80'),
    ('item-outer-01', 'e99e4159-8308-4268-907f-vastyleuser01', 'Black Denim Jacket', 'outerwear', 'Trucker Jacket', 'Black', NULL, 'Solid', 'Rigid Denim', 'Regular', 'Streetwear', 4, ARRAY['Spring/Fall'], 'Excellent', 'Levi''s', 5490.00, 31, 'active', 91, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80'),
    ('item-acc-01', 'e99e4159-8308-4268-907f-vastyleuser01', 'Black Watch', 'accessories', 'Field Watch', 'Black', NULL, 'Solid', 'Black PVD Steel', 'Regular', 'Minimal', 7, ARRAY['All Season'], 'Excellent', 'Seiko 5 Sports', 13990.00, 78, 'active', 97, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80')
ON CONFLICT (id) DO NOTHING;

-- 3. Insert Style Lessons
INSERT INTO public.style_lessons (
    id, title, slug, category, read_time, is_daily_pick, concept, simple_rule, challenge
)
VALUES
    ('lesson-01', 'How to Combine Neutral Colors', 'combine-neutral-colors', 'Color Theory', '3 min read', true,
     'Neutral colors (Black, White, Navy, Grey, Beige, Olive) form the bedrock of enduring style because their undertones harmonize naturally without clashing.',
     'Pair one deep neutral (Navy or Black) with one light neutral (White or Beige) and one mid-tone anchor (Grey or Olive). Never exceed three primary color tones.',
     'Build an outfit today using only White, Navy, and Black. Pay attention to how clean the silhouette feels without visual noise.'),
    ('lesson-02', 'How to Balance Oversized Clothing', 'balance-oversized-clothing', 'Proportions', '4 min read', false,
     'Oversized pieces communicate relaxed modernity only when counterbalanced by intentional structure elsewhere in the outfit.',
     'Follow the Rule of Halves: If your top is oversized and boxy, keep your bottoms straight or tailored. If your bottoms are wide-leg, keep the top closer to body silhouette.',
     'Wear your boxy Black T-shirt with your straight-cut jeans instead of skinny pants, and notice the elevated silhouette.')
ON CONFLICT (id) DO NOTHING;
