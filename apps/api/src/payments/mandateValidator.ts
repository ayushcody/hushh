import { CartMandate, IntentMandate } from '../../../packages/contracts/ap2';

export function validateMandate(
    mandate: CartMandate | IntentMandate | null
) {
    if (!mandate) {
        throw new Error("NO_MANDATE_PRESENT");
    }

    if (!mandate.signature) {
        throw new Error("MANDATE_NOT_SIGNED");
    }

    const expires =
        "conditions" in mandate.payload && mandate.payload.conditions?.expiresAt
            ? new Date(mandate.payload.conditions.expiresAt)
            : null;

    if (expires && expires < new Date()) {
        throw new Error("MANDATE_EXPIRED");
    }

    return true;
}
