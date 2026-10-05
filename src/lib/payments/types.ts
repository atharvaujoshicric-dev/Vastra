import { Subscription, SubscriptionStatus } from '@/types';

export interface CheckoutSessionOptions {
  userId: string;
  userEmail: string;
  planId?: string;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutSessionResult {
  sessionId: string;
  checkoutUrl: string;
  amount: number;
  currency: string;
  provider: 'mock' | 'razorpay' | 'stripe';
}

export interface PaymentWebhookResult {
  received: boolean;
  eventType: string;
  userId?: string;
  status?: SubscriptionStatus;
}

export interface PaymentProvider {
  createCheckoutSession(options: CheckoutSessionOptions): Promise<CheckoutSessionResult>;
  getSubscription(userId: string): Promise<Subscription | null>;
  cancelSubscription(subscriptionId: string, userId: string): Promise<boolean>;
  handleWebhook(payload: string, signature: string): Promise<PaymentWebhookResult>;
}
