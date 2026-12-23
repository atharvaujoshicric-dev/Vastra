import { WardrobeItem, WardrobeCategory } from '@/types';

interface GarmentColorPalette {
  main: string;
  shade: string;
  light: string;
  stroke: string;
  text: string;
  subtext: string;
  accent: string;
  isLight: boolean;
}

export function getGarmentColorPalette(colorName: string = ''): GarmentColorPalette {
  const norm = colorName.toLowerCase().trim();
  switch (norm) {
    case 'white':
      return {
        main: '#FFFFFF',
        shade: '#E2E8F0',
        light: '#FFFFFF',
        stroke: '#CBD5E1',
        text: '#0F172A',
        subtext: '#64748B',
        accent: '#94A3B8',
        isLight: true,
      };
    case 'black':
      return {
        main: '#18181B',
        shade: '#09090B',
        light: '#27272A',
        stroke: '#3F3F46',
        text: '#F8FAFC',
        subtext: '#A1A1AA',
        accent: '#52525B',
        isLight: false,
      };
    case 'navy':
      return {
        main: '#1E293B',
        shade: '#0F172A',
        light: '#334155',
        stroke: '#475569',
        text: '#F8FAFC',
        subtext: '#94A3B8',
        accent: '#38BDF8',
        isLight: false,
      };
    case 'beige':
      return {
        main: '#D6C7B2',
        shade: '#BCA88E',
        light: '#E5DCCE',
        stroke: '#A89274',
        text: '#292524',
        subtext: '#78716C',
        accent: '#78350F',
        isLight: true,
      };
    case 'grey':
    case 'gray':
      return {
        main: '#9CA3AF',
        shade: '#6B7280',
        light: '#D1D5DB',
        stroke: '#4B5563',
        text: '#111827',
        subtext: '#4B5563',
        accent: '#374151',
        isLight: true,
      };
    case 'olive':
      return {
        main: '#4D5D43',
        shade: '#384530',
        light: '#657A59',
        stroke: '#283322',
        text: '#F8FAFC',
        subtext: '#D1D5DB',
        accent: '#84CC16',
        isLight: false,
      };
    case 'light blue':
      return {
        main: '#93C5FD',
        shade: '#60A5FA',
        light: '#BFDBFE',
        stroke: '#3B82F6',
        text: '#0F172A',
        subtext: '#1E3A8A',
        accent: '#2563EB',
        isLight: true,
      };
    case 'blue':
      return {
        main: '#2563EB',
        shade: '#1D4ED8',
        light: '#60A5FA',
        stroke: '#1E40AF',
        text: '#FFFFFF',
        subtext: '#DBEAFE',
        accent: '#93C5FD',
        isLight: false,
      };
    case 'dark blue':
      return {
        main: '#172554',
        shade: '#0F172A',
        light: '#1E3A8A',
        stroke: '#1E40AF',
        text: '#FFFFFF',
        subtext: '#93C5FD',
        accent: '#38BDF8',
        isLight: false,
      };
    case 'brown':
      return {
        main: '#78350F',
        shade: '#451A03',
        light: '#92400E',
        stroke: '#371502',
        text: '#FEF3C7',
        subtext: '#D97706',
        accent: '#F59E0B',
        isLight: false,
      };
    case 'maroon':
      return {
        main: '#881337',
        shade: '#4C0519',
        light: '#BE123C',
        stroke: '#350311',
        text: '#FFE4E6',
        subtext: '#FDA4AF',
        accent: '#FB7185',
        isLight: false,
      };
    case 'silver':
      return {
        main: '#CBD5E1',
        shade: '#94A3B8',
        light: '#F1F5F9',
        stroke: '#64748B',
        text: '#0F172A',
        subtext: '#475569',
        accent: '#38BDF8',
        isLight: true,
      };
    case 'gold':
      return {
        main: '#F59E0B',
        shade: '#B45309',
        light: '#FDE68A',
        stroke: '#92400E',
        text: '#451A03',
        subtext: '#78350F',
        accent: '#D97706',
        isLight: true,
      };
    default:
      return {
        main: '#E4E4E7',
        shade: '#D4D4D8',
        light: '#F4F4F5',
        stroke: '#A1A1AA',
        text: '#18181B',
        subtext: '#71717A',
        accent: '#09090B',
        isLight: true,
      };
  }
}

/**
 * Generates an ultra-crisp editorial SVG studio illustration for the exact cloth type & color.
 */
