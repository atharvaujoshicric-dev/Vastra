import { StyleFeedbackCritique } from '@/types';

/**
 * AI Outfit Selfie Analysis Service
 * Evaluates proportions, fit, color coordination, and delivers high-value editorial critique.
 * Dynamically calibrates sartorial judgment against the user's intended occasion.
 */
export async function analyzeOutfitSelfie(
  imageUrl: string,
  userId: string = 'demo-user',
  occasionContext: string = 'Smart Casual / Dinner'
): Promise<StyleFeedbackCritique> {
  // Simulate AI deep sartorial vision scan latency
  await new Promise((resolve) => setTimeout(resolve, 1400));

  const occLower = occasionContext.toLowerCase();

  if (occLower.includes('office') || occLower.includes('professional')) {
    return {
      id: `critique_${Date.now()}`,
      user_id: userId,
      image_url: imageUrl,
      color_coordination_score: 93,
      fit_silhouette_score: 89,
      proportion_score: 91,
      occasion_suitability_score: 94,
      footwear_score: 90,
      accessories_score: 88,
      one_change_recommendation:
        "Tuck in your top or switch to a structured collar Oxford shirt with a clean belt to maximize executive authority.",
      detailed_critique: {
        strengths: [
          'High formality balance: crisp lines through the torso maintain sharp visual respect.',
          'Subtle contrast between trouser shade and footwear creates a grounded workplace foundation.',
          'Watch and cuff interaction shows intentional attention to detail.',
        ],
        weaknesses: [
          'Untucked hem breaks visual leg length line when standing in formal settings.',
          'Sleeve length could sit slightly closer to the wrist bone for an immaculate sleeve break.',
        ],
        palette_feedback:
          'Neutral corporate palette (Navy, White, Grey) is authoritative, timeless, and camera-ready for conference presentations.',
        silhouette_tip:
          'Maintain clean vertical continuity by ensuring trouser hem has no more than a slight half-break over your shoes.',
      },
      created_at: new Date().toISOString(),
    };
  }

  if (occLower.includes('date') || occLower.includes('dinner')) {
    return {
      id: `critique_${Date.now()}`,
      user_id: userId,
      image_url: imageUrl,
      color_coordination_score: 95,
      fit_silhouette_score: 92,
      proportion_score: 90,
      occasion_suitability_score: 96,
      footwear_score: 94,
      accessories_score: 86,
      one_change_recommendation:
        "Swap clean white sneakers for rich brown leather loafers and roll cuffs once for effortless, confident charm.",
      detailed_critique: {
        strengths: [
          'Rich high-low tension: relaxed top buttons create approachable refinement.',
          'Dark pants absorb ambient evening light flatteringly, making the silhouette lean.',
          'Minimal accessory placement keeps the focal point on face-to-face eye contact.',
        ],
        weaknesses: [
          'Footwear could lean slightly more romantic/dressy (e.g. burnished leather vs casual rubber).',
          'Outer layer could add texture (like suede or brushed cotton) for tactile depth.',
        ],
        palette_feedback:
          'Warm neutrals and deep midnight tones create an intimate, flattering mood in low-lit restaurant ambient lighting.',
        silhouette_tip:
          'The Rule of Halves: keep trousers tailored while giving the top gentle relaxed movement.',
      },
      created_at: new Date().toISOString(),
    };
  }

  if (occLower.includes('formal')) {
    return {
      id: `critique_${Date.now()}`,
      user_id: userId,
      image_url: imageUrl,
      color_coordination_score: 96,
      fit_silhouette_score: 94,
      proportion_score: 93,
      occasion_suitability_score: 97,
      footwear_score: 95,
      accessories_score: 90,
      one_change_recommendation:
        "Ensure dress shoes have a fresh polish and trouser hems fall cleanly with zero bunching over the instep.",
      detailed_critique: {
        strengths: [
          'Excellent structural rigidity: sharp lapel framing elevates shoulder presence.',
          'Monochromatic dark base delivers formal elegance suitable for black-tie or gala settings.',
          'Clean neckwear / collar closure holds pristine symmetry.',
        ],
        weaknesses: [
          'Watch face could be slightly slimmer to glide effortlessly under dress shirt cuffs.',
        ],
        palette_feedback:
          'Monochrome Black & Pure White contrast conveys supreme sartorial rigor.',
        silhouette_tip:
          'In formal silhouettes, jacket collar must hug the back of the neck with zero gap against the shirt collar.',
      },
      created_at: new Date().toISOString(),
    };
  }

  if (occLower.includes('casual') || occLower.includes('weekend')) {
    return {
      id: `critique_${Date.now()}`,
      user_id: userId,
      image_url: imageUrl,
      color_coordination_score: 89,
      fit_silhouette_score: 91,
      proportion_score: 92,
      occasion_suitability_score: 95,
      footwear_score: 96,
      accessories_score: 84,
      one_change_recommendation:
        "Layer an open olive overshirt over your white tee to add textural visual interest to this relaxed weekend look.",
      detailed_critique: {
        strengths: [
          'Comfortable, modern proportions with relaxed draping that avoids looking sloppy.',
          'Clean white sneakers provide a crisp, modern Scandinavian street aesthetic.',
          'Color blocking is clean and free of noisy logos or conflicting patterns.',
        ],
        weaknesses: [
          'Single layer top can read slightly plain from a distance; a textured third layer creates visual depth.',
        ],
        palette_feedback:
          'Crisp White, relaxed Denim, and earthy tones feel breezy, authentic, and naturally photogenic.',
        silhouette_tip:
          'When wearing straight or relaxed bottom silhouettes, ensure the top hem lands at mid-fly to preserve leg length proportions.',
      },
      created_at: new Date().toISOString(),
    };
  }

  // Default: Smart Casual
  return {
    id: `critique_${Date.now()}`,
    user_id: userId,
    image_url: imageUrl,
    color_coordination_score: 92,
    fit_silhouette_score: 88,
    proportion_score: 90,
    occasion_suitability_score: 91,
    footwear_score: 93,
    accessories_score: 85,
    one_change_recommendation:
      "Swap the oversized black T-shirt for your regular-fit white Oxford shirt to elevate the smart-casual balance with the pleated trousers.",
    detailed_critique: {
      strengths: [
        'Excellent tonal balance between navy trousers and minimalist footwear.',
        'Watch provides a subtle, grounded focal point without competing with the outfit.',
        'Trouser break hits the footwear upper at the ideal ankle height.',
      ],
      weaknesses: [
        'Upper torso volume can be slightly more structured to match the crisp pleats of the trousers.',
      ],
      palette_feedback:
        'The deep navy and crisp white palette is timeless. Contrast level is high, balanced, and editorial.',
      silhouette_tip:
        'Follow the Rule of Halves: tailored bottoms look sharpest when paired with structured, properly proportioned tops.',
    },
    created_at: new Date().toISOString(),
  };
}
