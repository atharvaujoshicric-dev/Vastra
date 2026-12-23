'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sparkles,
  ArrowRight,
  Shirt,
  ShieldCheck,
  Compass,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
const HERO_LOOKS = [
  {
    code: 'LOOK 01',
    title: 'The Refined Daily: Office → Dinner',
    match: '92% Style Match',
    harmony: 'Color Harmony: 94%',
    note: 'The crisp White Oxford Shirt combined with pleated Navy Trousers creates an immaculate base. Clean White Sneakers bring relaxed modern ease.',
    items: [
      { cat: 'Tops', name: 'White Oxford Shirt', img: '/images/wardrobe/item-top-01.jpg' },
      { cat: 'Bottoms', name: 'Navy Pleated Trousers', img: '/images/wardrobe/item-bottom-06.jpg' },
      { cat: 'Footwear', name: 'White Leather Sneakers', img: '/images/wardrobe/item-shoe-01.jpg' },
      { cat: 'Accessories', name: 'Black Minimalist Watch', img: '/images/wardrobe/item-acc-01.jpg' },
    ],
  },
  {
    code: 'LOOK 02',
    title: 'Modern Monochrome Minimalist',
    match: '94% Style Match',
    harmony: 'Color Harmony: 96%',
    note: 'Pure black and white proportions keep visual noise at zero while the Silver Chain adds understated architectural sheen.',
    items: [
      { cat: 'Tops', name: 'White Regular Tee', img: '/images/wardrobe/item-top-03.jpg' },
      { cat: 'Bottoms', name: 'Black Straight Jeans', img: '/images/wardrobe/item-bottom-01.jpg' },
      { cat: 'Footwear', name: 'White Leather Sneakers', img: '/images/wardrobe/item-shoe-01.jpg' },
      { cat: 'Accessories', name: 'Silver Cuban Chain', img: '/images/wardrobe/item-acc-06.jpg' },
    ],
  },
  {
    code: 'LOOK 03',
    title: 'Subtle Utility Layering',
    match: '90% Style Match',
    harmony: 'Color Harmony: 91%',
    note: 'Earthy Olive Overshirt layered over crisp white balances raw indigo denim and rich cognac Brown Loafers.',
    items: [
      { cat: 'Outerwear', name: 'Olive Overshirt', img: '/images/wardrobe/item-top-05.jpg' },
      { cat: 'Bottoms', name: 'Dark Blue Jeans', img: '/images/wardrobe/item-bottom-03.jpg' },
      { cat: 'Footwear', name: 'Brown Loafers', img: '/images/wardrobe/item-shoe-03.jpg' },
      { cat: 'Accessories', name: 'Brown Leather Watch', img: '/images/wardrobe/item-acc-02.jpg' },
    ],
  },
];