export function generateStudioGarmentSvg(
  item: Partial<WardrobeItem> & { name?: string; category?: string; color?: string; subcategory?: string }
): string {
  const category = (item.category || 'tops').toLowerCase();
  const name = item.name || 'Garment';
  const nameLower = name.toLowerCase();
  const subcatLower = (item.subcategory || '').toLowerCase();
  const color = item.color || 'Black';
  const c = getGarmentColorPalette(color);

  // Background and pedestal setup
  let garmentSvgContent = '';

  if (category === 'tops') {
    if (nameLower.includes('polo')) {
      // POLO SHIRT
      garmentSvgContent = `
        <!-- Polo Body & Sleeves -->
        <path d="M125 150 L80 185 L95 210 L125 190 L125 350 L275 350 L275 190 L305 210 L320 185 L275 150 L235 140 L200 165 L165 140 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Sleeve ribbed cuffs -->
        <path d="M80 185 L95 210" stroke="${c.shade}" stroke-width="4"/>
        <path d="M320 185 L305 210" stroke="${c.shade}" stroke-width="4"/>
        <!-- Polo Collar -->
        <path d="M165 140 L200 165 L175 185 L145 155 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <path d="M235 140 L200 165 L225 185 L255 155 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Placket & Buttons -->
        <rect x="194" y="165" width="12" height="50" rx="3" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1.5"/>
        <circle cx="200" cy="180" r="2.5" fill="${c.isLight ? '#475569' : '#FFFFFF'}"/>
        <circle cx="200" cy="200" r="2.5" fill="${c.isLight ? '#475569' : '#FFFFFF'}"/>
        <!-- Hem line -->
        <line x1="125" y1="340" x2="275" y2="340" stroke="${c.stroke}" stroke-dasharray="3,3" stroke-width="1.5"/>
      `;
    } else if (nameLower.includes('t-shirt') || subcatLower.includes('t-shirt')) {
      // CREWNECK T-SHIRT
      const isOversized = nameLower.includes('oversized') || item.fit === 'Oversized';
      const bodyWidthLeft = isOversized ? 115 : 125;
      const bodyWidthRight = isOversized ? 285 : 275;
      const sleeveLeft = isOversized ? 65 : 75;
      const sleeveRight = isOversized ? 335 : 325;

      garmentSvgContent = `
        <!-- T-Shirt Silhouette -->
        <path d="M135 145 L${sleeveLeft} 190 L${sleeveLeft + 20} 220 L${bodyWidthLeft} 195 L${bodyWidthLeft} 355 L${bodyWidthRight} 355 L${bodyWidthRight} 195 L${sleeveRight - 20} 220 L${sleeveRight} 190 L265 145 C240 165 160 165 135 145 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Ribbed Crewneck Collar -->
        <path d="M150 140 C175 162 225 162 250 140 C238 152 212 158 200 158 C188 158 162 152 150 140 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Clean hem stitches -->
        <line x1="${bodyWidthLeft}" y1="345" x2="${bodyWidthRight}" y2="345" stroke="${c.stroke}" stroke-dasharray="3,3" stroke-width="1.5"/>
        <line x1="${sleeveLeft + 5}" y1="208" x2="${sleeveLeft + 22}" y2="218" stroke="${c.stroke}" stroke-dasharray="2,2" stroke-width="1.5"/>
        <line x1="${sleeveRight - 5}" y1="208" x2="${sleeveRight - 22}" y2="218" stroke="${c.stroke}" stroke-dasharray="2,2" stroke-width="1.5"/>
      `;
    } else {
      // OXFORD / DRESS / FORMAL SHIRT
      garmentSvgContent = `
        <!-- Shirt Torso -->
        <path d="M130 148 L80 185 L98 215 L128 192 L128 355 L272 355 L272 192 L302 215 L320 185 L270 148 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Shirt Collar with sharp wings -->
        <path d="M160 135 L200 165 L170 190 L138 155 Z" fill="${c.light}" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M240 135 L200 165 L230 190 L262 155 Z" fill="${c.light}" stroke="${c.stroke}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M165 135 C185 142 215 142 235 135" stroke="${c.stroke}" stroke-width="2" fill="none"/>
        <!-- Button Placket -->
        <rect x="195" y="165" width="10" height="190" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1.5"/>
        <!-- Pearl/Horn Buttons -->
        <circle cx="200" cy="185" r="3" fill="${c.isLight ? '#475569' : '#F8FAFC'}" stroke="${c.stroke}" stroke-width="1"/>
        <circle cx="200" cy="225" r="3" fill="${c.isLight ? '#475569' : '#F8FAFC'}" stroke="${c.stroke}" stroke-width="1"/>
        <circle cx="200" cy="265" r="3" fill="${c.isLight ? '#475569' : '#F8FAFC'}" stroke="${c.stroke}" stroke-width="1"/>
        <circle cx="200" cy="305" r="3" fill="${c.isLight ? '#475569' : '#F8FAFC'}" stroke="${c.stroke}" stroke-width="1"/>
        <circle cx="200" cy="340" r="3" fill="${c.isLight ? '#475569' : '#F8FAFC'}" stroke="${c.stroke}" stroke-width="1"/>
        <!-- Left Chest Pocket -->
        <path d="M150 205 L178 205 L178 238 L164 246 L150 238 Z" fill="${c.shade}" fill-opacity="0.3" stroke="${c.stroke}" stroke-width="1.5"/>
      `;
    }
  } else if (category === 'bottoms') {
    if (nameLower.includes('jean') || subcatLower.includes('jean')) {
      // JEANS
      garmentSvgContent = `
        <!-- Jeans Legs & Waist -->
        <path d="M130 135 L270 135 L265 365 L215 365 L200 220 L185 365 L135 365 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Waistband -->
        <rect x="130" y="135" width="140" height="22" rx="4" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Rivet button -->
        <circle cx="200" cy="146" r="3.5" fill="#D97706" stroke="#92400E" stroke-width="1"/>
        <!-- Belt Loops -->
        <rect x="145" y="134" width="4" height="24" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1"/>
        <rect x="175" y="134" width="4" height="24" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1"/>
        <rect x="221" y="134" width="4" height="24" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1"/>
        <rect x="251" y="134" width="4" height="24" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1"/>
        <!-- Curved 5-pocket scoop -->
        <path d="M132 157 C150 157 162 170 162 185" fill="none" stroke="${c.stroke}" stroke-width="2"/>
        <path d="M268 157 C250 157 238 170 238 185" fill="none" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Fly Stitches -->
        <path d="M200 157 L200 195 C195 205 185 205 185 205" fill="none" stroke="${c.stroke}" stroke-dasharray="2,2" stroke-width="1.5"/>
        <!-- Leg Inseams -->
        <line x1="200" y1="220" x2="200" y2="157" stroke="${c.stroke}" stroke-width="1.5"/>
      `;
    } else if (nameLower.includes('cargo')) {
      // CARGO PANTS
      garmentSvgContent = `
        <!-- Cargo Body -->
        <path d="M125 135 L275 135 L268 365 L218 365 L200 220 L182 365 L132 365 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Waistband -->
        <rect x="125" y="135" width="150" height="22" rx="3" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Left Side Cargo Pocket -->
        <rect x="118" y="220" width="26" height="38" rx="4" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <path d="M118 220 L131 230 L144 220" fill="${c.light}" stroke="${c.stroke}" stroke-width="1.5"/>
        <!-- Right Side Cargo Pocket -->
        <rect x="256" y="220" width="26" height="38" rx="4" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <path d="M256 220 L269 230 L282 220" fill="${c.light}" stroke="${c.stroke}" stroke-width="1.5"/>
        <!-- Knee Seams -->
        <line x1="140" y1="280" x2="175" y2="280" stroke="${c.stroke}" stroke-width="1.5"/>
        <line x1="225" y1="280" x2="260" y2="280" stroke="${c.stroke}" stroke-width="1.5"/>
      `;
    } else {
      // CHINOS & TAILORED TROUSERS
      garmentSvgContent = `
        <!-- Tailored Trousers Silhouette -->
        <path d="M130 135 L270 135 L262 365 L218 365 L200 215 L182 365 L138 365 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Clean Waistband -->
        <rect x="130" y="135" width="140" height="20" rx="2" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Extended closure tab -->
        <rect x="190" y="137" width="20" height="16" rx="2" fill="${c.light}" stroke="${c.stroke}" stroke-width="1.5"/>
        <!-- Slanted Trouser Pockets -->
        <line x1="135" y1="155" x2="155" y2="185" stroke="${c.stroke}" stroke-width="2"/>
        <line x1="265" y1="155" x2="245" y2="185" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Sharp Center Pressed Crease Lines -->
        <line x1="165" y1="165" x2="150" y2="365" stroke="${c.stroke}" stroke-width="1.5" stroke-opacity="0.7"/>
        <line x1="235" y1="165" x2="250" y2="365" stroke="${c.stroke}" stroke-width="1.5" stroke-opacity="0.7"/>
      `;
    }
  } else if (category === 'shoes') {
    if (nameLower.includes('sneaker') || nameLower.includes('running')) {
      // SNEAKERS / ATHLETIC
      const isWhite = c.main === '#FFFFFF';
      const soleColor = isWhite ? '#F1F5F9' : '#FFFFFF';

      garmentSvgContent = `
        <!-- Sneaker Silhouette (Side Profile) -->
        <path d="M90 280 Q105 230 155 225 L190 215 L235 240 L300 270 Q320 285 320 305 L80 305 Q80 295 90 280 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Flat Rubber Cupsole -->
        <path d="M78 305 L322 305 Q325 320 315 325 L85 325 Q75 320 78 305 Z" fill="${soleColor}" stroke="#CBD5E1" stroke-width="2"/>
        <!-- Sole Tread Pattern -->
        <line x1="85" y1="315" x2="315" y2="315" stroke="#E2E8F0" stroke-width="2"/>
        <!-- Padded Collar / Ankle Opening -->
        <path d="M150 225 Q170 235 190 215" stroke="${c.stroke}" stroke-width="3" fill="none"/>
        <!-- Eyelets and Laces -->
        <circle cx="205" cy="225" r="2" fill="${c.stroke}"/>
        <circle cx="220" cy="235" r="2" fill="${c.stroke}"/>
        <circle cx="235" cy="245" r="2" fill="${c.stroke}"/>
        <line x1="202" y1="223" x2="223" y2="237" stroke="${isWhite ? '#64748B' : '#FFFFFF'}" stroke-width="2"/>
        <line x1="217" y1="233" x2="238" y2="247" stroke="${isWhite ? '#64748B' : '#FFFFFF'}" stroke-width="2"/>
        <!-- Perforated Toe Cap -->
        <path d="M260 265 Q290 275 305 295" stroke="${c.stroke}" stroke-width="1.5" stroke-dasharray="2,2" fill="none"/>
      `;
    } else if (nameLower.includes('loafer')) {
      // PENNY LOAFER
      garmentSvgContent = `
        <!-- Loafer Silhouette -->
        <path d="M85 275 Q100 235 145 235 L190 230 L250 245 Q315 270 320 295 L80 295 Q80 285 85 275 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Dress Sole & Stacked Low Heel -->
        <path d="M78 295 L322 295 L320 305 L80 305 Z" fill="#451A03" stroke="#292524" stroke-width="2"/>
        <rect x="80" y="305" width="40" height="12" fill="#292524" stroke="#1C1917" stroke-width="1.5"/>
        <!-- Apron Stitch Line -->
        <path d="M190 232 Q260 245 285 275" stroke="${c.light}" stroke-width="2" fill="none"/>
        <!-- Penny Saddle Strap with Cutout -->
        <rect x="180" y="235" width="28" height="30" rx="3" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1.5"/>
        <ellipse cx="194" cy="250" rx="6" ry="3" fill="${c.main}" stroke="${c.stroke}" stroke-width="1"/>
      `;
    } else {
      // FORMAL OXFORD / DERBY DRESS SHOES
      garmentSvgContent = `
        <!-- Oxford Dress Shoe Silhouette -->
        <path d="M85 275 Q100 230 145 225 L185 220 L240 240 Q310 265 325 295 L80 295 Q80 285 85 275 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Dress Sole & Stacked Heel -->
        <path d="M78 295 L325 295 L323 305 L80 305 Z" fill="#09090B" stroke="#000000" stroke-width="2"/>
        <rect x="80" y="305" width="42" height="14" fill="#09090B" stroke="#000000" stroke-width="1.5"/>
        <!-- Polished Toe Cap Seam -->
        <path d="M260 250 Q285 265 305 290" stroke="${c.light}" stroke-width="2" fill="none"/>
        <!-- Closed Lacing System -->
        <line x1="175" y1="225" x2="195" y2="235" stroke="${c.light}" stroke-width="2"/>
        <line x1="178" y1="235" x2="198" y2="245" stroke="${c.light}" stroke-width="2"/>
      `;
    }
  } else if (category === 'outerwear') {
    if (nameLower.includes('bomber')) {
      // BOMBER JACKET
      garmentSvgContent = `
        <!-- Bomber Silhouette -->
        <path d="M125 150 L65 190 L85 230 L115 200 L115 340 L285 340 L285 200 L315 230 L335 190 L275 150 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Ribbed Baseball Collar -->
        <path d="M150 145 C175 160 225 160 250 145" stroke="${c.shade}" stroke-width="8" stroke-linecap="round" fill="none"/>
        <!-- Front Zipper -->
        <line x1="200" y1="152" x2="200" y2="340" stroke="#94A3B8" stroke-width="3"/>
        <rect x="197" y="165" width="6" height="12" rx="2" fill="#E2E8F0"/>
        <!-- Ribbed Hem -->
        <rect x="115" y="335" width="170" height="18" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Sleeve Zip Pocket -->
        <rect x="75" y="200" width="12" height="20" rx="2" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1.5"/>
      `;
    } else if (nameLower.includes('hoodie')) {
      // GREY HOODIE
      garmentSvgContent = `
        <!-- Hoodie Body -->
        <path d="M125 150 L65 195 L85 235 L118 205 L118 345 L282 345 L282 205 L315 235 L335 195 L275 150 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Crossover Hood Silhouette -->
        <path d="M145 155 Q200 110 255 155 Q200 170 145 155 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Drawstrings -->
        <path d="M185 165 L182 205" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M215 165 L218 205" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Kangaroo Pocket -->
        <path d="M145 285 L255 285 L245 335 L155 335 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
      `;
    } else {
      // DENIM / OVERSHIRT JACKET
      garmentSvgContent = `
        <!-- Trucker Jacket Silhouette -->
        <path d="M125 145 L70 185 L90 220 L120 195 L120 345 L280 345 L280 195 L310 220 L330 185 L275 145 Z" fill="${c.main}" stroke="${c.stroke}" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Point Collar -->
        <path d="M150 142 L200 165 L165 180 L135 152 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <path d="M250 142 L200 165 L235 180 L265 152 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="2"/>
        <!-- Chest Flap Pockets -->
        <path d="M135 200 L168 200 L168 228 L152 235 L135 228 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1.5"/>
        <path d="M232 200 L265 200 L265 228 L248 235 L232 228 Z" fill="${c.shade}" stroke="${c.stroke}" stroke-width="1.5"/>
        <circle cx="152" cy="214" r="2.5" fill="#D97706"/>
        <circle cx="248" cy="214" r="2.5" fill="#D97706"/>
        <!-- Vertical Welt Seams -->
        <line x1="168" y1="230" x2="168" y2="345" stroke="${c.stroke}" stroke-width="1.5"/>
        <line x1="232" y1="230" x2="232" y2="345" stroke="${c.stroke}" stroke-width="1.5"/>
      `;
    }
  } else {
    // ACCESSORIES
    if (nameLower.includes('watch')) {
      // MINIMALIST WATCH
      const isBrown = color.toLowerCase().includes('brown');
      const strapColor = isBrown ? '#78350F' : '#18181B';
      const caseColor = isBrown ? '#F59E0B' : '#E2E8F0';

      garmentSvgContent = `
        <!-- Top Strap -->
        <rect x="184" y="110" width="32" height="90" rx="4" fill="${strapColor}" stroke="#3F3F46" stroke-width="1.5"/>
        <line x1="187" y1="110" x2="187" y2="195" stroke="#FFFFFF" stroke-opacity="0.3" stroke-dasharray="2,2"/>
        <line x1="213" y1="110" x2="213" y2="195" stroke="#FFFFFF" stroke-opacity="0.3" stroke-dasharray="2,2"/>
        <!-- Bottom Strap -->
        <rect x="184" y="270" width="32" height="90" rx="4" fill="${strapColor}" stroke="#3F3F46" stroke-width="1.5"/>
        <circle cx="200" cy="300" r="2" fill="#000000"/>
        <circle cx="200" cy="320" r="2" fill="#000000"/>
        <circle cx="200" cy="340" r="2" fill="#000000"/>
        <!-- Watch Case Bezel -->
        <circle cx="200" cy="235" r="46" fill="${caseColor}" stroke="#64748B" stroke-width="3"/>
        <circle cx="200" cy="235" r="40" fill="${isBrown ? '#FFFBEB' : '#0F172A'}"/>
        <!-- 3 O'clock Crown -->
        <rect x="246" y="231" width="6" height="8" rx="2" fill="${caseColor}" stroke="#475569" stroke-width="1"/>
        <!-- Minimal Dial Markers -->
        <line x1="200" y1="200" x2="200" y2="206" stroke="${isBrown ? '#78350F' : '#94A3B8'}" stroke-width="2"/>
        <line x1="200" y1="264" x2="200" y2="270" stroke="${isBrown ? '#78350F' : '#94A3B8'}" stroke-width="2"/>
        <line x1="165" y1="235" x2="171" y2="235" stroke="${isBrown ? '#78350F' : '#94A3B8'}" stroke-width="2"/>
        <line x1="229" y1="235" x2="235" y2="235" stroke="${isBrown ? '#78350F' : '#94A3B8'}" stroke-width="2"/>
        <!-- Hands (10:10 editorial time) -->
        <line x1="200" y1="235" x2="182" y2="218" stroke="${isBrown ? '#B45309' : '#F8FAFC'}" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="200" y1="235" x2="225" y2="222" stroke="${isBrown ? '#B45309' : '#F8FAFC'}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="200" cy="235" r="3" fill="${isBrown ? '#78350F' : '#38BDF8'}"/>
      `;
    } else if (nameLower.includes('sunglasses')) {
      // WAYFARER SUNGLASSES
      garmentSvgContent = `
        <!-- Sunglasses Frame Bridge -->
        <rect x="188" y="222" width="24" height="8" rx="3" fill="#18181B"/>
        <!-- Left Lens Rim -->
        <rect x="100" y="210" width="85" height="60" rx="16" fill="#18181B" stroke="#27272A" stroke-width="2"/>
        <rect x="106" y="215" width="73" height="49" rx="12" fill="#09090B"/>
        <!-- Left Specular Reflection -->
        <path d="M112 220 L135 220 L118 258 L112 258 Z" fill="#FFFFFF" fill-opacity="0.12"/>
        <!-- Right Lens Rim -->
        <rect x="215" y="210" width="85" height="60" rx="16" fill="#18181B" stroke="#27272A" stroke-width="2"/>
        <rect x="221" y="215" width="73" height="49" rx="12" fill="#09090B"/>
        <!-- Right Specular Reflection -->
        <path d="M227 220 L250 220 L233 258 L227 258 Z" fill="#FFFFFF" fill-opacity="0.12"/>
        <!-- Metal Rivets -->
        <ellipse cx="106" cy="216" rx="2" ry="1" fill="#E2E8F0"/>
        <ellipse cx="294" cy="216" rx="2" ry="1" fill="#E2E8F0"/>
      `;
    } else if (nameLower.includes('belt')) {
      // LEATHER BELT
      const isBrown = color.toLowerCase().includes('brown');
      const beltColor = isBrown ? '#78350F' : '#18181B';
      const buckleColor = isBrown ? '#D97706' : '#E2E8F0';

      garmentSvgContent = `
        <!-- Rolled Belt Body -->
        <circle cx="200" cy="235" r="65" fill="none" stroke="${beltColor}" stroke-width="24"/>
        <circle cx="200" cy="235" r="42" fill="none" stroke="${beltColor}" stroke-width="22"/>
        <!-- Buckle Frame -->
        <rect x="175" y="152" width="50" height="34" rx="4" fill="none" stroke="${buckleColor}" stroke-width="6"/>
        <!-- Prong -->
        <line x1="200" y1="152" x2="200" y2="186" stroke="${buckleColor}" stroke-width="4"/>
        <!-- Belt Holes -->
        <circle cx="160" cy="210" r="2.5" fill="#000000"/>
        <circle cx="150" cy="235" r="2.5" fill="#000000"/>
        <circle cx="160" cy="260" r="2.5" fill="#000000"/>
      `;
    } else {
      // JEWELRY: SILVER CHAIN / MINIMAL BRACELET
      garmentSvgContent = `
        <!-- Metallic Torc / Curb Chain Loop -->
        <ellipse cx="200" cy="235" rx="65" ry="50" fill="none" stroke="#E2E8F0" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="200" cy="235" rx="65" ry="50" fill="none" stroke="#94A3B8" stroke-width="6" stroke-dasharray="8,4" stroke-linecap="round"/>
        <!-- Specular Highlight Sheen -->
        <ellipse cx="160" cy="210" rx="14" ry="6" fill="#FFFFFF" fill-opacity="0.8"/>
        <ellipse cx="240" cy="210" rx="14" ry="6" fill="#FFFFFF" fill-opacity="0.8"/>
      `;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
    <defs>
      <radialGradient id="vignette" cx="50%" cy="45%" r="65%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="70%" stop-color="#F8FAFC"/>
        <stop offset="100%" stop-color="#F1F5F9"/>
      </radialGradient>
      <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="16" stdDeviation="16" flood-color="#0F172A" flood-opacity="0.08"/>
      </filter>
    </defs>

    <!-- Studio Floor Canvas -->
    <rect width="400" height="500" fill="url(#vignette)"/>
    <rect x="12" y="12" width="376" height="476" rx="24" fill="none" stroke="#E2E8F0" stroke-width="1.5"/>

    <!-- Soft Ambient Ground Contact Shadow -->
    <ellipse cx="200" cy="385" rx="110" ry="14" fill="#0F172A" fill-opacity="0.06"/>

    <!-- Rendered Garment Silhouette with Soft Depth -->
    <g filter="url(#softShadow)">
      ${garmentSvgContent}
    </g>

    <!-- Studio Product Placard / Editorial Identification -->
    <rect x="28" y="420" width="344" height="52" rx="14" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
    
    <!-- Color Swatch Circle -->
    <circle cx="52" cy="446" r="9" fill="${c.main}" stroke="#CBD5E1" stroke-width="1.5"/>
    
    <!-- Garment Name -->
    <text x="72" y="442" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#0F172A">
      ${name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}
    </text>

    <!-- Subtitle / Meta Tag -->
    <text x="72" y="458" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="10" font-weight="600" fill="#64748B" letter-spacing="0.04em">
      ${color.toUpperCase()} • ${category.toUpperCase()} • STUDIO ARCHIVE
    </text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Fallback generator for general use.
 */
export function generateFallbackSvg(category: WardrobeCategory | string = 'tops', color: string = 'Black', name: string = 'Garment'): string {
  return generateStudioGarmentSvg({ category: category as WardrobeCategory, color, name });
}

/**
 * Returns the definitive image for any wardrobe item:
 * 1. User uploaded image (base64 data URI or Supabase Storage bucket)
 * 2. Or the exact studio illustration corresponding to the cloth type and color!
 */
export function getWardrobeImage(
  item: Partial<WardrobeItem> & { name?: string; category?: string; color?: string; subcategory?: string }
): string {
  // If item has a valid image_url (local asset, uploaded image, or CDN photo)
  if (item.image_url && item.image_url.trim() !== '') {
    return item.image_url;
  }

  // If item id matches a verified local studio photograph
  if (
    item.id &&
    (item.id.startsWith('item-top-') ||
      item.id.startsWith('item-bottom-') ||
      item.id.startsWith('item-shoe-') ||
      item.id.startsWith('item-outer-') ||
      item.id.startsWith('item-acc-'))
  ) {
    return `/images/wardrobe/${item.id}.jpg`;
  }

  // Fallback to studio vector illustration
  return generateStudioGarmentSvg(item);
}

export function getCategoryBadgeClass(category: string): string {
  switch (category.toLowerCase()) {
    case 'tops':
      return 'bg-stone-100 text-stone-800 border-stone-200';
    case 'bottoms':
      return 'bg-blue-50 text-blue-900 border-blue-200';
    case 'shoes':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    case 'outerwear':
      return 'bg-zinc-100 text-zinc-900 border-zinc-300';
    case 'accessories':
      return 'bg-purple-50 text-purple-900 border-purple-200';
    default:
      return 'bg-stone-100 text-stone-700 border-stone-200';
  }
}

export function getColorHex(colorName: string = ''): string {
  const map: Record<string, string> = {
    white: '#FFFFFF',
    black: '#18181B',
    navy: '#1E293B',
    beige: '#D6C7B2',
    cream: '#F5EFE6',
    khaki: '#C3B091',
    charcoal: '#374151',
    grey: '#9CA3AF',
    gray: '#9CA3AF',
    olive: '#4D5D43',
    green: '#15803D',
    blue: '#3B82F6',
    'light blue': '#93C5FD',
    'dark blue': '#172554',
    brown: '#78350F',
    tan: '#B45309',
    maroon: '#881337',
    silver: '#CBD5E1',
    gold: '#F59E0B',
  };
  return map[colorName.toLowerCase().trim()] || '#D4D4D8';
}
