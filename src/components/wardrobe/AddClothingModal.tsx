'use client';

import React, { useState, useRef } from 'react';
import { Upload, Sparkles, Check, ArrowRight, ArrowLeft, Image as ImageIcon, Camera } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { analyzeClothingImage } from '@/lib/ai/vision';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { WardrobeCategory, ClothingCondition } from '@/types';

interface AddClothingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddClothingModal({ isOpen, onClose }: AddClothingModalProps) {
  const { addItem } = useWardrobe();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState<WardrobeCategory>('tops');
  const [subcategory, setSubcategory] = useState('');
  const [color, setColor] = useState('White');
  const [fit, setFit] = useState('Regular');
  const [style, setStyle] = useState('Smart Casual');
  const [material, setMaterial] = useState('100% Cotton');
  const [formality, setFormality] = useState(6);
  const [versatilityScore, setVersatilityScore] = useState(85);
  const [condition, setCondition] = useState<ClothingCondition>('Excellent');
  const [brand, setBrand] = useState('');
  const [stylingTips, setStylingTips] = useState('');

  // Sample quick images to test instantly without uploading
  const sampleUploadPresets = [
    {
      label: 'White Oxford',
      category: 'tops',
      url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
      hint: 'white oxford shirt',
    },
    {
      label: 'Chino Trousers',
      category: 'bottoms',
      url: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=600&q=80',
      hint: 'beige chino pants',
    },
    {
      label: 'Leather Sneakers',
      category: 'shoes',
      url: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=600&q=80',
      hint: 'minimalist white leather sneaker',
    },
    {
      label: 'Bomber Jacket',
      category: 'outerwear',
      url: 'https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=600&q=80',
      hint: 'navy bomber jacket',
    },
  ];

