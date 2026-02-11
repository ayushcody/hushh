// ============================================================================
// AP2 Primitives
// ============================================================================

export type DID = string; // did:key:..., did:web:...

export type SignedPayload<T> = {
    payload: T;
    signature: string;        // SIMULATED in PoC
    signer: DID;
    signedAt: string;
};

// ============================================================================
// Cart (Merchant-signed, read-only)
// ============================================================================

export type Cart = {
    cartId: string;
    merchantId: string;
    items: Array<{
        productId: string;
        name: string;
        price: number;
        currency: "INR" | "USD";
    }>;
    totalAmount: number;
    currency: "INR" | "USD";
    expiresAt: string;
};

// ============================================================================
// Cart Mandate (Human-present approval)
// ============================================================================

export type CartMandate = SignedPayload<{
    type: "CART_MANDATE";
    cartId: string;
    userId: string;
    approvedAmount: number;
    currency: "INR" | "USD";
}>;

// ============================================================================
// Intent Mandate (Human-not-present future)
// ============================================================================

export type IntentMandate = SignedPayload<{
    type: "INTENT_MANDATE";
    userId: string;
    allowedAction: "PURCHASE";
    product: string;
    maxAmount: number;
    currency: "INR" | "USD";
    conditions: {
        priceBelow?: number;
        expiresAt: string;
    };
}>;

// ============================================================================
// Payment Mandate (Network-facing)
// ============================================================================

export type PaymentMandate = SignedPayload<{
    type: "PAYMENT_MANDATE";
    cartId: string;
    amount: number;
    currency: "INR" | "USD";
    userId: string;
    agentId: string;
    humanPresent: boolean;
}>;
