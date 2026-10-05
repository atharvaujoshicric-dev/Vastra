import { PaymentProvider } from './types';
import { MockPaymentProvider } from './mockPayment';

let activeProvider: PaymentProvider | null = null;

export function getPaymentProvider(): PaymentProvider {
  if (activeProvider) {
    return activeProvider;
  }

  // Extensible provider selection
  const providerType = process.env.PAYMENT_PROVIDER?.toLowerCase() || 'mock';

  switch (providerType) {
    case 'razorpay':
    case 'stripe':
      // Future pluggable implementations:
      // If keys are provided, connect real provider; else graceful fallback
      activeProvider = new MockPaymentProvider();
      break;
    case 'mock':
    default:
      activeProvider = new MockPaymentProvider();
      break;
  }

  return activeProvider;
}

export async function createCheckoutSession(userId: string, userEmail: string) {
  const provider = getPaymentProvider();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  return provider.createCheckoutSession({
    userId,
    userEmail,
    successUrl: `${appUrl}/settings`,
    cancelUrl: `${appUrl}/settings`,
  });
}

export async function getUserSubscription(userId: string) {
  const provider = getPaymentProvider();
  return provider.getSubscription(userId);
}