  const handleSelectSample = async (preset: (typeof sampleUploadPresets)[0]) => {
    setImagePreview(preset.url);
    await startAiScan(preset.url, preset.hint);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit: 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size exceeds 5MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const result = event.target?.result as string;
      setImagePreview(result);
      await startAiScan(result, file.name);
    };
    reader.readAsDataURL(file);
  };

  const startAiScan = async (imgData: string, hint: string) => {
    setStep(2);

    try {
      const detected = await analyzeClothingImage(imgData, hint);
      setName(detected.detectedName);
      setCategory(detected.category);
      setSubcategory(detected.subcategory);
      setColor(detected.color);
      setFit(detected.fit);
      setStyle(detected.style);
      setMaterial(detected.material);
      setFormality(detected.formality);
      setVersatilityScore(detected.versatilityScore);
      setCondition(detected.suggestedCondition);
      setStylingTips(detected.stylingTips);

      setStep(3);
    } catch {
      setStep(3);
    }
  };

  const handleSaveItem = async () => {
    setIsSaving(true);
    try {
      await addItem({
        name,
        category,
        subcategory,
        color,
        fit,
        style,
        material,
        formality,
        versatility_score: versatilityScore,
        condition,
        brand,
        image_url: imagePreview,
        ai_analysis: {
          styling_tips: stylingTips,
          formality_label: `${formality}/10 Formality`,
        },
      });

      setStep(4);
      setTimeout(() => {
        handleResetAndClose();
      }, 1500);
    } catch {
      // Handled gracefully
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setImagePreview('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleResetAndClose}
      title={step === 4 ? 'Added to Wardrobe!' : 'Add New Clothing'}
      description={
        step === 1
          ? 'Upload a photo of your garment or pick a sample photo to run AI styling analysis.'
          : step === 2
          ? 'VASTYLE Vision Engine is identifying garment attributes...'
          : step === 3
          ? 'Review and fine-tune the detected attributes.'
          : 'Your garment has been added to your digital wardrobe.'
      }
      maxWidth="lg"
    >
      {/* Progress Indicators */}
      <div className="flex items-center justify-between mb-6">
        {[
          { num: 1, label: 'Upload' },
          { num: 2, label: 'AI Scan' },
          { num: 3, label: 'Review' },
          { num: 4, label: 'Saved' },
        ].map((s) => (
          <div key={s.num} className="flex items-center gap-2">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                step === s.num
                  ? 'bg-neutral-950 text-white'
                  : step > s.num
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-200 text-stone-600'
              }`}
            >
              {step > s.num ? <Check className="w-3.5 h-3.5" /> : s.num}
            </div>
            <span
              className={`text-xs font-medium hidden sm:inline ${
                step === s.num ? 'text-neutral-950 font-bold' : 'text-stone-400'
              }`}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* STEP 1: UPLOAD PHOTO */}
      {step === 1 && (
        <div className="space-y-5">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
          <input
            type="file"
            ref={cameraInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            capture="environment"
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-stone-300 hover:border-neutral-900 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:bg-stone-50/60 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-stone-100 group-hover:bg-neutral-950 group-hover:text-white text-stone-600 flex items-center justify-center mb-2.5 transition-colors">
                <Upload className="w-5 h-5" />
              </div>
              <p className="font-semibold text-neutral-900 text-sm">
                Upload from Gallery
              </p>
              <p className="text-[11px] text-stone-400 mt-0.5">
                PNG, JPG, WEBP up to 5MB
              </p>
            </div>

            <div
              onClick={() => cameraInputRef.current?.click()}
              className="border-2 border-dashed border-stone-300 hover:border-neutral-900 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all hover:bg-stone-50/60 group bg-stone-50/30"
            >
              <div className="w-12 h-12 rounded-2xl bg-stone-100 group-hover:bg-neutral-950 group-hover:text-white text-stone-600 flex items-center justify-center mb-2.5 transition-colors">
                <Camera className="w-5 h-5" />
              </div>
              <p className="font-semibold text-neutral-900 text-sm">
                Take Photo
              </p>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Instant camera capture
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2.5">
              Or test instantly with a demo garment
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {sampleUploadPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSelectSample(preset)}
                  className="flex flex-col items-center p-2 rounded-xl border border-stone-200 hover:border-neutral-900 hover:bg-stone-50 transition-all text-left group"
                >
                  <div className="w-full aspect-square rounded-lg overflow-hidden bg-stone-100 mb-2">
                    <WardrobeImage
                      src={preset.url}
                      alt={preset.label}
                      category={preset.category}
                      name={preset.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <span className="text-xs font-semibold text-neutral-800 text-center">
                    {preset.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: AI SCANNING */}
      {step === 2 && (
        <div className="py-8 flex flex-col items-center justify-center text-center">
          <div className="relative w-36 h-36 rounded-2xl overflow-hidden shadow-md mb-5 border border-stone-200">
            {imagePreview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt="Scanning item"
                className="w-full h-full object-cover"
              />
            )}
            {/* Laser scanning beam animation */}
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-amber-200 to-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.8)] animate-bounce" />
          </div>

          <div className="flex items-center gap-2 text-neutral-950 font-semibold mb-1">
            <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
            <span>Analyzing Silhouette & Fabric</span>
          </div>
          <p className="text-xs text-stone-500 max-w-xs">
            Evaluating color tones, category structure, formality rating, and versatility index...
          </p>
        </div>
      )}

      {/* STEP 3: REVIEW & EDIT DETECTED ATTRIBUTES */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-stone-100/70 rounded-xl">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt="Uploaded"
                className="w-14 h-14 rounded-lg object-cover border border-stone-200"
              />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-stone-200 flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-stone-400" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <Badge variant="success">AI Detected</Badge>
                <span className="text-xs font-semibold text-neutral-900">
                  {versatilityScore}/100 Versatility
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-1 line-clamp-1">{stylingTips}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-semibold text-stone-700 block mb-1">Garment Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. White Oxford Shirt"
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WardrobeCategory)}
                className="w-full h-9 rounded-xl border border-stone-200 bg-white px-3 text-xs text-neutral-900"
              >
                <option value="tops">Tops</option>
                <option value="bottoms">Bottoms</option>
                <option value="shoes">Shoes</option>
                <option value="outerwear">Outerwear</option>
                <option value="accessories">Accessories</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">Color</label>
              <Input
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. White"
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">Fit</label>
              <select
                value={fit}
                onChange={(e) => setFit(e.target.value)}
                className="w-full h-9 rounded-xl border border-stone-200 bg-white px-3 text-xs text-neutral-900"
              >
                <option value="Slim">Slim</option>
                <option value="Regular">Regular</option>
                <option value="Straight">Straight</option>
                <option value="Oversized">Oversized</option>
                <option value="Relaxed">Relaxed</option>
                <option value="Tailored">Tailored</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">Primary Style</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full h-9 rounded-xl border border-stone-200 bg-white px-3 text-xs text-neutral-900"
              >
                <option value="Smart Casual">Smart Casual</option>
                <option value="Minimal">Minimal</option>
                <option value="Casual">Casual</option>
                <option value="Streetwear">Streetwear</option>
                <option value="Formal">Formal</option>
                <option value="Athleisure">Athleisure</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">Brand (Optional)</label>
              <Input
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Arket, Uniqlo"
                className="h-9 text-xs"
              />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">
                Formality Level ({formality}/10)
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={formality}
                onChange={(e) => setFormality(Number(e.target.value))}
                className="w-full accent-neutral-950 mt-1.5"
              />
            </div>

            <div>
              <label className="font-semibold text-stone-700 block mb-1">
                Versatility Score ({versatilityScore}/100)
              </label>
              <input
                type="range"
                min="50"
                max="100"
                value={versatilityScore}
                onChange={(e) => setVersatilityScore(Number(e.target.value))}
                className="w-full accent-neutral-950 mt-1.5"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-stone-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setStep(1)}
              className="gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSaveItem}
              isLoading={isSaving}
              className="gap-1.5"
            >
              <span>Save to Wardrobe</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* STEP 4: SUCCESS */}
      {step === 4 && (
        <div className="py-8 flex flex-col items-center text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
            <Check className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-neutral-950">Successfully Added</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-xs">
            {name} is now ready to be mixed and matched by your AI Stylist.
          </p>
        </div>
      )}
    </Modal>
  );
}
