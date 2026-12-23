'use client';

import React, { useMemo, useState } from 'react';
import { WardrobeItem } from '@/types';
import { getColorHex } from '@/lib/wardrobe/imageHelper';

interface ColorPaletteWheelProps {
  items: WardrobeItem[];
  title?: string;
  subtitle?: string;
  mode?: 'outfit' | 'wardrobe';
  compact?: boolean;
}

const COLOR_ANGLES: Record<string, number> = {
  maroon: 0,
  brown: 32,
  gold: 48,
  tan: 42,
  beige: 58,
  cream: 72,
  olive: 105,
  green: 135,
  'light blue': 205,
  blue: 222,
  'dark blue': 238,
  navy: 245,
  white: 275,
  silver: 295,
  grey: 315,
  gray: 315,
  charcoal: 332,
  black: 345,
};

function getAngle(color: string): number {
  const norm = color.toLowerCase().trim();
  if (norm in COLOR_ANGLES) return COLOR_ANGLES[norm];
  let hash = 0;
  for (let i = 0; i < norm.length; i++) hash = norm.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash) % 360;
}

function getHarmonyArchetype(uniqueColors: string[]): { label: string; note: string } {
  const lower = uniqueColors.map((c) => c.toLowerCase().trim());
  if (lower.length === 0) return { label: 'Empty Palette', note: 'Add garments to visualize harmony.' };
  if (lower.length === 1) return { label: 'Monochrome', note: 'Single-hue precision creates an elongating silhouette.' };

  const neutrals = new Set(['white', 'black', 'grey', 'gray', 'navy', 'beige', 'cream', 'silver', 'charcoal']);
  const earth = new Set(['olive', 'brown', 'beige', 'cream', 'tan', 'gold']);
  const hasBlack = lower.includes('black') || lower.includes('navy');
  const hasWhite = lower.includes('white') || lower.includes('cream');

  if (lower.every((c) => earth.has(c))) {
    return { label: 'Tonal Earth', note: 'Warm analogous tones deliver effortless organic depth.' };
  }
  if (lower.length === 2 && hasBlack && hasWhite) {
    return { label: 'High-Contrast Neutral', note: 'Sharp light-to-dark tension for timeless editorial clarity.' };
  }
  if (lower.every((c) => neutrals.has(c))) {
    return { label: 'Curated Neutral', note: 'Low visual noise allows fabric texture and fit to lead.' };
  }
  if (lower.length <= 3) {
    return { label: 'Balanced Triad', note: 'Hits the golden 3-color rule with disciplined contrast.' };
  }
  return { label: 'Expressive Mix', note: 'Keep one dominant neutral anchoring these accent hues.' };
}

