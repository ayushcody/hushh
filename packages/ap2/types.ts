/**
 * AP2 (Agent Payment Protocol) Types
 * Payment authorization layer for agent-to-agent transactions
 */

export interface PaymentIntent {
    id: string;
    fromAgent: string;
    toAgent: string;
    amount: number;
    currency: string;
    description: string;
    metadata?: Record<string, any>;
    createdAt: Date;
}

export interface PaymentAuthorization {
    intentId: string;
    status: 'pending' | 'approved' | 'denied' | 'completed' | 'failed';
    approvedBy?: string;
    approvedAt?: Date;
    reason?: string;
    transactionId?: string;
}

export interface Transaction {
    id: string;
    intentId: string;
    amount: number;
    currency: string;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    fromAccount: string;
    toAccount: string;
    timestamp: Date;
    metadata?: Record<string, any>;
}

export interface AP2Config {
    enableAutoApproval?: boolean;
    maxAutoApprovalAmount?: number;
    requireBudgetCheck?: boolean;
    transactionLogPath?: string;
}
