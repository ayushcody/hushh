import { Cart, PaymentMandate } from '../../../packages/contracts/ap2';

/**
 * ⚠️ PROOF-OF-CONCEPT STUB
 *
 * In production:
 * - Payment mandate would be signed by a wallet provider
 * - Agent would never access raw payment credentials
 * - Signature would bind:
 *   - agent identity
 *   - user identity
 *   - human-present vs human-not-present flag
 *
 * This stub exists for protocol completeness only.
 */
export function createPaymentMandate(
    cart: Cart,
    userId: string
): PaymentMandate {
    return {
        payload: {
            type: 'PAYMENT_MANDATE',
            cartId: cart.cartId,
            amount: cart.totalAmount,
            currency: cart.currency,
            userId,
            agentId: 'hushh-agent',
            humanPresent: true,
        },
        signature: 'SIMULATED_SIGNATURE_' + Date.now(),
        signer: 'did:wallet:user',
        signedAt: new Date().toISOString(),
    };
}
