# VASTYLE — Personal AI Stylist & Digital Wardrobe SaaS

> **"Your wardrobe. Your AI stylist. Look better with the clothes you already own."**

VASTYLE is a production-ready, editorial responsive web application that helps users digitize their wardrobe, understand which garments to keep or reconsider, generate complete outfits using **ONLY** clothes they own, identify high-ROI wardrobe essentials, and systematically elevate their fashion sense.

---

## 🌟 Key Product Capabilities

- **Digital Wardrobe Studio**: Rich, responsive grid (4-col on desktop, 2-col on mobile) with real-time search, filters (color, fit, formality, condition, style), and garment detail modals.
- **Multi-Step Add Clothing Flow**: Photo upload → AI Vision scanning animation → detected attribute review & refinement → optimistic save.
- **AI Stylist Outfit Engine**: Algorithmic scoring formula balancing color harmony (25%), occasion match (25%), style match (20%), versatility (10%), fit compatibility (10%), and weather suitability (10%). Generates 3–5 outfits using **only** items in the user's wardrobe.
- **Wardrobe Audit**: Rational Keep, Review, and Replace categorization without arbitrary discarding.
- **Wardrobe Gap Analysis**: Mathematical gap analysis identifying missing keys that unlock the highest number of new outfit combinations (e.g. Beige Chinos unlocking +14 outfits).
- **Style Lessons**: Curated fashion education modules (Color theory, Rule of Halves, Trouser breaks, Footwear pairing) with wardrobe examples and interactive knowledge quizzes.
- **Outfit Selfie Critique**: AI vision critique assessing silhouette, color balance, and providing the "One Change I'd Make" refinement.
- **Subscription Architecture**: 7-day free trial, then ₹99/month, with pluggable mock and live payment provider support.
- **Production Supabase Integration**: Strict Row Level Security (RLS) isolating every user's wardrobe, outfits, and profile.
- **Zero-Config Demo Mode**: 1-Click "Try Demo" login into Atharva's 37-piece realistic wardrobe.

---

## 🚀 Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration (Optional for Demo Mode)
The application works immediately in **Demo Mode** out-of-the-box. To connect to your Supabase project:
```bash
cp .env.example .env.local
```
Provide your `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 4. Demo Login Credentials
- **Email**: `demo@vastyle.app`
- **Password**: `Demo@12345`
- Or simply click **"Try Demo"** on the landing page or login screen.

---

## 🧪 Testing & Verification

```bash
# Type check TypeScript
npm run typecheck

# Lint codebase
npm run lint

# Production build check
npm run build

# Seed live Supabase database
npm run seed
```

---

## 📁 Project Architecture

```
├── public/                 # Static assets, PWA manifest, and app icons
├── scripts/
│   └── seed-demo.ts        # Automated idempotent database seeder
├── supabase/
│   ├── migrations/         # PostgreSQL schema, RLS policies, and triggers
│   └── seed.sql            # SQL seed script
└── src/
    ├── app/                # Next.js App Router pages
    │   ├── page.tsx        # Editorial SaaS Landing Page
    │   ├── login/          # Auth Sign In with 1-Click Demo
    │   ├── signup/         # Free Trial Registration
    │   ├── forgot-password/# Password recovery request
    │   ├── reset-password/ # Password reset handler
    │   ├── dashboard/      # Daily Outfit Hero, Style Score, Overview
    │   ├── wardrobe/       # Digital Wardrobe Gallery & Filters
    │   ├── stylist/        # Occasion & Style Outfit Generator
    │   ├── outfits/        # Saved Looks & Wear Calendar History
    │   ├── audit/          # Keep / Review / Replace Audit Matrix
    │   ├── gaps/           # High-ROI Wardrobe Gap Analysis
    │   ├── learn/          # Style Lessons & Interactive Quizzes
    │   ├── feedback/       # Outfit Selfie Analysis & Critique
    │   ├── settings/       # Profile, Preferences & Subscription
    │   └── api/payments/   # Webhook handler
    ├── components/
    │   ├── layout/         # DesktopSidebar, MobileBottomNav, AppHeader
    │   ├── ui/             # Reusable Button, Card, Badge, Modal, Input
    │   ├── wardrobe/       # WardrobeItemCard, DetailModal, AddClothingModal
    │   ├── outfits/        # OutfitCard with composition & rationale
    │   └── providers/      # ClientProviders (Auth & Wardrobe State)
    ├── lib/
    │   ├── ai/             # AI Stylist algorithm, vision heuristics, selfie feedback
    │   ├── auth/           # Supabase Auth & Demo state context
    │   ├── payments/       # Mock & live payment provider abstractions
    │   ├── analytics/      # Event tracking abstraction
    │   ├── supabase/       # Browser client, server client, and admin client
    │   └── wardrobe/       # Image helpers, 37 demo items, and reactive store
    └── types/              # Comprehensive TypeScript interfaces & domain models
```

---

## 🔒 Security Best Practices

- **Zero Client Secret Exposure**: `SUPABASE_SERVICE_ROLE_KEY` is only referenced on server-only scripts and API routes.
- **Row Level Security (RLS)**: Enforced across all user-owned tables (`profiles`, `wardrobe_items`, `outfits`, `wardrobe_audits`, `subscriptions`).
- **Input & File Validation**: Upload size restricted to 5MB, validated formats.
- **Anti-Overconsumption Ethos**: Outfits are composed using strictly owned items; gap recommendations are mathematical rather than sponsored.

---

## 📄 License & Credits

Built with precision for the modern wardrobe. Designed with a high-end fashion editorial aesthetic.
