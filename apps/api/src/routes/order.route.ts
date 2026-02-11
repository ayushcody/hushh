import express from 'express';
import { orderService } from '../services/order.service';
import { stripeService } from '../services/stripe.service';

const router = express.Router();

// GET /api/orders
// Get all orders for key user (mock auth for now)
router.get('/', async (req, res) => {
    try {
        // In real app, extracting userId from JWT token
        const userId = req.headers['x-user-id'] as string || 'user-001';
        const orders = await orderService.getOrdersByUserId(userId);
        res.json(orders);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/orders/checkout/session
// Initiate a payment session
router.post('/checkout/session', async (req, res) => {
    try {
        console.log('[OrderApi] Checkout session initiated. Body:', req.body);
        const { amount, currency = 'inr' } = req.body;

        if (!amount) {
            console.warn('[OrderApi] Missing amount in request');
            return res.status(400).json({ error: 'Amount is required' });
        }

        console.log(`[OrderApi] Service available? ${!!stripeService}`);

        const paymentIntent = await stripeService.createPaymentIntent(amount, currency);
        console.log('[OrderApi] Payment intent created:', paymentIntent);

        res.json(paymentIntent);
    } catch (error: any) {
        console.error('[OrderApi] Checkout Error:', error);
        res.status(500).json({ error: error.message, stack: error.stack });
    }
});

// POST /api/orders
// Create a new order (confirming payment)
router.post('/', async (req, res) => {
    try {
        const { paymentIntentId, ...orderData } = req.body;

        // Basic validation
        if (!orderData.items || orderData.items.length === 0) {
            return res.status(400).json({ error: 'Order must have items' });
        }

        let paymentStatus = 'pending';
        let paymentInfo = null;

        // Verify payment if ID provided
        if (paymentIntentId) {
            const payment = await stripeService.confirmPayment(paymentIntentId);
            if (payment.status === 'succeeded') {
                paymentStatus = 'paid';
                paymentInfo = payment;
            }
        }

        const newOrder = await orderService.createOrder({
            ...orderData,
            status: paymentStatus === 'paid' ? 'confirmed' : 'pending_payment',
            paymentStatus,
            paymentInfo,
            createdAt: new Date().toISOString()
        });

        res.status(201).json(newOrder);
    } catch (error: any) {
        console.error('[OrderApi] Create Order Error:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
