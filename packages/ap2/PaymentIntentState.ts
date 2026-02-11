/**
 * Payment Intent State Management
 * Tracks payment lifecycle from creation to completion with HITL confirmation
 */

import type { PaymentIntent, IntentMandate, CartMandate, PaymentMandate } from './index';

/**
 * Payment intent lifecycle states
 */
export type IntentState =
    | 'created'           // Intent mandate signed
    | 'cfo_approved'      // Kai approved budget
    | 'pending_user'      // Waiting for user confirmation (HITL)
    | 'user_confirmed'    // User clicked confirm
    | 'executing'         // Payment in progress
    | 'completed'         // Transaction successful
    | 'failed'            // Transaction failed
    | 'cancelled'         // User cancelled
    | 'expired';          // Preview expired (5 min timeout)

/**
 * CFO approval response
 */
export interface CFOApproval {
    approved: boolean;
    reason: string;
    remainingBudget?: number;
    timestamp: Date;
}

/**
 * User confirmation
 */
export interface UserConfirmation {
    confirmedAt: Date;
    method: 'web' | 'voice';
    ipAddress?: string;
}

/**
 * Payment preview for HITL confirmation
 */
export interface PaymentPreview {
    previewId: string;
    intent: PaymentIntent;
    intentMandate: IntentMandate;
    cfoApproval: CFOApproval;
    cartPreview: {
        items: Array<{
            itemId: string;
            name: string;
            price: number;
            quantity: number;
        }>;
        totalAmount: number;
        currency: string;
    };
    vdcStatus: {
        intentMandate: 'signed' | 'pending';
        cartMandate: 'ready' | 'pending';
        paymentMandate: 'pending';
    };
    createdAt: Date;
    expiresAt: Date; // 5 minutes from creation
    confirmUrl: string;
    cancelUrl: string;
}

/**
 * Complete payment intent with state tracking
 */
export interface PaymentIntentWithState {
    intent: PaymentIntent;
    intentMandate: IntentMandate;
    cartMandate?: CartMandate;
    paymentMandate?: PaymentMandate;
    state: IntentState;
    cfoApproval?: CFOApproval;
    userConfirmation?: UserConfirmation;
    preview?: PaymentPreview;
    transactionId?: string;
    error?: string;
    history: Array<{
        state: IntentState;
        timestamp: Date;
        details?: string;
    }>;
}

/**
 * Payment Intent State Manager
 */
export class PaymentIntentStateManager {
    private states: Map<string, PaymentIntentWithState> = new Map();
    private previews: Map<string, PaymentPreview> = new Map();

    /**
     * Create new payment intent with initial state
     */
    async createIntent(
        intent: PaymentIntent,
        intentMandate: IntentMandate
    ): Promise<PaymentIntentWithState> {
        const intentWithState: PaymentIntentWithState = {
            intent,
            intentMandate,
            state: 'created',
            history: [
                {
                    state: 'created',
                    timestamp: new Date(),
                    details: 'Intent mandate signed'
                }
            ]
        };

        this.states.set(intent.id, intentWithState);
        console.log(`[State] Intent ${intent.id}: created`);

        return intentWithState;
    }

    /**
     * Update state after CFO approval
     */
    async cfoApproved(
        intentId: string,
        approval: CFOApproval
    ): Promise<PaymentIntentWithState> {
        const intentState = this.states.get(intentId);
        if (!intentState) {
            throw new Error(`Intent not found: ${intentId}`);
        }

        intentState.state = approval.approved ? 'cfo_approved' : 'failed';
        intentState.cfoApproval = approval;
        intentState.history.push({
            state: intentState.state,
            timestamp: new Date(),
            details: approval.reason
        });

        console.log(`[State] Intent ${intentId}: ${intentState.state}`);
        return intentState;
    }

