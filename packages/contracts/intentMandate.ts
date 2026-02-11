export type IntentMandate = {
    mandateId: string;
    userId: string;

    intent: {
        type: "PURCHASE" | "SUBSCRIBE";
        product: string;
        maxAmount: number;
        currency: "INR" | "USD";
    };

    constraints: {
        validUntil: string; // ISO timestamp
        requiresApproval: boolean;
    };

    issuedAt: string;
    signed: boolean;
};
