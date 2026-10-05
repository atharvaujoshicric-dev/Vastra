'use client';

import React, { useState } from 'react';
import { generateFallbackSvg } from '@/lib/wardrobe/imageHelper';

interface WardrobeImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  category?: string;
  color?: string;
  name?: string;
}

export function WardrobeImage({
  src,
  alt,
  category = 'tops',
  color = 'Black',
  name = 'Garment',
  className = '',
  loading = 'lazy',
  ...rest
}: WardrobeImageProps) {
  const fallbackSvg = generateFallbackSvg(category, color, name);
  const [hasError, setHasError] = useState(false);
  const [prevSrc, setPrevSrc] = useState(src);

  // Reset error state when prop changes without using useEffect
  if (src !== prevSrc) {
    setPrevSrc(src);
    setHasError(false);
  }

  const effectiveSrc = hasError || !src || src.trim() === '' ? fallbackSvg : src;

  return (
    <div className="relative w-full h-full overflow-hidden bg-stone-100 flex items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={effectiveSrc}
        alt={alt || name}
        loading={loading}
        onError={() => setHasError(true)}
        className={`${className} transition-opacity duration-200`}
        {...rest}
      />
    </div>
  );
}
