/**
 * VASTYLE Demo Seeding Script
 * Run with: npm run seed
 *
 * Populates Supabase with the demo user (demo@vastyle.app), Atharva's profile,
 * 37 realistic wardrobe items, outfits, audit items, wardrobe gaps, style lessons,
 * and 7-day trial subscription.
 *
 * Safe & Idempotent: Uses ON CONFLICT DO UPDATE / upsert so it can be run repeatedly.
 */

import { createClient } from '@supabase/supabase-js';
import {
  DEMO_PROFILE,
  DEMO_STYLE_PROFILE,
  DEMO_WARDROBE_ITEMS,
  DEMO_OUTFITS,
  DEMO_AUDIT_ITEMS,
  DEMO_WARDROBE_GAPS,
  DEMO_STYLE_LESSONS,
} from '../src/lib/wardrobe/sampleData';

async function seed() {
  console.log('✨ Starting VASTYLE Supabase Seeding...');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey || supabaseUrl.includes('your-project')) {
    console.log(`
ℹ️  NOTICE: Supabase credentials not found in environment variables.
   VASTYLE has a built-in zero-configuration Demo Mode!
   You can start the app right now with:
     npm run dev
   And click "Try Demo" or log in with:
     Email:    demo@vastyle.app
     Password: Demo@12345

   To seed directly into a live Supabase project:
   1. Copy .env.example to .env.local
   2. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
   3. Run: npm run seed
`);
    return;
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    // 1. Create or retrieve demo Auth User
    console.log('👤 Provisioning Demo Auth User (demo@vastyle.app)...');

    let userId = DEMO_PROFILE.id;

    const { data: userList, error: listErr } = await supabase.auth.admin.listUsers();
    if (listErr) throw listErr;

    const existingUser = userList?.users?.find((u) => u.email === DEMO_PROFILE.email);

    if (existingUser) {
      userId = existingUser.id;
      console.log(`✓ Existing Auth User found: ${userId}`);
    } else {
      const { data: newUser, error: createErr } = await supabase.auth.admin.createUser({
        email: DEMO_PROFILE.email,
        password: 'Demo@12345',
        email_confirm: true,
        user_metadata: {
          full_name: DEMO_PROFILE.full_name,
          avatar_url: DEMO_PROFILE.avatar_url,
        },
      });
      if (createErr) throw createErr;
      userId = newUser.user.id;
      console.log(`✓ Created new Demo Auth User: ${userId}`);
    }

    // 2. Upsert Profile
    console.log('📝 Upserting Profile & Style Profile...');
    await supabase.from('profiles').upsert({
      id: userId,
      email: DEMO_PROFILE.email,
      full_name: DEMO_PROFILE.full_name,
      avatar_url: DEMO_PROFILE.avatar_url,
      updated_at: new Date().toISOString(),
    });

    await supabase.from('style_profiles').upsert({
      user_id: userId,
      age: DEMO_STYLE_PROFILE.age,
      height_cm: DEMO_STYLE_PROFILE.height_cm,
      build: DEMO_STYLE_PROFILE.build,
      preferred_styles: DEMO_STYLE_PROFILE.preferred_styles,
      primary_occasions: DEMO_STYLE_PROFILE.primary_occasions,
      style_goal: DEMO_STYLE_PROFILE.style_goal,
      preferred_colors: DEMO_STYLE_PROFILE.preferred_colors,
      avoid_colors: DEMO_STYLE_PROFILE.avoid_colors,
      style_score: DEMO_STYLE_PROFILE.style_score,
      versatility_score: DEMO_STYLE_PROFILE.versatility_score,
      color_score: DEMO_STYLE_PROFILE.color_score,
      fit_score: DEMO_STYLE_PROFILE.fit_score,
      variety_score: DEMO_STYLE_PROFILE.variety_score,
      efficiency_score: DEMO_STYLE_PROFILE.efficiency_score,
      ai_insight: DEMO_STYLE_PROFILE.ai_insight,
      updated_at: new Date().toISOString(),
    });

    // 3. Upsert Subscription (7-day trial)
    console.log('💳 Upserting 7-Day Free Trial Subscription...');
    await supabase.from('subscriptions').upsert({
      user_id: userId,
      status: 'trialing',
      plan: 'pro',
      trial_start: new Date().toISOString(),
      trial_end: new Date(Date.now() + 7 * 86400000).toISOString(),
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 7 * 86400000).toISOString(),
      updated_at: new Date().toISOString(),
    });

    // 4. Upsert Wardrobe Items
    console.log(`👔 Seeding ${DEMO_WARDROBE_ITEMS.length} Wardrobe Items...`);
    const formattedItems = DEMO_WARDROBE_ITEMS.map((item) => ({
      ...item,
      user_id: userId,
      updated_at: new Date().toISOString(),
    }));

    const { error: itemsErr } = await supabase.from('wardrobe_items').upsert(formattedItems);
    if (itemsErr) throw itemsErr;

    // 5. Upsert Style Lessons
    console.log(`📚 Seeding ${DEMO_STYLE_LESSONS.length} Style Lessons...`);
    const { error: lessonsErr } = await supabase.from('style_lessons').upsert(DEMO_STYLE_LESSONS);
    if (lessonsErr) throw lessonsErr;

    // 6. Upsert Wardrobe Gaps & Audits
    console.log('🔍 Seeding Wardrobe Gap Analysis & Audit records...');
    const formattedGaps = DEMO_WARDROBE_GAPS.map((g) => ({
      ...g,
      user_id: userId,
    }));
    await supabase.from('wardrobe_gaps').upsert(formattedGaps);

    const formattedAudits = DEMO_AUDIT_ITEMS.map((a) => ({
      id: a.id,
      user_id: userId,
      item_id: a.item_id,
      audit_status: a.audit_status,
      versatility_score: a.versatility_score,
      style_compatibility_score: a.style_compatibility_score,
      frequency_of_use: a.frequency_of_use,
      outfit_combinations_count: a.outfit_combinations_count,
      reason: a.reason,
      action_taken: a.action_taken,
      updated_at: new Date().toISOString(),
    }));
    await supabase.from('wardrobe_audits').upsert(formattedAudits);

    // 7. Upsert Outfits & Outfit History
    console.log(`✨ Seeding ${DEMO_OUTFITS.length} Curated Outfits & History...`);
    for (const outfit of DEMO_OUTFITS) {
      await supabase.from('outfits').upsert({
        id: outfit.id,
        user_id: userId,
        name: outfit.name,
        occasion: outfit.occasion,
        style: outfit.style,
        style_match_score: outfit.style_match_score,
        color_harmony_score: outfit.color_harmony_score,
        weather_suitability: outfit.weather_suitability,
        explanation: outfit.explanation,
        is_favorite: outfit.is_favorite,
        is_today_pick: outfit.is_today_pick,
        last_worn: outfit.last_worn,
        wear_count: outfit.wear_count,
        updated_at: new Date().toISOString(),
      });

      if (outfit.items) {
        for (let i = 0; i < outfit.items.length; i++) {
          await supabase.from('outfit_items').upsert({
            outfit_id: outfit.id,
            item_id: outfit.items[i].id,
            layer_order: i,
            slot: outfit.items[i].category,
          });
        }
      }
    }

    console.log('🎉 Seeding successfully completed! VASTYLE is ready to go.');
  } catch (err) {
    console.error('❌ Seeding failed:', err);
  }
}

seed();
