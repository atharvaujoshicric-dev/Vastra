'use client';

import React, { useState } from 'react';
import { WardrobeItem, WardrobeCategory, ClothingCondition } from '@/types';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getWardrobeImage, getColorHex, getCategoryBadgeClass } from '@/lib/wardrobe/imageHelper';
import { WardrobeImage } from '@/components/ui/WardrobeImage';
import { getCompatibleItems } from '@/lib/ai/stylist';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { Sparkles, Trash2, Edit3, CheckCircle2, X, Check } from 'lucide-react';
import { formatDate, timeAgo, formatCurrency } from '@/lib/utils';

interface WardrobeItemDetailModalProps {
  item: WardrobeItem | null;
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: WardrobeCategory[] = ['tops', 'bottoms', 'shoes', 'outerwear', 'accessories'];
const FITS = ['Slim', 'Regular', 'Oversized', 'Relaxed', 'Tailored', 'Athletic'];
const STYLES = ['Minimal', 'Smart Casual', 'Streetwear', 'Old Money', 'Casual', 'Formal', 'Athleisure'];
const CONDITIONS: ClothingCondition[] = ['Excellent', 'Good', 'Fair', 'Worn'];
const COMMON_COLORS = ['White', 'Black', 'Navy', 'Beige', 'Cream', 'Grey', 'Olive', 'Blue', 'Light Blue', 'Brown', 'Maroon', 'Silver', 'Gold'];

export function WardrobeItemDetailModal({ item: propItem, isOpen, onClose }: WardrobeItemDetailModalProps) {
  const { items, outfits, deleteItem, updateItem } = useWardrobe();
  // Always read the live item from context so edits immediately appear after saving
  const item = propItem ? items.find((i) => i.id === propItem.id) || propItem : null;
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Edit form state
  const [formData, setFormData] = useState({
    name: '',
    category: 'tops' as WardrobeCategory,
    subcategory: '',
    color: 'Black',
    fit: 'Regular',
    style: 'Smart Casual',
    formality: 5,
    condition: 'Excellent' as ClothingCondition,
    brand: '',
    material: '',
    purchase_price: 0,
    versatility_score: 80,
  });

  const [prevItemId, setPrevItemId] = useState(item?.id);
  if (item && item.id !== prevItemId) {
    setPrevItemId(item.id);
    setIsEditing(false);
    setShowDeleteConfirm(false);
  }

  if (!item) return null;

  const imageUrl = getWardrobeImage(item);
  const colorHex = getColorHex(formData.color || item.color);
  const compatibleItems = getCompatibleItems(item, items);

  // Count outfits containing this item
  const outfitsWithItem = outfits.filter((o) => o.items?.some((i) => i.id === item.id));

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    await deleteItem(item.id);
    setIsDeleting(false);
    setShowDeleteConfirm(false);
    onClose();
  };

