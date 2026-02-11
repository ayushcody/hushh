/**
 * Stripe Payment Gateway Integration
 * Real payment processing with webhook support
 */

import Stripe from 'stripe';
import type { PaymentMandate, Transaction } from './index';

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
    apiVersion: '2025-01-27.acacia'
});

export interface StripePaymentIntent {
    id: string;
    amount: number;
    currency: string;
    status: string;
    clientSecret?: string;
}

/**
 * Create Stripe Payment Intent
 */
export async function createStripePaymentIntent(params: {
    amount: number;
    currency: string;
    userId: string;
    transactionId: string;
    paymentMandate: PaymentMandate;
}): Promise<StripePaymentIntent> {
    try {
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(params.amount * 100), // Convert to cents/paise
            currency: params.currency.toLowerCase(),
            metadata: {
                userId: params.userId,
                transactionId: params.transactionId,
                vdcIssuer: params.paymentMandate.issuer,
                vdcSignature: params.paymentMandate.proof.jws.slice(0, 100), // First 100 chars
                agentId: params.paymentMandate.credentialSubject.agentId,
                timestamp: new Date().toISOString()
            },
            description: `Agent payment - ${params.transactionId}`,
            automatic_payment_methods: {
                enabled: true
            }
        });

        console.log('[Stripe] Payment intent created:', paymentIntent.id);

        return {
            id: paymentIntent.id,
            amount: paymentIntent.amount / 100,
            currency: paymentIntent.currency,
            status: paymentIntent.status,
            clientSecret: paymentIntent.client_secret || undefined
        };
    } catch (error: any) {
        console.error('[Stripe] Failed to create payment intent:', error.message);
        throw new Error(`Stripe payment failed: ${error.message}`);
    }
}

/**
 * Confirm Stripe Payment Intent
 */
export async function confirmStripePayment(paymentIntentId: string): Promise<{
    success: boolean;
    status: string;
}> {
    try {
        const paymentIntent = await stripe.paymentIntents.confirm(paymentIntentId);

        console.log('[Stripe] Payment confirmed:', paymentIntent.id, paymentIntent.status);

        return {
            success: paymentIntent.status === 'succeeded',
            status: paymentIntent.status
        };
    } catch (error: any) {
        console.error('[Stripe] Payment confirmation failed:', error.message);
        return {
            success: false,
            status: 'failed'
        };
    }
}

/**
 * Retrieve Stripe Payment Intent
 */
export async function getStripePaymentIntent(paymentIntentId: string): Promise<StripePaymentIntent | null> {
    try {
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        return {
            id: paymentIntent.id,
            amount: paymentIntent.amount / 100,
            currency: paymentIntent.currency,
            status: paymentIntent.status,
            clientSecret: paymentIntent.client_secret || undefined
        };
    } catch (error: any) {
        console.error('[Stripe] Failed to retrieve payment intent:', error.message);
        return null;
    }
}

/**
 * Process Stripe Webhook Event
 */
export async function processStripeWebhook(
    payload: string | Buffer,
    signature: string
): Promise<{ handled: boolean; event?: Stripe.Event }> {
    try {
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!webhookSecret) {
            throw new Error('Stripe webhook secret not configured');
        }

        const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);

        console.log('[Stripe Webhook] Received:', event.type);

        switch (event.type) {
            case 'payment_intent.succeeded':
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                console.log('[Stripe Webhook] Payment succeeded:', paymentIntent.id);
                // Update transaction status in database
                break;

            case 'payment_intent.payment_failed':
                const failedIntent = event.data.object as Stripe.PaymentIntent;
                console.log('[Stripe Webhook] Payment failed:', failedIntent.id);
                // Update transaction status to failed
                break;

            case 'charge.succeeded':
                const charge = event.data.object as Stripe.Charge;
                console.log('[Stripe Webhook] Charge succeeded:', charge.id);
                break;

            default:
                console.log('[Stripe Webhook] Unhandled event type:', event.type);
        }

        return { handled: true, event };
    } catch (error: any) {
        console.error('[Stripe Webhook] Error:', error.message);
        return { handled: false };
    }
}

/**
 * Create Stripe customer
 */
export async function createStripeCustomer(params: {
    userId: string;
    email: string;
    name?: string;
}): Promise<string> {
    try {
        const customer = await stripe.customers.create({
            email: params.email,
            name: params.name,
            metadata: {
                userId: params.userId
            }
        });

        console.log('[Stripe] Customer created:', customer.id);
        return customer.id;
    } catch (error: any) {
        console.error('[Stripe] Failed to create customer:', error.message);
        throw error;
    }
}

/**
 * Refund payment
 */
export async function refundStripePayment(
    paymentIntentId: string,
    amount?: number
): Promise<{ success: boolean; refundId?: string }> {
    try {
        const refund = await stripe.refunds.create({
            payment_intent: paymentIntentId,
            amount: amount ? Math.round(amount * 100) : undefined // Partial refund if amount specified
        });

        console.log('[Stripe] Refund created:', refund.id);

        return {
            success: true,
            refundId: refund.id
        };
    } catch (error: any) {
        console.error('[Stripe] Refund failed:', error.message);
        return {
            success: false
        };
    }
}
