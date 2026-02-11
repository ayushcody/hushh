/**
 * AP2 VDC Types
 * Verifiable Digital Credentials for Agent Payment Protocol
 */

/**
 * W3C Verifiable Credential structure
 */
export interface VerifiableCredential {
    '@context': string[];
    type: string[];
    issuer: string; // DID of issuer
    issuanceDate: string;
    credentialSubject: Record<string, any>;
    proof: CryptographicProof;
}

/**
 * Cryptographic proof for VC
 */
export interface CryptographicProof {
    type: string; // e.g., 'EcdsaSecp256k1Signature2019'
    created: string;
    proofPurpose: string;
    verificationMethod: string; // DID#key
    jws: string; // JSON Web Signature
}

/**
 * Intent Mandate - User expresses purchase intent
 */
export interface IntentMandate extends VerifiableCredential {
    credentialSubject: {
        userId: string;
        intent: {
            service: string; // e.g., "hotel_booking"
            description: string;
            estimatedAmount?: number;
            currency?: string;
        };
        timestamp: string;
    };
}

/**
 * Cart Mandate - User approves specific cart items
 */
export interface CartMandate extends VerifiableCredential {
    credentialSubject: {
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
        timestamp: string;
    };
}

/**
 * Payment Mandate - Authorization to execute payment
 */
export interface PaymentMandate extends VerifiableCredential {
    credentialSubject: {
        userId: string;
        cartId: string;
        paymentMethod: string; // 'stripe', 'razorpay', 'upi'
        amount: number;
        currency: string;
        merchantId: string;
        agentId: string; // Agent authorized to execute
        timestamp: string;
    };
}

/**
 * DID (Decentralized Identifier) structure
 */
export interface DIDDocument {
    id: string; // did:web:hushh.ai or did:key:...
    verificationMethod: Array<{
        id: string;
        type: string;
        controller: string;
        publicKeyJwk?: any;
    }>;
}
