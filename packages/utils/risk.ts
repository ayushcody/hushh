/**
 * Centralized financial risk assessment utility.
 * 
 * ❗ Design principles:
 * - Deterministic (no AI)
 * - Conservative defaults
 * - Explicit thresholds
 * - Auditable output
 */

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface RiskAssessment {
    level: RiskLevel;
    flagged: boolean;
    reason: string;
}

const THRESHOLDS = {
    INR: {
        HIGH: 50_000,
        CRITICAL: 100_000,
    },
    USD: {
        HIGH: 1_000,
        CRITICAL: 2_000,
    },
};

export function assessTransactionRisk(
    amount: number,
    currency: "INR" | "USD"
): RiskAssessment {
    const limits = THRESHOLDS[currency];

    if (!limits) {
        return {
            level: "HIGH",
            flagged: true,
            reason: "Unsupported currency",
        };
    }

    if (amount >= limits.CRITICAL) {
        return {
            level: "CRITICAL",
            flagged: true,
            reason: "Amount exceeds critical safety threshold",
        };
    }

    if (amount >= limits.HIGH) {
        return {
            level: "HIGH",
            flagged: true,
            reason: "Amount exceeds standard safety threshold",
        };
    }

    return {
        level: "LOW",
        flagged: false,
        reason: "Amount within safe limits",
    };
}
