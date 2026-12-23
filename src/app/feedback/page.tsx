'use client';

import React, { useState, useRef } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { analyzeOutfitSelfie } from '@/lib/ai/feedback';
import { useAuth } from '@/lib/auth/authContext';
import { useToast } from '@/components/ui/toast';
import { StyleFeedbackCritique } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Camera,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
  Palette,
  Ruler,
} from 'lucide-react';

export default function FeedbackPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [occasion, setOccasion] = useState('Smart Casual / Dinner');
  const [uploadError, setUploadError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [critique, setCritique] = useState<StyleFeedbackCritique | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image exceeds the 5MB upload limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setImagePreview(result);
      setCritique(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!imagePreview) {
      fileInputRef.current?.click();
      return;
    }
    setIsAnalyzing(true);
    try {
      const result = await analyzeOutfitSelfie(imagePreview, user?.id || 'local-user', occasion);
      setCritique(result);
      showToast('Critique ready!', 'success');
    } catch {
      showToast('Could not analyze this photo. Please try again.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in">
        {/* Header */}
        <div className="pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="editorial">AI Vision Feedback</Badge>
            <span className="text-xs text-stone-400">Objective editorial critique</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
            Outfit Selfie Critique
          </h1>
          <p className="text-sm text-stone-500 mt-1 max-w-2xl">
            Upload a full-length outfit selfie before heading out. Our vision model assesses silhouette balance,
            color harmonics, footwear synergy, and offers one high-impact refinement.
          </p>
        </div>

        {/* 2-COLUMN LAYOUT: SELFIE UPLOADER & CRITIQUE DASHBOARD */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Uploader (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl border border-stone-200/90 p-6 shadow-xs space-y-5">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />

              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-stone-100 border border-dashed border-stone-300">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Outfit selfie preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-full flex flex-col items-center justify-center text-stone-500 hover:bg-stone-50 transition-colors p-6 text-center cursor-pointer"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white border border-stone-200 flex items-center justify-center mb-3 shadow-xs">
                      <Camera className="w-6 h-6 text-neutral-800" />
                    </div>
                    <span className="text-sm font-semibold text-neutral-900">Upload your outfit photo</span>
                    <span className="text-[11px] text-stone-400 mt-1">Full-length mirror photo works best (PNG, JPG up to 5MB)</span>
                  </button>
                )}

                {imagePreview && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-3 right-3 bg-neutral-950/80 backdrop-blur-md text-white text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-neutral-900 transition-colors flex items-center gap-1.5 shadow-md"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Replace Photo</span>
                  </button>
                )}
              </div>

              {uploadError && (
                <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {uploadError}
                </p>
              )}

              <div>
                <label className="font-semibold text-stone-700 text-xs block mb-1.5">
                  Intended Occasion
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="w-full h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs text-neutral-900 font-medium"
                >
                  <option value="Smart Casual / Dinner">Smart Casual / Dinner</option>
                  <option value="Office / Professional">Office / Professional</option>
                  <option value="Casual Weekend">Casual Weekend</option>
                  <option value="Formal Event">Formal Event</option>
                  <option value="Date Night">Date Night</option>
                </select>
              </div>

              <Button
                variant="primary"
                size="md"
                onClick={handleAnalyze}
                isLoading={isAnalyzing}
                className="w-full gap-2 shadow-sm font-semibold"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Analyze Outfit Selfie</span>
              </Button>
            </div>
          </div>

          {/* Feedback Critique Results (7 cols) */}
          <div className="lg:col-span-7">
            {critique ? (
              <div className="space-y-6 animate-in slide-in-from-right-4">
                {/* ONE CHANGE I'D MAKE (HIGHLIGHT HERO) */}
                <div className="bg-amber-50 border border-amber-300/80 rounded-3xl p-6 sm:p-7 shadow-xs">
                  <div className="flex items-center gap-2 mb-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                    <Lightbulb className="w-4 h-4 text-amber-600" />
                    <span>The Single Best Change I&apos;d Make</span>
                  </div>
                  <p className="text-base sm:text-lg font-serif font-semibold text-neutral-950 leading-relaxed">
                    &ldquo;{critique.one_change_recommendation}&rdquo;
                  </p>
                </div>

                {/* SCORES RADAR GRID */}
                <div className="bg-white rounded-3xl border border-stone-200/90 p-6 shadow-xs space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Sartorial Assessment Scores
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { label: 'Color Harmony', score: critique.color_coordination_score },
                      { label: 'Fit & Silhouette', score: critique.fit_silhouette_score },
                      { label: 'Proportions', score: critique.proportion_score },
                      { label: 'Occasion Match', score: critique.occasion_suitability_score },
                      { label: 'Footwear Synergy', score: critique.footwear_score },
                      { label: 'Accessories', score: critique.accessories_score },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/70"
                      >
                        <span className="text-[11px] text-stone-500 block truncate">{m.label}</span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-xl font-bold font-serif text-neutral-950">
                            {m.score}
                          </span>
                          <span className="text-[10px] text-stone-400">/100</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* STRENGTHS & SUBTLE REFINEMENTS */}
                <div className="bg-white rounded-3xl border border-stone-200/90 p-6 shadow-xs space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Detailed AI Critique
                  </h3>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      What is working well:
                    </span>
                    <ul className="space-y-1.5 pl-5 text-xs text-stone-600 list-disc">
                      {critique.detailed_critique.strengths.map((str, idx) => (
                        <li key={idx}>{str}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-stone-100">
                    <span className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      Points to refine:
                    </span>
                    <ul className="space-y-1.5 pl-5 text-xs text-stone-600 list-disc">
                      {critique.detailed_critique.weaknesses.map((w, idx) => (
                        <li key={idx}>{w}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-stone-100">
                    <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5 mb-1">
                        <Palette className="w-3.5 h-3.5 text-amber-600" />
                        Palette Notes
                      </span>
                      <p className="text-xs text-stone-700 leading-relaxed">
                        {critique.detailed_critique.palette_feedback}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5 mb-1">
                        <Ruler className="w-3.5 h-3.5 text-neutral-700" />
                        Silhouette Tip
                      </span>
                      <p className="text-xs text-stone-700 leading-relaxed">
                        {critique.detailed_critique.silhouette_tip}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-dashed border-stone-300 p-12 text-center h-full flex flex-col items-center justify-center">
                <Sparkles className="w-8 h-8 text-amber-500 mb-3" />
                <h3 className="text-base font-bold text-neutral-950 font-serif">
                  Ready for AI Critique
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mt-1">
                  Upload a photo on the left and click &ldquo;Analyze Outfit Selfie&rdquo; to receive
                  tailored feedback on your proportions and fit.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
