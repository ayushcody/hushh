/**
 * Capability Schema
 * Defines the structure for System Permissions (RBAC)
 */

export type CapabilityType =
    | 'TOOL_EXECUTION'   // Permission to call an MCP tool
    | 'MEMORY_READ'      // Permission to read long-term memory
    | 'MEMORY_WRITE'     // Permission to write long-term memory
    | 'PAYMENT_SIGNING'; // Permission to sign a mandate

export interface CapabilityConstraints {
    maxFrequencyPerMinute?: number;
    maxValue?: number;    // e.g., Max $500 verification
    allowedParams?: string[]; // Whitelist of allowed arguments
}

export interface Capability {
    id: string;             // Unique ID (UUID)
    agentId: string;        // 'hushh.agent.kai' or 'hushh.agent.nav'
    type: CapabilityType;
    resource: string;       // e.g., 'tool:budget_check' or 'memory:financial'
    constraints?: CapabilityConstraints;
    expiresAt?: number;      // Unix timestamp (optional for permanent system agents)
    issuedAt: number;
}
