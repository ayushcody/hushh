import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import {
    PaymentIntent,
    PaymentAuthorization,
    Transaction,
    AP2Config
} from './types';
import { defaultSigner } from './VDCSigner';
import type { IntentMandate, CartMandate, PaymentMandate } from './vdc.types';

export class AP2PaymentService {
    private config: AP2Config;
    private intents: Map<string, PaymentIntent> = new Map();
    private authorizations: Map<string, PaymentAuthorization> = new Map();
    private transactions: Map<string, Transaction> = new Map();

    // VDC storage
    private intentMandates: Map<string, IntentMandate> = new Map();
    private cartMandates: Map<string, CartMandate> = new Map();
    private paymentMandates: Map<string, PaymentMandate> = new Map();

    private logPath: string;

    constructor(config: AP2Config = {}) {
        this.config = {
            enableAutoApproval: false,
            maxAutoApprovalAmount: 1000,
            requireBudgetCheck: true,
            transactionLogPath: 'apps/api/data/ap2_transactions.json',
            ...config
        };
        this.logPath = path.resolve(process.cwd(), this.config.transactionLogPath!);
        this.loadTransactions();
    }

    /**
     * Create a payment intent with VDC signature (initiated by requesting agent)
     */
    async createIntent(params: {
        fromAgent: string;
        toAgent: string;
        amount: number;
        currency: string;
        description: string;
        metadata?: Record<string, any>;
        userId?: string; // For VDC signing
    }): Promise<{ intent: PaymentIntent; mandate: IntentMandate }> {
        const intent: PaymentIntent = {
            id: `intent_${uuidv4()}`,
            fromAgent: params.fromAgent,
            toAgent: params.toAgent,
            amount: params.amount,
            currency: params.currency,
            description: params.description,
            metadata: params.metadata,
            createdAt: new Date()
        };

        this.intents.set(intent.id, intent);

        // Create signed Intent Mandate (VDC)
        const mandate = await defaultSigner.createIntentMandate({
            userId: params.userId || 'default_user',
            service: params.description,
            description: `Payment intent from ${params.fromAgent} to ${params.toAgent}`,
            estimatedAmount: params.amount,
            currency: params.currency
        });

        this.intentMandates.set(intent.id, mandate);

        // Initialize state tracking
        const { paymentStateManager } = await import('./PaymentIntentState');
        await paymentStateManager.createIntent(intent, mandate);

        console.log(`[AP2] Payment intent created with VDC: ${intent.id} (${params.amount} ${params.currency})`);
        console.log(`[AP2] Intent Mandate signed by: ${mandate.issuer}`);

        return { intent, mandate };
    }

    /**
     * Create a Cart Mandate after CFO approval
     */
    async createCartMandate(params: {
        intentId: string;
        userId: string;
        cartId: string;
        items: Array<{
            itemId: string;
            name: string;
            price: number;
            quantity: number;
        }>;
        totalAmount: number;
        currency: string;
        merchantId: string;
    }): Promise<{ cartMandate: CartMandate }> {
        // Create signed Cart Mandate
        const cartMandate = await defaultSigner.createCartMandate({
            userId: params.userId,
            cartId: params.cartId,
            items: params.items,
            totalAmount: params.totalAmount,
            currency: params.currency,
            merchantId: params.merchantId
        });

        this.cartMandates.set(params.cartId, cartMandate);

        console.log(`[AP2] Cart Mandate created for intent ${params.intentId}`);
        console.log(`[AP2] Cart Mandate signed by: ${cartMandate.issuer}`);

        return { cartMandate };
    }

    /**
     * Create payment preview (HITL - before execution)
     */
    async createPaymentPreview(params: {
        intentId: string;
        userId: string;
        items: Array<{
            itemId: string;
            name: string;
            price: number;
            quantity: number;
        }>;
        totalAmount: number;
        currency: string;
        merchantId: string;
        cfoApproval: { approved: boolean; reason: string; remainingBudget?: number };
    }): Promise<{ preview: any }> {
        const { paymentStateManager } = await import('./PaymentIntentState');

        // Get intent state
        const intentState = paymentStateManager.getIntentState(params.intentId);
        if (!intentState) {
            throw new Error(`Intent not found: ${params.intentId}`);
        }

        // Update CFO approval
        await paymentStateManager.cfoApproved(params.intentId, {
            approved: params.cfoApproval.approved,
            reason: params.cfoApproval.reason,
            remainingBudget: params.cfoApproval.remainingBudget,
            timestamp: new Date()
        });

        // Create preview
        const preview = await paymentStateManager.createPreview(params.intentId, {
            items: params.items,
            totalAmount: params.totalAmount,
            currency: params.currency
        });

        console.log(`[AP2] Payment preview created: ${preview.previewId}`);
        return { preview };
    }