export default function LandingPage() {
  const [heroLookIdx, setHeroLookIdx] = useState(0);
  const activeLook = HERO_LOOKS[heroLookIdx];
  return (
    <div className="min-h-screen bg-stone-50 text-neutral-900 font-sans selection:bg-neutral-900 selection:text-white">
      {/* Editorial Navbar */}
      <nav className="sticky top-0 z-50 bg-stone-50/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-neutral-950 flex items-center justify-center text-white font-serif font-bold text-lg">
              V
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-neutral-950 font-serif">
                VASTYLE
              </span>
              <span className="block text-[9px] uppercase tracking-widest text-stone-400 font-sans font-medium -mt-1">
                Your AI Stylist
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-xs font-semibold text-stone-600">
            <a href="#how-it-works" className="hover:text-neutral-950 transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-neutral-950 transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-neutral-950 transition-colors">
              Pricing
            </a>
            <a href="#faq" className="hover:text-neutral-950 transition-colors">
              FAQ
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-xs font-semibold text-stone-700 hover:text-neutral-950 px-3 py-2 rounded-xl hover:bg-stone-100 transition-colors"
            >
              Sign In
            </Link>

            <Link href="/signup">
              <Button size="sm" variant="primary" className="shadow-xs font-semibold">
                Start Free Trial
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-16 pb-24 md:pt-24 md:pb-32 overflow-hidden border-b border-stone-200/60 editorial-grid-bg">
        <div className="absolute inset-0 bg-gradient-to-b from-stone-50/40 via-stone-50/75 to-stone-50 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-stone-100 border border-stone-200 px-3.5 py-1.5 rounded-full text-xs font-semibold text-stone-800 mb-6 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>VASTYLE: VAStra + STYLE</span>
            <span className="text-stone-300">•</span>
            <span className="text-stone-500 font-normal">7-Day Free Trial</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-neutral-950 font-serif max-w-4xl leading-[1.08]">
            Your wardrobe has more potential than you think.
          </h1>

          <p className="mt-6 text-base sm:text-xl text-stone-600 max-w-2xl font-normal leading-relaxed">
            VASTYLE uses AI to understand your wardrobe, build better outfits and help you develop
            your personal style—using <strong>ONLY</strong> clothes you already own.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <Link href="/signup" className="w-full sm:w-auto">
              <Button size="lg" variant="primary" className="w-full sm:w-auto px-8 gap-2 shadow-lg">
                <span>Start Free Trial</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <Link href="/login" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto px-6 gap-2 bg-white"
              >
                <span>Sign In to Wardrobe</span>
              </Button>
            </Link>
          </div>

          <p className="mt-4 text-xs text-stone-400">
            ₹99/month after trial • Cancel anytime • No unnecessary shopping pressure
          </p>

          {/* INTERACTIVE EDITORIAL LOOKBOOK PREVIEW */}
          <div className="mt-16 w-full max-w-5xl rounded-3xl bg-[#141413] text-white p-6 sm:p-10 shadow-2xl border border-stone-800 text-left relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b border-white/10">
              <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#d6b87c] font-semibold">
                <span>ISSUE 01 · 2026</span>
                <span className="text-stone-600">|</span>
                <span>INTERACTIVE LOOKBOOK</span>
              </div>
              <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-full border border-white/10">
                {HERO_LOOKS.map((look, idx) => (
                  <button
                    key={look.code}
                    type="button"
                    onClick={() => setHeroLookIdx(idx)}
                    className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider transition-all cursor-pointer ${
                      idx === heroLookIdx
                        ? 'bg-[#d6b87c] text-[#141413]'
                        : 'text-stone-300 hover:text-white'
                    }`}
                  >
                    {look.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#d6b87c] font-bold block mb-1">
                  {activeLook.code} · CURATED FROM OWNED PIECES
                </span>
                <h3 className="text-2xl font-bold font-serif text-white">
                  {activeLook.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-white/10 px-3 py-1.5 rounded-full border border-white/15 text-white font-semibold">
                  {activeLook.match}
                </span>
                <span className="text-xs bg-white/10 px-3 py-1.5 rounded-full border border-white/15 text-emerald-300 font-semibold">
                  {activeLook.harmony}
                </span>
              </div>
            </div>

            {/* Collage of 4 items */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-8" key={activeLook.code}>
              {activeLook.items.map((item) => (
                <div
                  key={item.name}
                  className="bg-white/5 rounded-2xl p-3 border border-white/10 flex flex-col items-center text-center animate-in fade-in duration-300"
                >
                  <div className="w-full aspect-[4/5] rounded-xl overflow-hidden bg-stone-800 mb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[10px] uppercase font-bold text-[#d6b87c] tracking-wider">
                    {item.cat}
                  </span>
                  <span className="text-xs font-semibold text-white mt-0.5 line-clamp-1">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-stone-300">
              <p className="italic max-w-xl">
                &ldquo;{activeLook.note}&rdquo;
              </p>
              <Link
                href="/stylist?mode=canvas"
                className="text-xs font-bold text-[#d6b87c] hover:text-[#e3c88f] inline-flex items-center gap-1 shrink-0"
              >
                <span>Open Interactive Studio</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-24 bg-white border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-stone-400">
              Simple 3-Step Flow
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-neutral-950 mt-1">
              How VASTYLE Works
            </h2>
            <p className="text-sm text-stone-500 mt-2">
              Transform your overflowing closet into an organized, high-efficiency capsule rotation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Upload Your Wardrobe',
                desc: 'Snap photos of your clothes. Our AI vision instantly classifies category, color, fit, formality, and fabric structure.',
              },
              {
                step: '02',
                title: 'Let AI Understand Your Style',
                desc: 'VASTYLE constructs a mathematical compatibility graph across all your pieces, scoring color harmony and silhouette proportion.',
              },
              {
                step: '03',
                title: 'Get Personalized Outfits',
                desc: 'Tell your stylist what occasion you are dressing for. Receive 3–5 polished outfit formulas using ONLY clothes you own.',
              },
            ].map((col) => (
              <div
                key={col.step}
                className="p-8 rounded-3xl bg-stone-50 border border-stone-200/80 hover:border-neutral-950 transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="text-3xl font-serif font-bold text-stone-300 block mb-4">
                    {col.step}
                  </span>
                  <h3 className="text-xl font-bold text-neutral-950 font-serif mb-2">
                    {col.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{col.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section id="features" className="py-24 bg-stone-50 border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-stone-400">
              The Product Suite
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-neutral-950 mt-1">
              Engineered for Men & Women Who Value Intentional Style
            </h2>
            <p className="text-sm text-stone-500 mt-2">
              Every tool is designed to eliminate morning decision fatigue and maximize versatility.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'AI Personal Stylist',
                desc: 'Generates cohesive looks tailored for Office, Dinner, Dates, Travel, or Weddings without inventing clothes you do not possess.',
              },
              {
                icon: Shirt,
                title: 'Digital Wardrobe',
                desc: 'Filter, tag, and sort your entire closet by season, fit, condition, and versatility score in a responsive mobile-first gallery.',
              },
              {
                icon: ShieldCheck,
                title: 'Wardrobe Audit',
                desc: 'Categorizes pieces into KEEP, REVIEW, and REPLACE based on frequency of wear, versatility, and current silhouette goals.',
              },
              {
                icon: Compass,
                title: 'Wardrobe Gap Analysis',
                desc: 'Finds the single highest ROI items (e.g., beige chinos unlocking 14 outfits) before you spend money on unnecessary garments.',
              },
              {
                icon: BookOpen,
                title: 'Style Lessons & Theory',
                desc: 'Learn the foundational rules of color theory, the rule of halves, trouser breaks, and shoe formality matching.',
              },
              {
                icon: Camera,
                title: 'Outfit Selfie Critique',
                desc: 'Upload an outfit selfie before leaving the house to receive honest feedback on silhouette proportion and one key refinement.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white rounded-3xl border border-stone-200/80 p-8 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-neutral-950 mb-5">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold font-serif text-neutral-950 mb-2">
                      {f.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-24 bg-white border-b border-stone-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-stone-400">
              Simple, Transparent Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif text-neutral-950 mt-1">
              One Membership. Unlimited Outfits.
            </h2>
            <p className="text-sm text-stone-500 mt-2">
              Less than the price of a single fast-fashion t-shirt per month.
            </p>
          </div>

          <div className="max-w-lg mx-auto bg-gradient-to-br from-stone-900 to-neutral-950 text-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-stone-800 relative">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs uppercase font-bold tracking-widest text-amber-300 font-mono">
                PRO MEMBERSHIP
              </span>
              <Badge variant="editorial" className="bg-amber-400 text-neutral-950">
                7-Day Free Trial
              </Badge>
            </div>

            <div className="flex items-baseline gap-2 my-4">
              <span className="text-5xl font-bold font-serif text-white">₹99</span>
              <span className="text-stone-400 text-sm">/ month</span>
            </div>

            <p className="text-xs text-stone-300 mb-6 leading-relaxed">
              Enjoy 7 days completely free. Experience the entire digital wardrobe and AI stylist
              engine before any billing occurs.
            </p>

            <ul className="space-y-3 text-xs text-stone-200 mb-8">
              {[
                'Unlimited clothing item digitization & AI scans',
                'Unlimited personalized outfit generation',
                'Wardrobe audit & Keep/Review/Replace matrix',
                'Wardrobe gap analysis & unlocked combinations',
                'Daily curated fashion lessons & knowledge quizzes',
                'Outfit selfie analysis & proportion critique',
                'Outfit calendar & wear history rotation',
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <Link href="/signup">
              <Button
                size="lg"
                variant="primary"
                className="w-full bg-amber-400 text-neutral-950 hover:bg-amber-300 font-bold border-amber-400 shadow-md"
              >
                <span>Start 7-Day Free Trial</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>

            <p className="text-[11px] text-stone-400 text-center mt-3">
              Zero commitments. Cancel in one click anytime from settings.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 bg-stone-50 border-b border-stone-200/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-stone-400">
              Frequently Asked Questions
            </span>
            <h2 className="text-3xl font-bold font-serif text-neutral-950 mt-1">
              Everything You Need to Know
            </h2>
          </div>

          <div className="space-y-4 text-xs sm:text-sm">
            {[
              {
                q: 'Will VASTYLE suggest clothes I don’t own?',
                a: 'Never. The outfit generation engine is strictly constrained to your own digitized wardrobe items. The only place outside pieces appear is in Wardrobe Gap Analysis, where high-ROI items are mathematically suggested to unlock combinations with what you already own.',
              },
              {
                q: 'How does the 7-day free trial work?',
                a: 'You get complete, unrestricted access to all features for 7 days. If you find value in having an AI personal stylist, the membership continues at just ₹99/month. You can cancel at any time with a single click.',
              },
              {
                q: 'Is my wardrobe data and photos private?',
                a: 'Yes. Every user’s data is strictly partitioned using Supabase Row Level Security (RLS). No other user can ever view your wardrobe or photos.',
              },
              {
                q: 'Can I use VASTYLE as a mobile app on my phone?',
                a: 'Yes. VASTYLE is built with a responsive progressive web app (PWA) architecture. You can add it directly to your home screen on iOS and Android for a native app feel.',
              },
            ].map((faq) => (
              <div
                key={faq.q}
                className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs"
              >
                <h3 className="font-bold text-neutral-950 font-serif text-base mb-2">
                  {faq.q}
                </h3>
                <p className="text-stone-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA FOOTER */}
      <footer className="bg-neutral-950 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white text-neutral-950 flex items-center justify-center font-serif font-bold text-base">
              V
            </div>
            <div>
              <span className="text-lg font-bold font-serif">VASTYLE</span>
              <p className="text-[11px] text-stone-400">
                Your wardrobe. Your AI stylist. © 2026 VASTYLE.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-stone-400">
            <Link href="/login" className="hover:text-white transition-colors">
              Sign In
            </Link>
            <span>•</span>
            <Link href="/signup" className="hover:text-white transition-colors">
              Start Free Trial
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