    /**
     * Create payment preview for user confirmation
     */
    async createPreview(
        intentId: string,
        cartPreview: PaymentPreview['cartPreview']
    ): Promise<PaymentPreview> {
        const intentState = this.states.get(intentId);
        if (!intentState) {
            throw new Error(`Intent not found: ${intentId}`);
        }

        if (!intentState.cfoApproval?.approved) {
            throw new Error('CFO approval required before preview');
        }

        const previewId = `preview_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        const now = new Date();
        const expiresAt = new Date(now.getTime() + 5 * 60 * 1000); // 5 minutes

        const preview: PaymentPreview = {
            previewId,
            intent: intentState.intent,
            intentMandate: intentState.intentMandate,
            cfoApproval: intentState.cfoApproval,
            cartPreview,
            vdcStatus: {
                intentMandate: 'signed',
                cartMandate: 'ready',
                paymentMandate: 'pending'
            },
            createdAt: now,
            expiresAt,
            confirmUrl: `/api/ap2/confirm/${previewId}`,
            cancelUrl: `/api/ap2/cancel/${previewId}`
        };

        this.previews.set(previewId, preview);
        intentState.preview = preview;
        intentState.state = 'pending_user';
        intentState.history.push({
            state: 'pending_user',
            timestamp: now,
            details: 'Preview created, awaiting user confirmation'
        });

        console.log(`[State] Preview ${previewId} created for intent ${intentId}`);
        return preview;
    }

    /**
     * User confirms payment
     */
    async userConfirmed(
        previewId: string,
        confirmation: UserConfirmation
    ): Promise<PaymentIntentWithState> {
        const preview = this.previews.get(previewId);
        if (!preview) {
            throw new Error(`Preview not found: ${previewId}`);
        }

        // Check expiration
        if (new Date() > preview.expiresAt) {
            throw new Error('Preview expired. Please create a new payment request.');
        }

        const intentState = this.states.get(preview.intent.id);
        if (!intentState) {
            throw new Error(`Intent not found: ${preview.intent.id}`);
        }

        intentState.state = 'user_confirmed';
        intentState.userConfirmation = confirmation;
        intentState.history.push({
            state: 'user_confirmed',
            timestamp: new Date(),
            details: `User confirmed via ${confirmation.method}`
        });

        console.log(`[State] Preview ${previewId} confirmed by user`);
        this.previews.delete(previewId);
        return intentState;
    }

    /**
     * User cancels payment
     */
    async userCancelled(previewId: string): Promise<PaymentIntentWithState> {
        const preview = this.previews.get(previewId);
        if (!preview) {
            throw new Error(`Preview not found: ${previewId}`);
        }

        const intentState = this.states.get(preview.intent.id);
        if (!intentState) {
            throw new Error(`Intent not found: ${preview.intent.id}`);
        }

        intentState.state = 'cancelled';
        intentState.history.push({
            state: 'cancelled',
            timestamp: new Date(),
            details: 'User cancelled payment'
        });

        this.previews.delete(previewId);
        console.log(`[State] Preview ${previewId} cancelled by user`);
        return intentState;
    }

    /**
     * Mark as executing
     */
    async executing(intentId: string): Promise<PaymentIntentWithState> {
        const intentState = this.states.get(intentId);
        if (!intentState) {
            throw new Error(`Intent not found: ${intentId}`);
        }

        intentState.state = 'executing';
        intentState.history.push({
            state: 'executing',
            timestamp: new Date(),
            details: 'Payment execution started'
        });

        return intentState;
    }

    /**
     * Mark as completed
     */
    async completed(
        intentId: string,
        transactionId: string,
        paymentMandate: PaymentMandate
    ): Promise<PaymentIntentWithState> {
        const intentState = this.states.get(intentId);
        if (!intentState) {
            throw new Error(`Intent not found: ${intentId}`);
        }

        intentState.state = 'completed';
        intentState.transactionId = transactionId;
        intentState.paymentMandate = paymentMandate;
        intentState.history.push({
            state: 'completed',
            timestamp: new Date(),
            details: `Transaction ${transactionId} completed`
        });

        console.log(`[State] Intent ${intentId} completed: ${transactionId}`);
        return intentState;
    }

    /**
     * Get preview by ID
     */
    getPreview(previewId: string): PaymentPreview | undefined {
        return this.previews.get(previewId);
    }

    /**
     * Get intent state
     */
    getIntentState(intentId: string): PaymentIntentWithState | undefined {
        return this.states.get(intentId);
    }

    /**
     * Clean up expired previews
     */
    cleanupExpired(): void {
        const now = new Date();
        for (const [previewId, preview] of this.previews.entries()) {
            if (now > preview.expiresAt) {
                const intentState = this.states.get(preview.intent.id);
                if (intentState && intentState.state === 'pending_user') {
                    intentState.state = 'expired';
                    intentState.history.push({
                        state: 'expired',
                        timestamp: now,
                        details: 'Preview expired without user confirmation'
                    });
                }
                this.previews.delete(previewId);
                console.log(`[State] Preview ${previewId} expired and cleaned up`);
            }
        }
    }
}

// Singleton instance
export const paymentStateManager = new PaymentIntentStateManager();

// Auto cleanup expired previews every minute
setInterval(() => {
    paymentStateManager.cleanupExpired();
}, 60 * 1000);