    /**
     * Confirm and execute payment (HITL)
     */
    async confirmPayment(params: {
        previewId: string;
        userId: string;
        paymentMethod: string;
        agentId: string;
        confirmationMethod: 'web' | 'voice';
    }): Promise<{ transaction: Transaction; paymentMandate: PaymentMandate }> {
        const { paymentStateManager } = await import('./PaymentIntentState');

        // Get preview
        const preview = paymentStateManager.getPreview(params.previewId);
        if (!preview) {
            throw new Error(`Preview not found: ${params.previewId}`);
        }

        if (!preview.cfoApproval.approved) {
            throw new Error('CFO approval required before executing payment');
        }

        if (preview.intent.state !== 'pending_user') {
            throw new Error('Preview already processed');
        }

        // Record user confirmation
        await paymentStateManager.userConfirmed(params.previewId, {
            confirmedAt: new Date(),
            method: params.confirmationMethod
        });

        // Create cart mandate
        const { cartMandate } = await this.createCartMandate({
            intentId: preview.intent.id,
            userId: params.userId,
            cartId: `cart_${preview.previewId}`,
            items: preview.cartPreview.items,
            totalAmount: preview.cartPreview.totalAmount,
            currency: preview.cartPreview.currency,
            merchantId: 'merchant_demo'
        });

        // Mark as executing
        await paymentStateManager.executing(preview.intent.id);

        // Execute payment
        const result = await this.executePayment({
            intentId: preview.intent.id,
            cartId: cartMandate.credentialSubject.cartId,
            userId: params.userId,
            paymentMethod: params.paymentMethod,
            agentId: params.agentId
        });

        // Mark as completed
        await paymentStateManager.completed(
            preview.intent.id,
            result.transaction.id,
            result.paymentMandate
        );

        return result;
    }

    /**
     * Execute payment with Payment Mandate (internal - called after confirmation)
     */
    async executePayment(params: {
        intentId: string;
        cartId: string;
        userId: string;
        paymentMethod: string;
        agentId: string;
        userEmail?: string;
    }): Promise<{ transaction: Transaction; paymentMandate: PaymentMandate; stripePaymentIntent?: any }> {
        const intent = this.intents.get(params.intentId);
        if (!intent) {
            throw new Error(`Intent not found: ${params.intentId}`);
        }

        const cartMandate = this.cartMandates.get(params.cartId);
        if (!cartMandate) {
            throw new Error(`Cart Mandate not found: ${params.cartId}`);
        }

        // Create Payment Mandate
        const paymentMandate = await defaultSigner.createPaymentMandate({
            userId: params.userId,
            cartId: params.cartId,
            paymentMethod: params.paymentMethod,
            amount: cartMandate.credentialSubject.totalAmount,
            currency: cartMandate.credentialSubject.currency,
            merchantId: cartMandate.credentialSubject.merchantId,
            agentId: params.agentId
        });

        this.paymentMandates.set(params.cartId, paymentMandate);

        // Create transaction ID first
        const transactionId = `txn_${uuidv4()}`;

        // STRIPE INTEGRATION: Create real payment intent
        let stripePaymentIntent;
        let paymentStatus: 'completed' | 'pending' | 'failed' = 'pending';

        if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_mock') {
            try {
                const { createStripePaymentIntent } = await import('./StripeService');

                stripePaymentIntent = await createStripePaymentIntent({
                    amount: cartMandate.credentialSubject.totalAmount,
                    currency: cartMandate.credentialSubject.currency,
                    userId: params.userId,
                    transactionId,
                    paymentMandate
                });

                // In production, payment is pending until Stripe confirms
                paymentStatus = stripePaymentIntent.status === 'succeeded' ? 'completed' : 'pending';

                console.log(`[AP2] Stripe payment created: ${stripePaymentIntent.id}`);
            } catch (error: any) {
                console.error('[AP2] Stripe payment failed:', error);
                paymentStatus = 'failed';
            }
        } else {
            // Mock mode - auto complete
            paymentStatus = 'completed';
            console.log('[AP2] Mock payment (no Stripe configured)');
        }

        // Execute transaction
        const transaction: Transaction = {
            id: transactionId,
            intentId: params.intentId,
            fromAgent: intent.fromAgent,
            toAgent: intent.toAgent,
            amount: cartMandate.credentialSubject.totalAmount,
            currency: cartMandate.credentialSubject.currency,
            status: paymentStatus,
            timestamp: new Date(),
            metadata: {
                paymentMethod: params.paymentMethod,
                cartId: params.cartId,
                paymentMandateIssuer: paymentMandate.issuer,
                paymentMandateProof: paymentMandate.proof.jws.slice(0, 50) + '...',
                stripePaymentIntentId: stripePaymentIntent?.id
            }
        };

        this.transactions.set(transaction.id, transaction);
        this.persistTransactions();

        console.log(`[AP2] Payment executed: ${transaction.id}`);
        console.log(`[AP2] Payment Mandate: ${paymentMandate.issuer}`);
        console.log(`[AP2] Amount: ${transaction.amount} ${transaction.currency}`);
        console.log(`[AP2] Status: ${transaction.status}`);