export function ColorPaletteWheel({
  items,
  title = 'Palette Harmony Wheel',
  subtitle,
  mode = 'outfit',
  compact = false,
}: ColorPaletteWheelProps) {
  const [activeColor, setActiveColor] = useState<string | null>(null);

  const colorStats = useMemo(() => {
    const map = new Map<string, { color: string; count: number; hex: string; angle: number }>();
    items.forEach((item) => {
      const label = item.color?.trim() || 'White';
      const key = label.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          color: label,
          count: 1,
          hex: getColorHex(label),
          angle: getAngle(label),
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [items]);

  const archetype = useMemo(
    () => getHarmonyArchetype(colorStats.map((c) => c.color)),
    [colorStats]
  );

  const size = compact ? 188 : 228;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = compact ? 74 : 88;
  const nodeR = compact ? 58 : 70;

  const nodes = useMemo(() => {
    const maxCount = Math.max(1, ...colorStats.map((c) => c.count));
    return colorStats.map((entry) => {
      const rad = ((entry.angle - 90) * Math.PI) / 180;
      const x = cx + Math.cos(rad) * nodeR;
      const y = cy + Math.sin(rad) * nodeR;
      const dotSize = mode === 'wardrobe' ? 6 + (entry.count / maxCount) * 8 : 8.5;
      return { ...entry, x, y, dotSize };
    });
  }, [colorStats, cx, cy, nodeR, mode]);

  const polygonPoints =
    nodes.length >= 2 && nodes.length <= 6
      ? nodes.map((n) => `${n.x.toFixed(1)},${n.y.toFixed(1)}`).join(' ')
      : null;

  const highlighted = activeColor
    ? colorStats.find((c) => c.color.toLowerCase() === activeColor.toLowerCase())
    : null;

  return (
    <div className="bg-[#fffdf9] rounded-3xl border border-[#dfd8cc] p-4 sm:p-5 space-y-3 shadow-[0_2px_16px_rgba(20,20,19,0.03)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#a67c37] font-semibold block">
            {mode === 'wardrobe' ? 'PALETTE DNA' : 'LIVE CHROMATIC MAP'}
          </span>
          <h4 className="text-sm font-bold font-serif text-neutral-950">{title}</h4>
          {subtitle && <p className="text-[11px] text-stone-500 mt-0.5">{subtitle}</p>}
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f5ecda] text-[#7c5a20] border border-[#e6d5b2] shrink-0">
          {archetype.label}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        {/* SVG Luxury Color Geometry Wheel */}
        <div className="relative shrink-0">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="select-none"
            role="img"
            aria-label={title}
          >
            <defs>
              <radialGradient id="wheelBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fffdf9" />
                <stop offset="100%" stopColor="#f3efe7" />
              </radialGradient>
            </defs>

            <circle cx={cx} cy={cy} r={outerR} fill="url(#wheelBg)" stroke="#dfd8cc" strokeWidth="1" />
            <circle cx={cx} cy={cy} r={nodeR} fill="none" stroke="#d4cbba" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx={cx} cy={cy} r={compact ? 28 : 34} fill="#fffdf9" stroke="#e5dfd3" strokeWidth="1" />

            {/* Cardinal registration ticks */}
            {[0, 90, 180, 270].map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={cx + Math.cos(rad) * (outerR - 6)}
                  y1={cy + Math.sin(rad) * (outerR - 6)}
                  x2={cx + Math.cos(rad) * (outerR + 2)}
                  y2={cy + Math.sin(rad) * (outerR + 2)}
                  stroke="#a67c37"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
              );
            })}

            {/* Connecting harmony polygon or lines */}
            {polygonPoints ? (
              <polygon
                points={polygonPoints}
                fill="rgba(166,124,55,0.10)"
                stroke="#a67c37"
                strokeWidth="1.25"
                strokeOpacity="0.65"
              />
            ) : (
              nodes.map((node) => (
                <line
                  key={`ray-${node.color}`}
                  x1={cx}
                  y1={cy}
                  x2={node.x}
                  y2={node.y}
                  stroke="#a67c37"
                  strokeWidth="0.9"
                  strokeOpacity={
                    !activeColor || activeColor.toLowerCase() === node.color.toLowerCase() ? 0.55 : 0.14
                  }
                />
              ))
            )}

            {/* Center readout */}
            <text
              x={cx}
              y={cy - 2}
              textAnchor="middle"
              className="fill-neutral-950 font-serif font-bold"
              fontSize={compact ? 17 : 20}
            >
              {highlighted ? highlighted.count : colorStats.length}
            </text>
            <text
              x={cx}
              y={cy + 11}
              textAnchor="middle"
              className="fill-stone-500 font-mono uppercase"
              fontSize="7.5"
              letterSpacing="1.2"
            >
              {highlighted ? 'pieces' : 'hues'}
            </text>

            {/* Interactive color nodes */}
            {nodes.map((node) => {
              const isSelected = activeColor?.toLowerCase() === node.color.toLowerCase();
              return (
                <g
                  key={node.color}
                  onMouseEnter={() => setActiveColor(node.color)}
                  onMouseLeave={() => setActiveColor(null)}
                  onClick={() => setActiveColor(isSelected ? null : node.color)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.dotSize + 4}
                      fill="none"
                      stroke="#a67c37"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.dotSize}
                    fill={node.hex}
                    stroke={node.hex.toLowerCase() === '#ffffff' ? '#a8a29e' : '#fffdf9'}
                    strokeWidth="2"
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Swatch Legend & Insight */}
        <div className="flex-1 w-full space-y-2.5 min-w-0">
          <p className="text-xs text-stone-600 leading-relaxed italic font-serif">
            &ldquo;{archetype.note}&rdquo;
          </p>

          <div className="flex flex-wrap gap-1.5">
            {colorStats.slice(0, mode === 'wardrobe' ? 8 : 6).map((stat) => {
              const isSelected = activeColor?.toLowerCase() === stat.color.toLowerCase();
              return (
                <button
                  key={stat.color}
                  type="button"
                  onMouseEnter={() => setActiveColor(stat.color)}
                  onMouseLeave={() => setActiveColor(null)}
                  onClick={() => setActiveColor(isSelected ? null : stat.color)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-neutral-950 text-white border-neutral-950'
                      : 'bg-white text-stone-700 border-[#e5dfd3] hover:border-[#a67c37]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: stat.hex }}
                  />
                  <span className="truncate">{stat.color}</span>
                  {mode === 'wardrobe' && (
                    <span className={`font-mono text-[10px] ${isSelected ? 'text-[#d6b87c]' : 'text-stone-400'}`}>
                      {stat.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
