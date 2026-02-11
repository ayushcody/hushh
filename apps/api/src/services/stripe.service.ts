import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Mock Stripe Service for Prototype
export class StripeService {
    async createCustomer(email: string, name: string) {
        return {
            id: 'cus_' + Date.now(),
            email,
            name
        };
    }

    async createPaymentIntent(amount: number, currency: string = 'inr') {
        console.log('[StripeService] Creating intent for:', amount);
        return {
            id: 'pi_' + Date.now() + Math.floor(Math.random() * 1000),
            client_secret: 'pi_secret_' + Date.now(),
            amount,
            currency,
            status: 'requires_payment_method',
        };
    }

    async confirmPayment(paymentIntentId: string) {
        console.log('[StripeService] Confirming:', paymentIntentId);
        return {
            id: paymentIntentId,
            status: 'succeeded',
            amount_received: 1000,
        };
    }
}

export const stripeService = new StripeService();