        // EMAIL RECEIPT: Send transaction confirmation
        if (params.userEmail && paymentStatus === 'completed') {
            try {
                const { sendTransactionReceipt } = await import('../../apps/api/src/services/email.service');
                const intentMandate = this.intentMandates.get(params.intentId);

                if (intentMandate) {
                    await sendTransactionReceipt({
                        to: params.userEmail,
                        transaction,
                        intentMandate,
                        cartMandate,
                        paymentMandate
                    });
                    console.log(`[AP2] Email receipt sent to ${params.userEmail}`);
                }
            } catch (error: any) {
                console.error('[AP2] Failed to send email receipt:', error);
                // Don't fail transaction if email fails
            }
        }

        return { transaction, paymentMandate, stripePaymentIntent };
    }

    /**
     * Authorize a payment (called by CFO or other financial agent)
     */
    async authorizePayment(params: {
        intentId: string;
        approvedBy: string;
        approved: boolean;
        reason?: string;
    }): Promise<PaymentAuthorization> {
        const intent = this.intents.get(params.intentId);
        if (!intent) {
            throw new Error(`Payment intent not found: ${params.intentId}`);
        }

        const authorization: PaymentAuthorization = {
            intentId: params.intentId,
            status: params.approved ? 'approved' : 'denied',
            approvedBy: params.approvedBy,
            approvedAt: new Date(),
            reason: params.reason
        };

        this.authorizations.set(params.intentId, authorization);

        console.log(`[AP2] Payment ${authorization.status}: ${params.intentId} by ${params.approvedBy}`);

        // If approved, automatically execute transaction
        if (params.approved) {
            const transaction = await this.executeTransaction(params.intentId);
            authorization.transactionId = transaction.id;
            authorization.status = 'completed';
        }

        return authorization;
    }

    /**
     * Execute the actual transaction (simulated for now)
     */
    private async executeTransaction(intentId: string): Promise<Transaction> {
        const intent = this.intents.get(intentId);
        if (!intent) {
            throw new Error(`Intent not found: ${intentId}`);
        }

        const transaction: Transaction = {
            id: `txn_${uuidv4()}`,
            intentId,
            amount: intent.amount,
            currency: intent.currency,
            status: 'completed',
            fromAccount: intent.fromAgent,
            toAccount: intent.toAgent,
            timestamp: new Date(),
            metadata: intent.metadata
        };

        this.transactions.set(transaction.id, transaction);
        this.persistTransactions();

        console.log(`[AP2] Transaction executed: ${transaction.id}`);

        return transaction;
    }

    /**
     * Get payment status
     */
    getPaymentStatus(intentId: string): PaymentAuthorization | null {
        return this.authorizations.get(intentId) || null;
    }

    /**
     * Get transaction history
     */
    getTransactionHistory(agentId?: string): Transaction[] {
        const allTransactions = Array.from(this.transactions.values());

        if (agentId) {
            return allTransactions.filter(
                t => t.fromAccount === agentId || t.toAccount === agentId
            );
        }

        return allTransactions;
    }

    /**
     * Persist transactions to disk
     */
    private persistTransactions() {
        try {
            const dir = path.dirname(this.logPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            const data = {
                intents: Array.from(this.intents.entries()),
                authorizations: Array.from(this.authorizations.entries()),
                transactions: Array.from(this.transactions.entries())
            };

            fs.writeFileSync(this.logPath, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('[AP2] Failed to persist transactions:', error);
        }
    }

    /**
     * Load transactions from disk
     */
    private loadTransactions() {
        try {
            if (fs.existsSync(this.logPath)) {
                const data = JSON.parse(fs.readFileSync(this.logPath, 'utf-8'));
                this.intents = new Map(data.intents || []);
                this.authorizations = new Map(data.authorizations || []);
                this.transactions = new Map(data.transactions || []);
                console.log(`[AP2] Loaded ${this.transactions.size} transactions`);
            }
        } catch (error) {
            console.error('[AP2] Failed to load transactions:', error);
        }
    }
    /**
     * Get Intent Mandate by intent ID
     */
    getIntentMandate(intentId: string): IntentMandate | undefined {
        return this.intentMandates.get(intentId);
    }

    /**
     * Get Cart Mandate by cart ID
     */
    getCartMandate(cartId: string): CartMandate | undefined {
        return this.cartMandates.get(cartId);
    }

    /**
     * Get Payment Mandate by transaction ID
     */
    getPaymentMandate(transactionId: string): PaymentMandate | undefined {
        return this.paymentMandates.get(transactionId);
    }

    /**
     * Get all mandates for audit
     */
    getAllMandates() {
        return {
            intentMandates: Array.from(this.intentMandates.values()),
            cartMandates: Array.from(this.cartMandates.values()),
            paymentMandates: Array.from(this.paymentMandates.values())
        };
    }
}

// Singleton instance
export const ap2Service = new AP2PaymentService();
