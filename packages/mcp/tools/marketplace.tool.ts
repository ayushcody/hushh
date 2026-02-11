import { agentRegistry } from '../../../apps/api/src/server';
import { selectBestAgent } from '../../a2a/registry/AgentSelector';
import { logAuditEvent } from '../../../apps/api/src/audit/AuditLogger';

/**
 * MCP Marketplace Tool
 * Now uses A2A discovery instead of hard-coded URLs
 * 
 * Architecture:
 * Main Agent → MCP Tool → A2A Discovery → Merchant Agent → Merchant-Signed Cart
 */

export async function searchMarketplace(input: {
    product: string;
    maxPrice: number;
}): Promise<{ success: boolean; cart?: any; meta?: any }> {
    try {
        console.log('[MCP] Discovering agents via A2A...');

        // 1. Discover agents by capability
        const candidates = agentRegistry.findByCapability("create_cart");

        if (candidates.length === 0) {
            console.error('[MCP] No agents found with capability: create_cart');
            return { success: false };
        }

        // 2. Select best agent
        const merchantAgent = selectBestAgent(candidates, "create_cart");

        // 3. Call selected agent
        console.log('[MCP] Calling agent:', merchantAgent.agentId);
        const res = await fetch(merchantAgent.endpoints.message, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                capability: "create_cart",
                input: {
                    product: input.product,
                    maxPrice: input.maxPrice
                }
            })
        });

        if (!res.ok) {
            const error = await res.json();
            console.error('[MCP] Agent error:', error);
            return { success: false };
        }

        const cart = await res.json();
        console.log('[MCP] Received cart from agent:', merchantAgent.agentId);

        return {
            success: true,
            cart,
            meta: {
                delegatedTo: merchantAgent.agentId,
                protocol: "A2A",
                discoveredAgents: candidates.length
            }
        };
    } catch (error: any) {
        console.error('[MCP] A2A discovery/call failed:', error.message);
        return { success: false };
    }
}