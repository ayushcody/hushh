export type AuditEventType =
    | "INTENT_PARSED"
    | "PERMISSION_CHECKED"
    | "A2A_DELEGATION"
    | "CART_CREATED"
    | "MANDATE_CREATED"
    | "MANDATE_VALIDATED"
    | "RISK_ASSESSED"
    | "EXECUTION_BLOCKED"
    | "EXECUTION_ALLOWED"
    | "RESPONSE_SENT"
    | "CONSENT_CHANGE"
    | "CONSENT_EMERGENCY_REVOKE";

export type AuditEvent = {
    eventId: string;
    userId: string;
    agentId: string;
    type: AuditEventType;
    timestamp: string;

    // context (never free text)
    data?: Record<string, any>;
};
