/**
 * Stripe Webhook Handler Route
 */

import { Router, Request, Response } from 'express';
import { processStripeWebhook } from '../../../../packages/ap2/StripeService';

const router = Router();

/**
 * POST /api/webhooks/stripe
 * Handle Stripe webhook events
 */
router.post('/stripe', async (req: Request, res: Response) => {
    try {
        const signature = req.headers['stripe-signature'];

        if (!signature) {
            return res.status(400).json({ error: 'Missing stripe-signature header' });
        }

        // Stripe requires raw body for webhook verification
        const rawBody = (req as any).rawBody || JSON.stringify(req.body);

        const result = await processStripeWebhook(rawBody, signature as string);

        if (result.handled) {
            res.json({ received: true, event: result.event?.type });
        } else {
            res.status(400).json({ error: 'Webhook processing failed' });
        }
    } catch (error: any) {
        console.error('[Webhook] Error:', error);
        res.status(400).json({ error: error.message });
    }
});

export default router;
