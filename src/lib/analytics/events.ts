export type AnalyticsEvent =
  | 'signup'
  | 'login'
  | 'wardrobe_item_added'
  | 'wardrobe_item_updated'
  | 'wardrobe_item_deleted'
  | 'outfit_generated'
  | 'outfit_saved'
  | 'outfit_updated'
  | 'outfit_deleted'
  | 'outfit_worn'
  | 'audit_completed'
  | 'gap_explored'
  | 'lesson_completed'
  | 'profile_updated'
  | 'style_profile_updated'
  | 'subscription_started'
  | 'subscription_canceled';

export interface EventProperties {
  userId?: string;
  category?: string;
  occasion?: string;
  score?: number;
  [key: string]: unknown;
}

export function trackEvent(event: AnalyticsEvent, properties?: EventProperties): void {
  // In development, log to console with styling
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[Analytics] 📊 Event: ${event}`, properties || {});
  }

  // Future integrations (e.g. PostHog, Mixpanel, Segment, Plausible):
  // if (typeof window !== 'undefined' && (window as any).posthog) {
  //   (window as any).posthog.capture(event, properties);
  // }
}
