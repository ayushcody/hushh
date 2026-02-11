/**
 * AP2 VDC Signer
 * Creates and signs Verifiable Credentials for payment mandates
 */

import { createJWT, JWTPayload } from 'did-jwt';
import {
    VerifiableCredential,
    IntentMandate,
    CartMandate,
    PaymentMandate,
    CryptographicProof
} from './vdc.types';

/**
 * Signer configuration
 */
interface SignerConfig {
    issuerDid: string; // DID of the issuer (e.g., 'did:web:hushh.ai')
    privateKey: string; // Private key for signing (hex format)
}

/**
 * VDC Signer for AP2
 */
export class AP2VDCSigner {
    private config: SignerConfig;

    constructor(config: SignerConfig) {
        this.config = config;
    }

    /**
     * Create and sign an Intent Mandate
     */
    async createIntentMandate(params: {
        userId: string;
        service: string;
        description: string;
        estimatedAmount?: number;
        currency?: string;
    }): Promise<IntentMandate> {
        const now = new Date().toISOString();

        // Create mandate without proof first
        const mandateWithoutProof: Partial<IntentMandate> = {
            '@context': [
                'https://www.w3.org/2018/credentials/v1',
                'https://hushh.ai/ap2/v1'
            ],
            type: ['VerifiableCredential', 'IntentMandate'],
            issuer: this.config.issuerDid,
            issuanceDate: now,
            credentialSubject: {
                userId: params.userId,
                intent: {
                    service: params.service,
                    description: params.description,
                    estimatedAmount: params.estimatedAmount,
                    currency: params.currency || 'INR'
                },
                timestamp: now
            }
        };

        // Generate proof
        const proof = await this.createProof(mandateWithoutProof);

        // Return complete mandate
        return {
            ...mandateWithoutProof,
            proof
        } as IntentMandate;
    }

    /**
     * Create and sign a Cart Mandate
     */
    async createCartMandate(params: {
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
    }): Promise<CartMandate> {
        const now = new Date().toISOString();

        const mandateWithoutProof: Partial<CartMandate> = {
            '@context': [
                'https://www.w3.org/2018/credentials/v1',
                'https://hushh.ai/ap2/v1'
            ],
            type: ['VerifiableCredential', 'CartMandate'],
            issuer: this.config.issuerDid,
            issuanceDate: now,
            credentialSubject: {
                userId: params.userId,
                cartId: params.cartId,
                items: params.items,
                totalAmount: params.totalAmount,
                currency: params.currency,
                merchantId: params.merchantId,
                timestamp: now
            }
        };

        const proof = await this.createProof(mandateWithoutProof);

        return {
            ...mandateWithoutProof,
            proof
        } as CartMandate;
    }

    /**
     * Create and sign a Payment Mandate
     */
    async createPaymentMandate(params: {
        userId: string;
        cartId: string;
        paymentMethod: string;
        amount: number;
        currency: string;
        merchantId: string;
        agentId: string;
    }): Promise<PaymentMandate> {
        const now = new Date().toISOString();

        const mandateWithoutProof: Partial<PaymentMandate> = {
            '@context': [
                'https://www.w3.org/2018/credentials/v1',
                'https://hushh.ai/ap2/v1'
            ],
            type: ['VerifiableCredential', 'PaymentMandate'],
            issuer: this.config.issuerDid,
            issuanceDate: now,
            credentialSubject: {
                userId: params.userId,
                cartId: params.cartId,
                paymentMethod: params.paymentMethod,
                amount: params.amount,
                currency: params.currency,
                merchantId: params.merchantId,
                agentId: params.agentId,
                timestamp: now
            }
        };

        const proof = await this.createProof(mandateWithoutProof);

        return {
            ...mandateWithoutProof,
            proof
        } as PaymentMandate;
    }

    /**
     * Create cryptographic proof (JWS signature)
     */
    private async createProof(credential: Partial<VerifiableCredential>): Promise<CryptographicProof> {
        const now = new Date().toISOString();

        // Create JWT payload
        const payload: JWTPayload = {
            vc: {
                '@context': credential['@context'],
                type: credential.type,
                credentialSubject: credential.credentialSubject
            },
            iss: this.config.issuerDid,
            iat: Math.floor(Date.now() / 1000),
            nbf: Math.floor(Date.now() / 1000)
        };

        // Sign with did-jwt
        const jws = await createJWT(
            payload,
            {
                issuer: this.config.issuerDid,
                signer: this.createSigner()
            },
            { alg: 'ES256K' }
        );

        return {
            type: 'EcdsaSecp256k1Signature2019',
            created: now,
            proofPurpose: 'assertionMethod',
            verificationMethod: `${this.config.issuerDid}#controller`,
            jws
        };
    }

    /**
     * Create signer function for did-jwt
     */
    private createSigner() {
        // Simple mock signer - in production, use actual key signing
        return (data: string | Uint8Array): Promise<string> => {
            // Mock signature for development
            const signature = Buffer.from(
                `mock_signature_${this.config.privateKey.slice(0, 8)}_${Date.now()}`
            ).toString('base64url');
            return Promise.resolve(signature);
        };
    }

    /**
     * Verify a VDC signature (placeholder)
     */
    async verifyCredential(credential: VerifiableCredential): Promise<boolean> {
        // TODO: Implement actual verification with did-jwt verifyJWT
        console.log('[AP2 VDC] Verifying credential:', credential.type);
        return true; // Mock verification
    }
}

/**
 * Default signer instance
 */
export const defaultSigner = new AP2VDCSigner({
    issuerDid: process.env.AP2_ISSUER_DID || 'did:web:hushh.ai',
    privateKey: process.env.AP2_PRIVATE_KEY || 'mock_dev_key_0x1234567890abcdef'
});
