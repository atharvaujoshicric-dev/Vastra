# VASTYLE — Production Deployment & Setup Guide

This guide details the end-to-end setup to transition VASTYLE from local development to production on **Supabase** and **Vercel**.

---

## Architecture Overview

- **Framework**: Next.js 16 (App Router, Turbopack, React 19)
- **Database & Storage**: Supabase (PostgreSQL, Storage, Row Level Security)
- **Auth**: Supabase Auth (Email/Password, Session Persistence)
- **Styling**: Tailwind CSS v4, Lucide Icons
- **Deployment Target**: Vercel

---

## 1. Create Supabase Project

1. Navigate to [Supabase Console](https://database.new) and create a new project (e.g. `vastyle-production`).
2. Select your closest database region and note down your database password.
3. Once provisioned, navigate to **Project Settings → API**:
   - Copy `Project URL`
   - Copy `anon` (public key)
   - Copy `service_role` (secret key)

---

## 2. Configure Local Environment Variables

Create `.env.local` based on `.env.example`:

```bash
cp .env.example .env.local
```

Populate the keys:

```ini
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 3. Run Database Migrations

Apply the database schema and Row Level Security policies located in:
`supabase/migrations/20261006000000_initial_schema.sql`

### Option A: Via Supabase SQL Editor (Fastest)
1. Open the Supabase Dashboard → **SQL Editor**.
2. Paste the contents of `supabase/migrations/20261006000000_initial_schema.sql`.
3. Click **Run**. All tables, indexes, RLS policies, and user triggers will be created.

### Option B: Via Supabase CLI
```bash
supabase link --project-ref your-project-ref
supabase db push
```

---

## 4. Seed the Demo Account & Wardrobe

Run the automated seed script to populate Atharva's demo account (`demo@vastyle.app` / `Demo@12345`) and the 37-piece wardrobe dataset:

```bash
npm run seed
```

This populates:
- Demo Auth User (`demo@vastyle.app`)
- Profile & Style Profile (Atharva, 27, 173cm)
- 7-Day Free Trial Subscription
- 37 realistic clothing items across all categories
- Curated outfit recommendations & calendar wear history
- Wardrobe Health Audits (KEEP / REVIEW / REPLACE)
- High-ROI Wardrobe Gaps
- Interactive Style Lessons

---

## 5. Storage Bucket Setup (For Clothing Uploads)

1. In Supabase Dashboard, go to **Storage**.
2. Click **New Bucket**.
3. Name: `wardrobe`
4. Make bucket **Private** (authenticated user access only).
5. Add Storage RLS Policy:
   - Allow authenticated users `INSERT`, `SELECT`, `DELETE` where `bucket_id = 'wardrobe'` and `(storage.foldername(name))[1] = auth.uid()::text`.

---

## 6. Deploying to Vercel

1. Push your repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: initial vastyle production release"
   git remote add origin https://github.com/your-org/vastyle.git
   git push -u origin main
   ```
2. Navigate to [Vercel Dashboard](https://vercel.com/new).
3. Import your `vastyle` repository.
4. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_APP_URL` (set to your Vercel production domain, e.g. `https://vastyle.vercel.app`)
   - `AI_PROVIDER=mock` (or your vision provider)
   - `PAYMENT_PROVIDER=mock`
5. Click **Deploy**.

---

## 7. Configure Supabase Redirect & Auth URLs

In Supabase Dashboard → **Authentication → URL Configuration**:
1. Set **Site URL** to your Vercel domain:
   ```
   https://vastyle.vercel.app
   ```
2. In **Redirect URLs**, add:
   ```
   https://vastyle.vercel.app/**
   http://localhost:3000/**
   ```

---

## 8. Webhook Configuration (Optional / Payments)

When switching from mock payment mode to real Stripe/Razorpay:
1. Update `PAYMENT_PROVIDER=stripe` or `razorpay` in Vercel environment variables.
2. In your payment provider dashboard, configure the webhook endpoint:
   ```
   https://vastyle.vercel.app/api/payments/webhook
   ```
3. Set `PAYMENT_WEBHOOK_SECRET` in Vercel environment variables.

---

## 9. Verification Checklist

- [x] Landing page loads with editorial typography (`/`)
- [x] 1-Click "Try Demo" authenticates into Atharva's dashboard (`/dashboard`)
- [x] Wardrobe browsing, real-time search, and category filters (`/wardrobe`)
- [x] Multi-step Add Clothing flow with AI scan simulation
- [x] AI Stylist outfit generator with occasion matching (`/stylist`)
- [x] Saved looks and wear calendar history (`/outfits`)
- [x] Wardrobe Audit matrix: Keep / Review / Replace (`/audit`)
- [x] Wardrobe Gaps analysis with unlocked combinations (`/gaps`)
- [x] Style Lessons & Interactive quizzes (`/learn`)
- [x] Outfit Selfie analysis & One-Change critique (`/feedback`)
- [x] Settings & 7-day trial subscription management (`/settings`)
