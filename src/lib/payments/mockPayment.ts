import {
  PaymentProvider,
  CheckoutSessionOptions,
  CheckoutSessionResult,
  PaymentWebhookResult,
} from './types';
import { Subscription } from '@/types';
import { DEMO_SUBSCRIPTION } from '@/lib/wardrobe/sampleData';

export class MockPaymentProvider implements PaymentProvider {
  async createCheckoutSession(options: CheckoutSessionOptions): Promise<CheckoutSessionResult> {
    const sessionId = `mock_sess_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    return {
      sessionId,
      checkoutUrl: `${options.successUrl}?session_id=${sessionId}&status=active`,
      amount: 99,
      currency: 'INR',
      provider: 'mock',
    };
  }

  async getSubscription(userId: string): Promise<Subscription | null> {
    // Return demo trial subscription
    return {
      ...DEMO_SUBSCRIPTION,
      user_id: userId,
    };
  }

  async cancelSubscription(_subscriptionId: string, _userId: string): Promise<boolean> {
    return true;
  }

  async handleWebhook(payload: string, _signature: string): Promise<PaymentWebhookResult> {
    try {
      const data = JSON.parse(payload);
      return {
        received: true,
        eventType: data.event || 'subscription.activated',
        userId: data.userId || DEMO_SUBSCRIPTION.user_id,
        status: 'active',
      };
    } catch {
      return {
        received: true,
        eventType: 'subscription.activated',
        status: 'active',
      };
    }
  }
}
