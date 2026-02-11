/**
 * Agent Manifests
 * Defines the static capabilities for System Agents.
 * This is the SOURCE OF TRUTH for what an agent is allowed to do.
 */

import { Capability } from '../../../../packages/contracts/capability.schema';

export const AGENT_IDS = {
    KAI: 'hushh.agent.kai',
    NAV: 'hushh.agent.nav',
    SYSTEM: 'hushh.agent.system'
};

export interface AgentManifest {
    id: string;
    name: string;
    description: string;
    capabilities: Capability[];
}

export const AGENT_MANIFESTS: Record<string, AgentManifest> = {
    [AGENT_IDS.KAI]: {
        id: AGENT_IDS.KAI,
        name: 'Kai (CFO)',
        description: 'Financial advisor and budget controller.',
        capabilities: [
            {
                id: 'cap_kai_budget',
                agentId: AGENT_IDS.KAI,
                type: 'TOOL_EXECUTION',
                resource: 'tool:budget_check',
                issuedAt: Date.now()
            },
            {
                id: 'cap_kai_stripe',
                agentId: AGENT_IDS.KAI,
                type: 'TOOL_EXECUTION',
                resource: 'tool:getStripeBalance',
                issuedAt: Date.now()
            },
            {
                id: 'cap_kai_analyze',
                agentId: AGENT_IDS.KAI,
                type: 'TOOL_EXECUTION',
                resource: 'tool:analyzePortfolio',
                issuedAt: Date.now()
            },
            {
                id: 'cap_kai_memory_read',
                agentId: AGENT_IDS.KAI,
                type: 'MEMORY_READ',
                resource: 'tool:retrieveMemory',
                issuedAt: Date.now()
            },
            {
                id: 'cap_kai_memory_write',
                agentId: AGENT_IDS.KAI,
                type: 'MEMORY_WRITE',
                resource: 'tool:storeMemory',
                issuedAt: Date.now()
            }
        ]
    },
    [AGENT_IDS.NAV]: {
        id: AGENT_IDS.NAV,
        name: 'Nav (Shopper)',
        description: 'Lifestyle and marketplace assistant.',
        capabilities: [
            {
                id: 'cap_nav_search',
                agentId: AGENT_IDS.NAV,
                type: 'TOOL_EXECUTION',
                resource: 'tool:marketplace_search',
                issuedAt: Date.now(),
                constraints: {
                    maxFrequencyPerMinute: 10
                }
            },
            {
                id: 'cap_nav_check', // Nav also needs to check budget sometimes? Policy decision: No, Nav asks Kai.
                agentId: AGENT_IDS.NAV,
                type: 'TOOL_EXECUTION',
                resource: 'tool:budget_check', // Granting for flow simplicity in PoC, but realistically should delegate
                issuedAt: Date.now()
            },
            {
                id: 'cap_nav_memory_read',
                agentId: AGENT_IDS.NAV,
                type: 'MEMORY_READ',
                resource: 'tool:retrieveMemory',
                issuedAt: Date.now()
            },
            {
                id: 'cap_nav_memory_write',
                agentId: AGENT_IDS.NAV,
                type: 'MEMORY_WRITE',
                resource: 'tool:storeMemory',
                issuedAt: Date.now()
            }
        ]
    }
};
