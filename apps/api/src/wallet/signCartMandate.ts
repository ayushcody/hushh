import { Cart, CartMandate } from '../../../packages/contracts/ap2';

/**
 * ⚠️ PROOF-OF-CONCEPT STUB
 *
 * In production, this function would:
 * - Use an Ed25519 keypair
 * - Store private keys in Secure Enclave / HSM
 * - Canonicalize payload (RFC 8785 JSON Canonicalization)
 * - Produce a JWS-compatible detached signature
 * - Return verifiable credentials compliant with AP2
 *
 * This PoC intentionally avoids real cryptography.
 */
export function signCartMandate(cart: Cart, userId: string): CartMandate {
    return {
        payload: {
            type: 'CART_MANDATE',
            cartId: cart.cartId,
            userId,
            approvedAmount: cart.totalAmount,
            currency: cart.currency,
        },
        signature: 'SIMULATED_SIGNATURE_' + Date.now(),
        signer: `did:user:${userId}`,
        signedAt: new Date().toISOString(),
    };
}
