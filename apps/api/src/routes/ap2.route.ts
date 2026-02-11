/**
 * AP2 Payment Route
 * REST API for payment intent management and transaction history
 */

import { Router, Request, Response } from 'express';
import { ap2Service } from '../../../../packages/ap2/PaymentService';

const router = Router();

/**
 * POST /api/ap2/intent
 * Create a payment intent
 */
router.post('/intent', async (req: Request, res: Response) => {
    try {
        const { fromAgent, toAgent, amount, currency, description, metadata, userId } = req.body;

        if (!fromAgent || !toAgent || !amount || !currency) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const { intent, mandate } = await ap2Service.createIntent({
            fromAgent,
            toAgent,
            amount,
            currency,
            description,
            metadata,
            userId
        });

        res.json({
            intent,
            mandate: {
                issuer: mandate.issuer,
                proofType: mandate.proof.type,
                signature: mandate.proof.jws.slice(0, 50) + '...' // Truncate for response
            }
        });
    } catch (error: any) {
        console.error('[AP2 Route] Create intent error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/ap2/authorize
 * Authorize a payment intent
 */
router.post('/authorize', async (req: Request, res: Response) => {
    try {
        const { intentId, approvedBy, approved, reason } = req.body;

        const authorization = await ap2Service.authorizePayment({
            intentId,
            approvedBy,
            approved,
            reason
        });

        res.json({
            success: true,
            authorization
        });
    } catch (error: any) {
        console.error('[AP2 Route] Authorization error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/ap2/cart
 * Create Cart Mandate
 */
router.post('/cart', async (req: Request, res: Response) => {
    try {
        const { intentId, userId, cartId, items, totalAmount, currency, merchantId } = req.body;

        if (!intentId || !userId || !cartId || !items || !totalAmount) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const { cartMandate } = await ap2Service.createCartMandate({
            intentId,
            userId,
            cartId,
            items,
            totalAmount,
            currency: currency || 'INR',
            merchantId: merchantId || 'merchant_demo'
        });

        res.json({
            cartMandate: {
                cartId: cartMandate.credentialSubject.cartId,
                issuer: cartMandate.issuer,
                totalAmount: cartMandate.credentialSubject.totalAmount,
                proofType: cartMandate.proof.type,
                signature: cartMandate.proof.jws.slice(0, 50) + '...'
            }
        });
    } catch (error: any) {
        console.error('[AP2 Route] Create cart error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/ap2/preview
 * Create payment preview for HITL confirmation
 */
router.post('/preview', async (req: Request, res: Response) => {
    try {
        const { intentId, userId, items, totalAmount, currency, merchantId, cfoApproval } = req.body;

        if (!intentId || !userId || !items || !totalAmount || !cfoApproval) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const { preview } = await ap2Service.createPaymentPreview({
            intentId,
            userId,
            items,
            totalAmount,
            currency: currency || 'INR',
            merchantId: merchantId || 'merchant_demo',
            cfoApproval
        });

        res.json({
            previewId: preview.previewId,
            intent: {
                amount: preview.intent.amount,
                currency: preview.intent.currency,
                description: preview.intent.description
            },
            cfoApproval: {
                approved: preview.cfoApproval.approved,
                reason: preview.cfoApproval.reason,
                remainingBudget: preview.cfoApproval.remainingBudget
            },
            cartPreview: preview.cartPreview,
            vdcStatus: preview.vdcStatus,
            expiresAt: preview.expiresAt,
            confirmUrl: preview.confirmUrl,
            cancelUrl: preview.cancelUrl
        });
    } catch (error: any) {
        console.error('[AP2 Route] Create preview error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/ap2/confirm/:previewId
 * Confirm and execute payment (HITL)
 */
router.post('/confirm/:previewId', async (req: Request, res: Response) => {
    try {
        const { previewId } = req.params;
        const { userId, paymentMethod, agentId, confirmationMethod = 'web' } = req.body;

        if (!userId || !paymentMethod) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const { transaction, paymentMandate } = await ap2Service.confirmPayment({
            previewId,
            userId,
            paymentMethod,
            agentId: agentId || 'web_user',
            confirmationMethod
        });

        res.json({
            success: true,
            transaction: {
                id: transaction.id,
                amount: transaction.amount,
                currency: transaction.currency,
                status: transaction.status,
                timestamp: transaction.timestamp
            },
            paymentMandate: {
                issuer: paymentMandate.issuer,
                agentId: paymentMandate.credentialSubject.agentId,
                proofType: paymentMandate.proof.type,
                signature: paymentMandate.proof.jws.slice(0, 50) + '...'
            }
        });
    } catch (error: any) {
        console.error('[AP2 Route] Confirm payment error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/ap2/cancel/:previewId
 * Cancel payment preview
 */
router.post('/cancel/:previewId', async (req: Request, res: Response) => {
    try {
        const { previewId } = req.params;
        const { paymentStateManager } = await import('../../../../packages/ap2/PaymentIntentState');

        await paymentStateManager.userCancelled(previewId);

        res.json({
            success: true,
            message: 'Payment cancelled'
        });
    } catch (error: any) {
        console.error('[AP2 Route] Cancel payment error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/ap2/status/:intentId
 * Get payment status
 */
router.get('/status/:intentId', (req: Request, res: Response) => {
    try {
        const { intentId } = req.params;
        const status = ap2Service.getPaymentStatus(intentId);

        if (!status) {
            return res.status(404).json({ error: 'Payment intent not found' });
        }

        res.json({ status });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/ap2/transactions
 * Get transaction history (optionally filtered by agent)
 */
router.get('/transactions', (req: Request, res: Response) => {
    try {
        const { agentId } = req.query;
        const agentIdStr = typeof agentId === 'string' ? agentId : undefined;
        const transactions = ap2Service.getTransactionHistory(agentIdStr);

        res.json({
            transactions,
            count: transactions.length
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
