import { NextRequest, NextResponse } from 'next/server';
import { getPaymentProvider } from '@/lib/payments/service';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-signature') || req.headers.get('stripe-signature') || '';

    const provider = getPaymentProvider();
    const result = await provider.handleWebhook(rawBody, signature);

    return NextResponse.json({ success: true, result });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 400 });
  }
}
