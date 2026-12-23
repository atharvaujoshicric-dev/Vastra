/**
 * Pure client-side dominant color extractor using HTML5 Canvas.
 * Requires zero external API keys — inspects real pixels in the center
 * region of any uploaded garment photo and maps to the closest wardrobe hue.
 */

const REFERENCE_COLORS: Array<{ name: string; hex: string; rgb: [number, number, number] }> = [
  { name: 'White', hex: '#FFFFFF', rgb: [244, 244, 240] },
  { name: 'Cream', hex: '#F5EFE6', rgb: [232, 224, 208] },
  { name: 'Beige', hex: '#D6C7B2', rgb: [204, 186, 160] },
  { name: 'Grey', hex: '#9CA3AF', rgb: [148, 152, 158] },
  { name: 'Black', hex: '#18181B', rgb: [28, 28, 32] },
  { name: 'Navy', hex: '#1E293B', rgb: [30, 46, 78] },
  { name: 'Blue', hex: '#3B82F6', rgb: [52, 108, 196] },
  { name: 'Light Blue', hex: '#93C5FD', rgb: [148, 190, 232] },
  { name: 'Olive', hex: '#4D5D43', rgb: [82, 96, 68] },
  { name: 'Brown', hex: '#78350F', rgb: [120, 74, 42] },
  { name: 'Maroon', hex: '#881337', rgb: [126, 36, 52] },
];

function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
}

export async function extractDominantGarmentColor(
  imageSrc: string
): Promise<{ colorName: string; hex: string } | null> {
  if (typeof window === 'undefined' || !imageSrc) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);

        // Sample the center 60% to avoid pure studio walls around garment edges
        const start = Math.floor(size * 0.2);
        const end = Math.ceil(size * 0.8);
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;

        for (let y = start; y < end; y++) {
          for (let x = start; x < end; x++) {
            const data = ctx.getImageData(x, y, 1, 1).data;
            if (data[3] < 200) continue; // ignore transparent
            rSum += data[0];
            gSum += data[1];
            bSum += data[2];
            count += 1;
          }
        }

        if (count === 0) {
          resolve(null);
          return;
        }

        const avg: [number, number, number] = [
          Math.round(rSum / count),
          Math.round(gSum / count),
          Math.round(bSum / count),
        ];

        let best = REFERENCE_COLORS[0];
        let bestDist = Infinity;
        for (const ref of REFERENCE_COLORS) {
          const d = colorDistance(avg, ref.rgb);
          if (d < bestDist) {
            bestDist = d;
            best = ref;
          }
        }

        const toHex = (n: number) => n.toString(16).padStart(2, '0');
        resolve({
          colorName: best.name,
          hex: `#${toHex(avg[0])}${toHex(avg[1])}${toHex(avg[2])}`,
        });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageSrc;
  });
}