  const handleStartEdit = () => {
    setFormData({
      name: item.name || '',
      category: item.category || 'tops',
      subcategory: item.subcategory || '',
      color: item.color || 'Black',
      fit: item.fit || 'Regular',
      style: item.style || 'Smart Casual',
      formality: item.formality ?? 5,
      condition: item.condition || 'Excellent',
      brand: item.brand || '',
      material: item.material || '',
      purchase_price: item.purchase_price || 0,
      versatility_score: item.versatility_score ?? 80,
    });
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!formData.name.trim()) return;
    setIsSaving(true);
    await updateItem(item.id, {
      name: formData.name.trim(),
      category: formData.category,
      subcategory: formData.subcategory.trim(),
      color: formData.color,
      fit: formData.fit,
      style: formData.style,
      formality: Number(formData.formality),
      condition: formData.condition,
      brand: formData.brand.trim() || undefined,
      material: formData.material.trim() || undefined,
      purchase_price: Number(formData.purchase_price) || 0,
      versatility_score: Number(formData.versatility_score),
    });
    setIsSaving(false);
    setIsEditing(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Column: Image & Quick Stats */}
        <div className="md:col-span-5 flex flex-col">
          <div className="relative aspect-[4/3] sm:aspect-[3/4] max-h-64 sm:max-h-none w-full rounded-2xl overflow-hidden bg-stone-100 border border-stone-200">
            <WardrobeImage
              src={imageUrl}
              alt={item.name}
              category={item.category}
              color={item.color}
              name={item.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${getCategoryBadgeClass(
                  isEditing ? formData.category : item.category
                )}`}
              >
                {isEditing ? formData.category : item.category}
              </span>
            </div>
            <div className="absolute top-3 right-3 bg-neutral-950/80 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isEditing ? formData.versatility_score : item.versatility_score}% Versatility</span>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-2 mt-3 text-center">
            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80">
              <span className="text-[10px] uppercase font-semibold text-stone-400 block">
                Total Wears
              </span>
              <span className="text-base font-bold text-neutral-900">{item.wear_count}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/80">
              <span className="text-[10px] uppercase font-semibold text-stone-400 block">
                Outfits Formed
              </span>
              <span className="text-base font-bold text-neutral-900">{outfitsWithItem.length}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Details or Full Edit Form */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-4">
          {isEditing ? (
            /* EDIT FORM MODE */
            <div className="space-y-3.5 max-h-[70vh] overflow-y-auto pr-1">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                <h3 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-amber-600" />
                  Edit Garment Details
                </h3>
                <span className="text-xs text-stone-400">All fields customizable</span>
              </div>

              <div>
                <label className="font-semibold text-xs text-stone-700 block mb-1">Item Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. White Oxford Shirt"
                  className="h-9 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as WardrobeCategory })}
                    className="w-full h-9 rounded-xl border border-stone-300 px-2.5 text-xs bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Subcategory</label>
                  <Input
                    value={formData.subcategory}
                    onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                    placeholder="e.g. Oxford Shirt, Chinos"
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Color</label>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-full border border-black/10 shrink-0"
                      style={{ backgroundColor: colorHex }}
                    />
                    <select
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      className="w-full h-9 rounded-xl border border-stone-300 px-2 text-xs bg-white text-stone-800"
                    >
                      {!COMMON_COLORS.includes(formData.color) && (
                        <option value={formData.color}>{formData.color}</option>
                      )}
                      {COMMON_COLORS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Fit</label>
                  <select
                    value={formData.fit}
                    onChange={(e) => setFormData({ ...formData, fit: e.target.value })}
                    className="w-full h-9 rounded-xl border border-stone-300 px-2.5 text-xs bg-white text-stone-800"
                  >
                    {FITS.map((fit) => (
                      <option key={fit} value={fit}>
                        {fit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Style Archetype</label>
                  <select
                    value={formData.style}
                    onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                    className="w-full h-9 rounded-xl border border-stone-300 px-2.5 text-xs bg-white text-stone-800"
                  >
                    {STYLES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Condition</label>
                  <select
                    value={formData.condition}
                    onChange={(e) => setFormData({ ...formData, condition: e.target.value as ClothingCondition })}
                    className="w-full h-9 rounded-xl border border-stone-300 px-2.5 text-xs bg-white text-stone-800"
                  >
                    {CONDITIONS.map((cond) => (
                      <option key={cond} value={cond}>
                        {cond}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Brand</label>
                  <Input
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    placeholder="e.g. Uniqlo, Zara"
                    className="h-9 text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Material</label>
                  <Input
                    value={formData.material}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                    placeholder="e.g. 100% Cotton, Linen"
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">Purchase Price (₹)</label>
                  <Input
                    type="number"
                    value={formData.purchase_price}
                    onChange={(e) => setFormData({ ...formData, purchase_price: Number(e.target.value) })}
                    className="h-9 text-xs"
                  />
                </div>

                <div>
                  <label className="font-semibold text-stone-700 block mb-1">
                    Formality Rating ({formData.formality}/10)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={formData.formality}
                    onChange={(e) => setFormData({ ...formData, formality: Number(e.target.value) })}
                    className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-neutral-900 mt-2"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-xs text-stone-700 flex justify-between mb-1">
                  <span>Versatility Index</span>
                  <span className="text-amber-600 font-bold">{formData.versatility_score}%</span>
                </label>
                <input
                  type="range"
                  min="40"
                  max="100"
                  value={formData.versatility_score}
                  onChange={(e) => setFormData({ ...formData, versatility_score: Number(e.target.value) })}
                  className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
                />
              </div>

              {/* Edit Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                  className="gap-1 text-xs"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSaveEdit}
                  isLoading={isSaving}
                  className="gap-1.5 text-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </Button>
              </div>
            </div>
          ) : (
            /* VIEW DETAILS MODE */
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold text-neutral-950 font-serif">{item.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="w-3 h-3 rounded-full border border-black/10 inline-block"
                      style={{ backgroundColor: colorHex }}
                    />
                    <span className="text-xs text-stone-600 font-medium">
                      {item.color} • {item.fit} Fit • {item.style}
                    </span>
                  </div>
                </div>
              </div>

              {/* AI Analysis Box */}
              <div className="mt-4 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/60 text-xs">
                <div className="flex items-center gap-1.5 text-amber-900 font-semibold mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>AI Styling Analysis</span>
                </div>
                <p className="text-stone-700 leading-relaxed">
                  {item.ai_analysis?.styling_tips ||
                    'Versatile neutral garment. Ideal anchor piece for smart-casual tailoring or relaxed modern ensembles.'}
                </p>
                {item.ai_analysis?.detected_features && item.ai_analysis.detected_features.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {item.ai_analysis.detected_features.map((feat, idx) => (
                      <span
                        key={idx}
                        className="bg-white/90 text-stone-700 text-[10px] font-medium px-2 py-0.5 rounded-md border border-amber-200/50"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                <div>
                  <span className="text-stone-400 block font-medium">Brand</span>
                  <span className="font-semibold text-neutral-900">{item.brand || 'Unbranded'}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Material</span>
                  <span className="font-semibold text-neutral-900">{item.material || 'Standard Cotton'}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Formality</span>
                  <span className="font-semibold text-neutral-900">{item.formality} / 10</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Condition</span>
                  <span className="font-semibold text-neutral-900">{item.condition}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Last Worn</span>
                  <span className="font-semibold text-neutral-900">{timeAgo(item.last_worn)}</span>
                </div>
                <div>
                  <span className="text-stone-400 block font-medium">Purchase Info</span>
                  <span className="font-semibold text-neutral-900">
                    {item.purchase_price ? formatCurrency(item.purchase_price) : 'N/A'}{' '}
                    {item.purchase_date ? `(${formatDate(item.purchase_date)})` : ''}
                  </span>
                </div>
              </div>

              {/* Matching Items Preview */}
              {compatibleItems.length > 0 && (
                <div className="mt-4 pt-3 border-t border-stone-100">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 block mb-2">
                    Compatible Pieces in Your Wardrobe
                  </span>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {compatibleItems.map((compat) => (
                      <div
                        key={compat.id}
                        className="w-14 shrink-0 flex flex-col items-center text-center"
                        title={compat.name}
                      >
                        <div className="w-12 h-14 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 mb-1">
                          <WardrobeImage
                            src={getWardrobeImage(compat)}
                            alt={compat.name}
                            category={compat.category}
                            color={compat.color}
                            name={compat.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="text-[9px] font-medium text-stone-600 line-clamp-1">
                          {compat.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Delete Confirmation Prompt */}
          {showDeleteConfirm && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in pt-3 mt-3">
              <div className="flex items-center gap-2 text-xs text-rose-950 font-medium">
                <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Remove this garment? Outfits containing it will be automatically updated.</span>
              </div>
              <div className="flex items-center gap-2 shrink-0 justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                  className="h-8 text-xs px-3 bg-white hover:bg-stone-50"
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  isLoading={isDeleting}
                  className="h-8 text-xs px-3 bg-rose-600 hover:bg-rose-700 text-white"
                >
                  Yes, Remove
                </Button>
              </div>
            </div>
          )}

          {/* Action Buttons (shown only in view mode when not confirming delete) */}
          {!isEditing && !showDeleteConfirm && (
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3 pt-3 sm:pt-4 border-t border-stone-200">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setShowDeleteConfirm(true)}
                className="gap-1.5 text-xs h-9 justify-center"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleStartEdit}
                  className="flex-1 sm:flex-initial gap-1.5 text-xs h-9 justify-center"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Item</span>
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    updateItem(item.id, {
                      last_worn: new Date().toISOString(),
                      wear_count: (item.wear_count || 0) + 1,
                    });
                    onClose();
                  }}
                  className="flex-1 sm:flex-initial gap-1.5 text-xs h-9 justify-center"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Worn</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
