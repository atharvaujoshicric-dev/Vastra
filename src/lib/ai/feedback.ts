import { StyleFeedbackCritique } from '@/types';

/**
 * AI Outfit Selfie Analysis Service
 * Evaluates proportions, fit, color coordination, and delivers high-value editorial critique.
 */
export async function analyzeOutfitSelfie(
  imageUrl: string,
  userId: string = 'demo-user',
  _occasionContext: string = 'Smart Casual'
): Promise<StyleFeedbackCritique> {
  // Simulate vision analysis computation
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return {
    id: `critique_${Date.now()}`,
    user_id: userId,
    image_url: imageUrl,
    color_coordination_score: 91,
    fit_silhouette_score: 84,
    proportion_score: 88,
    occasion_suitability_score: 89,
    footwear_score: 94,
    accessories_score: 82,
    one_change_recommendation:
      "Swap the oversized black T-shirt for your regular-fit white T-shirt to create a cleaner, more intentional proportion with the pleated trousers.",
    detailed_critique: {
      strengths: [
        'Excellent tonal balance between navy trousers and minimalist white sneakers.',
        'Watch provides a subtle, grounded focal point without competing with the outfit.',
        'Trouser break hits the sneaker upper at the ideal ankle height.',
      ],
      weaknesses: [
        'Heavy drop shoulder on the top introduces a slightly slouchy drape that clashes with the sharp trouser pleats.',
        'Slightly dark upper volume dominates visual weight compared to the shoes.',
      ],
      palette_feedback:
        'The deep navy and crisp white palette is timeless. Contrast level is high and photogenic.',
      silhouette_tip:
        'Follow the Rule of Halves: tailored bottoms look sharper when paired with structured, closer-fitting tops.',
    },
    created_at: new Date().toISOString(),
  };
}
