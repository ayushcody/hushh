import { IntentMandate } from '../../../packages/contracts/intentMandate';
import { v4 as uuid } from 'uuid';

export function createIntentMandate(input: {
    userId: string;
    product: string;
    maxAmount: number;
}): IntentMandate {
    return {
        mandateId: uuid(),
        userId: input.userId,
        intent: {
            type: 'PURCHASE',
            product: input.product,
            maxAmount: input.maxAmount,
            currency: 'INR',
        },
        constraints: {
            validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            requiresApproval: true,
        },
        issuedAt: new Date().toISOString(),
        signed: false,
    };
}
