'use client';

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isLightColorHex } from '@/lib/utils';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';

export default function GapsPage() {
  const { gaps, items } = useWardrobe();

  const totalOutfitsUnlocked = gaps.reduce((acc, g) => acc + g.outfits_unlocked, 0);

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in">
        {/* Editorial Header */}
        <div className="pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="editorial">Essential Gap Analysis</Badge>
            <span className="text-xs text-stone-400">Buy less • Choose purposefully</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
            Wardrobe Gap Analysis
          </h1>
          <p className="text-sm text-stone-500 mt-1 max-w-2xl">
            Instead of impulse purchasing, our algorithmic graph analyzes your current {items.length} garments
            and identifies the missing foundational keys that unlock the highest number of new outfit combinations.
          </p>
        </div>

        {/* HERO METRIC HIGHLIGHT */}
        <div className="bg-gradient-to-br from-stone-900 via-neutral-900 to-stone-950 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md">
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-300 font-bold font-mono block mb-1">
              EXPONENTIAL MULTIPLIER
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif leading-tight">
              Your wardrobe could create {totalOutfitsUnlocked} more outfits with {gaps.length} strategic additions.
            </h2>
            <p className="text-xs text-stone-300 mt-2 max-w-xl">
              Each recommendation below is verified against your existing color palette, avoiding duplicates and maximizing cost-per-wear efficiency.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 px-6 py-5 rounded-2xl text-center shrink-0">
            <span className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold block">
              Outfits Potential
            </span>
            <span className="text-4xl font-bold font-serif text-white block mt-1">
              +{totalOutfitsUnlocked}
            </span>
            <span className="text-[10px] text-stone-300 block">
              Across {gaps.length} essential{gaps.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {/* GAP RECOMMENDATIONS */}
        <div className="space-y-6">
          {gaps.length === 0 ? (
            <div className="bg-white rounded-3xl border border-stone-200/90 p-10 text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-bold font-serif text-neutral-950">
                Your core wardrobe essentials are complete!
              </h3>
              <p className="text-xs text-stone-500 max-w-md mx-auto">
                No major high-ROI gaps detected across your current {items.length} pieces. Keep enjoying and rotating what you already own.
              </p>
            </div>
          ) : (
            gaps.map((gap, idx) => (
              <div
                key={gap.id}
                className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-start gap-5">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center text-base font-bold shadow-xs shrink-0 border border-black/10 ${
                      isLightColorHex(gap.sample_color) ? 'text-neutral-900' : 'text-white'
                    }`}
                    style={{ backgroundColor: gap.sample_color }}
                  >
                    0{idx + 1}
                  </div>

                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Badge
                      variant={gap.priority === 'HIGH' ? 'destructive' : 'warning'}
                      className="text-[10px] uppercase font-bold"
                    >
                      {gap.priority} PRIORITY
                    </Badge>
                    <span className="text-xs text-stone-400 capitalize">{gap.category}</span>
                  </div>

                  <h3 className="text-xl font-bold text-neutral-950 font-serif">
                    {gap.item_name}
                  </h3>

                  <p className="text-xs text-stone-600 mt-1 max-w-xl leading-relaxed">
                    {gap.why_recommended}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-stone-500 font-medium">
                    <span className="text-emerald-700 font-semibold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      +{gap.outfits_unlocked} Outfits Unlocked
                    </span>
                    <span>•</span>
                    <span>Works with {gap.compatible_tops_count} current tops</span>
                    <span>•</span>
                    <span>Works with {gap.compatible_shoes_count} pairs of shoes</span>
                  </div>
                </div>
              </div>

                <div className="shrink-0 self-end md:self-center">
                  <Link href={`/stylist?style=Smart+Casual`}>
                    <Button variant="outline" size="sm" className="gap-2 text-xs">
                      <span>Simulate Outfits</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* PHILOSOPHY FOOTNOTE */}
        <div className="p-5 rounded-2xl bg-stone-100/80 border border-stone-200/80 text-xs text-stone-600 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-stone-500 shrink-0" />
          <p>
            <strong>Anti-Fast-Fashion Principle:</strong> VASTYLE never promotes fast-fashion trends or affiliate links. Our gap analysis is purely mathematical to help you purchase intentionally if and when you decide to invest.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
