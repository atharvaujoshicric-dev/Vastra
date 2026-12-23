'use client';

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { getWardrobeImage } from '@/lib/wardrobe/imageHelper';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, Trash2 } from 'lucide-react';
import { AuditStatus } from '@/types';

export default function AuditPage() {
  const { audits, updateAuditStatus, styleProfile, activeRotationPct } = useWardrobe();
  const [activeTab, setActiveTab] = useState<AuditStatus | 'all'>('all');

  const keepItems = audits.filter((a) => a.audit_status === 'keep');
  const reviewItems = audits.filter((a) => a.audit_status === 'review');
  const replaceItems = audits.filter((a) => a.audit_status === 'replace');

  const displayedAudits =
    activeTab === 'all' ? audits : audits.filter((a) => a.audit_status === activeTab);

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in">
        {/* Header */}
        <div className="pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="editorial">Rational Wardrobe Audit</Badge>
            <span className="text-xs text-stone-400">Reduce waste • Curate intentionality</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
            Wardrobe Health & Audit
          </h1>
          <p className="text-sm text-stone-500 mt-1 max-w-2xl">
            We don&apos;t believe in discarding clothing arbitrarily. Understand which garments form your
            essential rotation, which need styling reassessment, and what to upgrade over time.
          </p>
        </div>

        {/* HEALTH METRIC SCORECARD */}
        <div className="bg-gradient-to-r from-stone-900 to-neutral-950 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md">
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-300 font-bold font-mono block mb-1">
              COMPOSITE WARDROBE HEALTH
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-bold font-serif">
                {styleProfile.style_score}
              </span>
              <span className="text-stone-400 text-base font-medium">/ 100</span>
            </div>
            <p className="text-xs text-stone-300 mt-2 max-w-md">
              {activeRotationPct}% of your pieces are in active healthy rotation with strong versatility scores (75+).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
              <span className="text-xs font-semibold uppercase text-emerald-300 block">KEEP</span>
              <span className="text-2xl font-bold text-white font-serif">{keepItems.length}</span>
              <span className="text-[10px] text-stone-300 block mt-0.5">Foundational</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
              <span className="text-xs font-semibold uppercase text-amber-300 block">REVIEW</span>
              <span className="text-2xl font-bold text-white font-serif">{reviewItems.length}</span>
              <span className="text-[10px] text-stone-300 block mt-0.5">Underutilized</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
              <span className="text-xs font-semibold uppercase text-rose-300 block">REPLACE</span>
              <span className="text-2xl font-bold text-white font-serif">{replaceItems.length}</span>
              <span className="text-[10px] text-stone-300 block mt-0.5">Retire Later</span>
            </div>
          </div>
        </div>

        {/* FILTER TABS */}
        <div className="flex items-center gap-2 border-b border-stone-200/60 pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'all'
                ? 'bg-neutral-950 text-white shadow-xs'
                : 'bg-white text-stone-600 hover:text-neutral-950 border border-stone-200'
            }`}
          >
            All Audit Records ({audits.length})
          </button>
          <button
            onClick={() => setActiveTab('keep')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'keep'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white text-emerald-800 hover:bg-emerald-50 border border-emerald-200'
            }`}
          >
            Keep ({keepItems.length})
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'review'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-amber-800 hover:bg-amber-50 border border-amber-200'
            }`}
          >
            Review ({reviewItems.length})
          </button>
          <button
            onClick={() => setActiveTab('replace')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'replace'
                ? 'bg-rose-700 text-white shadow-xs'
                : 'bg-white text-rose-800 hover:bg-rose-50 border border-rose-200'
            }`}
          >
            Replace ({replaceItems.length})
          </button>
        </div>

        {/* AUDIT ITEM CARDS */}
        <div className="space-y-4">
          {displayedAudits.map((audit) => {
            if (!audit.item) return null;
            const item = audit.item;

            const statusBadges = {
              keep: {
                label: 'KEEP',
                class: 'bg-emerald-100 text-emerald-900 border-emerald-300',
              },
              review: {
                label: 'REVIEW',
                class: 'bg-amber-100 text-amber-900 border-amber-300',
              },
              replace: {
                label: 'REPLACE',
                class: 'bg-rose-100 text-rose-900 border-rose-300',
              },
            };

            const currentStatus = statusBadges[audit.audit_status];

            return (
              <div
                key={audit.id}
                className="bg-white rounded-2xl border border-stone-200/90 p-5 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
              >
                {/* Item Details */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-20 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                    <WardrobeImage
                      src={getWardrobeImage(item)}
                      alt={item.name}
                      category={item.category}
                      color={item.color}
                      name={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${currentStatus.class}`}
                      >
                        {currentStatus.label}
                      </span>
                      <span className="text-xs text-stone-400 font-medium">
                        {audit.frequency_of_use}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-neutral-950 font-serif">
                      {item.name}
                    </h3>

                    <p className="text-xs text-stone-600 mt-1 max-w-xl leading-relaxed">
                      {audit.reason}
                    </p>

                    {/* Metric chips */}
                    <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs text-stone-500">
                      <span>
                        Versatility: <strong>{audit.versatility_score}%</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Style Compatibility: <strong>{audit.style_compatibility_score}%</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Outfit Combos: <strong>{audit.outfit_combinations_count}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Decision Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                  <Button
                    size="sm"
                    variant={audit.action_taken === 'kept' ? 'primary' : 'outline'}
                    onClick={() => updateAuditStatus(audit.id, 'kept')}
                    className="gap-1 text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Keep</span>
                  </Button>

                  <Button
                    size="sm"
                    variant={audit.action_taken === 'reviewed_later' ? 'primary' : 'outline'}
                    onClick={() => updateAuditStatus(audit.id, 'reviewed_later')}
                    className="gap-1 text-xs"
                  >
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    <span>Review Later</span>
                  </Button>

                  <Button
                    size="sm"
                    variant={audit.action_taken === 'marked_removal' ? 'destructive' : 'outline'}
                    onClick={() => updateAuditStatus(audit.id, 'marked_removal')}
                    className="gap-1 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                    <span>Mark Removal</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
