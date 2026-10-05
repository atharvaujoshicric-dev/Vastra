'use client';

import React, { useState } from 'react';
import { WardrobeItem } from '@/types';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { getWardrobeImage, getColorHex, getCategoryBadgeClass } from '@/lib/wardrobe/imageHelper';
import { getCompatibleItems } from '@/lib/ai/stylist';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { Sparkles, Trash2, Edit3, CheckCircle2 } from 'lucide-react';
import { formatDate, timeAgo, formatCurrency } from '@/lib/utils';

interface WardrobeItemDetailModalProps {
  item: WardrobeItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function WardrobeItemDetailModal({ item, isOpen, onClose }: WardrobeItemDetailModalProps) {
  const { items, outfits, deleteItem, updateItem } = useWardrobe();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  if (!item) return null;

  const imageUrl = getWardrobeImage(item);
  const colorHex = getColorHex(item.color);
  const compatibleItems = getCompatibleItems(item, items);

  // Count outfits containing this item
  const outfitsWithItem = outfits.filter((o) => o.items?.some((i) => i.id === item.id));

  const handleDelete = async () => {
    if (confirm(`Remove "${item.name}" from your wardrobe?`)) {
      setIsDeleting(true);
      await deleteItem(item.id);
      setIsDeleting(false);
      onClose();
    }
  };

  const handleStartEdit = () => {
    setEditName(item.name);
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (editName.trim()) {
      await updateItem(item.id, { name: editName.trim() });
    }
    setIsEditing(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Image */}
        <div className="md:col-span-5 flex flex-col">
          <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-stone-100 border border-stone-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt={item.name} className="w-full h-full object-cover" />
            <div className="absolute top-3 left-3">
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${getCategoryBadgeClass(
                  item.category
                )}`}
              >
                {item.category}
              </span>
            </div>
            <div className="absolute top-3 right-3 bg-neutral-950/80 backdrop-blur-md text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{item.versatility_score}% Versatility</span>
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

        {/* Right Column: Details & Styling Analysis */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-4">
          <div>
            {/* Title / Edit Mode */}
            <div className="flex items-start justify-between gap-2">
              {isEditing ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-stone-300 rounded-xl text-base font-semibold"
                  />
                  <Button size="sm" variant="primary" onClick={handleSaveEdit}>
                    Save
                  </Button>
                </div>
              ) : (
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
              )}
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
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getWardrobeImage(compat)}
                          alt={compat.name}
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

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-stone-200">
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              isLoading={isDeleting}
              className="gap-1.5 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </Button>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleStartEdit}
                className="gap-1.5 text-xs"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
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
                className="gap-1.5 text-xs"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Worn Today</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
