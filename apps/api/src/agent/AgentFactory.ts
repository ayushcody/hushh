/**
 * Agent Factory
 * Creates agents with integrated ADK, MCP, A2A, and AP2 capabilities
 */

import { callMCPTool } from '../mcp/client';

/**
 * Agent persona definitions
 */
export type AgentPersona = 'kai' | 'nav' | 'concierge';

/**
 * Agent configuration
 */
export interface AgentConfig {
    persona: AgentPersona;
    mcpTools: string[]; // List of MCP tools this agent can use
    a2aCapabilities: string[]; // A2A capabilities
    ap2Enabled: boolean; // Whether agent can handle payments
}

/**
 * Agent metadata
 */
export interface AgentMetadata {
    agentId: string;
    name: string;
    description: string;
    persona: AgentPersona;
    capabilities: string[];
    mcpTools: string[];
    createdAt: Date;
}

/**
 * Agent Factory
 */
export class AgentFactory {
    /**
     * Create an agent with full protocol integration
     */
    static createAgent(config: AgentConfig): AgentMetadata {
        const agentId = `${config.persona}_agent_${Date.now()}`;

        const metadata: AgentMetadata = {
            agentId,
            name: this.getAgentName(config.persona),
            description: this.getAgentDescription(config.persona),
            persona: config.persona,
            capabilities: config.a2aCapabilities,
            mcpTools: config.mcpTools,
            createdAt: new Date()
        };

        console.log(`[Agent Factory] Created agent: ${metadata.name}`);
        console.log(`[Agent Factory] MCP Tools: ${config.mcpTools.join(', ')}`);
        console.log(`[Agent Factory] A2A Capabilities: ${config.a2aCapabilities.join(', ')}`);
        console.log(`[Agent Factory] AP2 Enabled: ${config.ap2Enabled}`);

        return metadata;
    }

    /**
     * Get agent name by persona
     */
    private static getAgentName(persona: AgentPersona): string {
        const names = {
            kai: 'Kai - CFO Agent',
            nav: 'Nav - Lifestyle Agent',
            concierge: 'Concierge - Service Agent'
        };
        return names[persona];
    }

    /**
     * Get agent description by persona
     */
    private static getAgentDescription(persona: AgentPersona): string {
        const descriptions = {
            kai: 'Personal financial advisor with portfolio analysis and budget management',
            nav: 'Lifestyle and booking assistant for travel, dining, and experiences',
            concierge: 'Premium concierge service for personalized recommendations'
        };
        return descriptions[persona];
    }

    /**
     * Get recommended MCP tools for persona
     */
    static getRecommendedMCPTools(persona: AgentPersona): string[] {
        const toolMap = {
            kai: [
                'fetchFinancialData',
                'getPortfolio',
                'analyzePortfolio',
                'getStripeBalance',
                'getRevenueMetrics'
            ],
            nav: [
                'salesforceFetch',
                'checkConsent',
                'fetchFinancialData' // For budget checks
            ],
            concierge: [
                'salesforceFetch',
                'salesforceCreate',
                'checkConsent'
            ]
        };
        return toolMap[persona];
    }

    /**
     * Get recommended A2A capabilities for persona
     */
    static getRecommendedA2ACapabilities(persona: AgentPersona): string[] {
        const capabilityMap = {
            kai: [
                'budget_approval',
                'portfolio_analysis',
                'financial_advisory'
            ],
            nav: [
                'booking_management',
                'experience_recommendation',
                'budget_check_request'
            ],
            concierge: [
                'service_booking',
                'vendor_coordination',
                'premium_recommendations'
            ]
        };
        return capabilityMap[persona];
    }

    /**
     * Create CFO agent (Kai)
     */
    static createKai(): AgentMetadata {
        return this.createAgent({
            persona: 'kai',
            mcpTools: this.getRecommendedMCPTools('kai'),
            a2aCapabilities: this.getRecommendedA2ACapabilities('kai'),
            ap2Enabled: true
        });
    }

    /**
     * Create Lifestyle agent (Nav)
     */
    static createNav(): AgentMetadata {
        return this.createAgent({
            persona: 'nav',
            mcpTools: this.getRecommendedMCPTools('nav'),
            a2aCapabilities: this.getRecommendedA2ACapabilities('nav'),
            ap2Enabled: true
        });
    }

    /**
     * Create Concierge agent
     */
    static createConcierge(): AgentMetadata {
        return this.createAgent({
            persona: 'concierge',
            mcpTools: this.getRecommendedMCPTools('concierge'),
            a2aCapabilities: this.getRecommendedA2ACapabilities('concierge'),
            ap2Enabled: false
        });
    }
}

/**
 * Example usage:
 * 
 * const kai = AgentFactory.createKai();
 * const nav = AgentFactory.createNav();
 * 
 * // Agent can now call MCP tools:
 * const portfolio = await callMCPTool(kai.mcpTools[1], { userId });
 */
