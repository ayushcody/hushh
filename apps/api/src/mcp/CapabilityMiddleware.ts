/**
 * Capability Middleware
 * Enforces System Permissions (RBAC) before MCP tool execution.
 * This is the FIRST gate.
 */

import { AGENT_MANIFESTS } from '../agent/manifests';

/**
 * Check if an Agent has the capability to execute a Tool.
 */
export function checkCapability(agentId: string, toolName: string): boolean {
    const manifest = AGENT_MANIFESTS[agentId];

    if (!manifest) {
        console.warn(`[Capability] Unknown Agent ID: ${agentId}`);
        return false;
    }

    const hasCap = manifest.capabilities.some(cap => {
        // Direct tool execution capability
        if (cap.type === 'TOOL_EXECUTION' && cap.resource === `tool:${toolName}`) return true;

        // Memory specific capabilities mappings
        if (toolName === 'retrieveMemory' && cap.type === 'MEMORY_READ') return true;
        if (toolName === 'storeMemory' && cap.type === 'MEMORY_WRITE') return true;

        return false;
    });

    if (!hasCap) {
        console.warn(`[Capability] Access Denied: Agent ${agentId} tried to call ${toolName}`);
    }

    return hasCap;
}

/**
 * Middleware wrapper
 */
export function enforceCapability(agentId: string, toolName: string): void {
    if (!checkCapability(agentId, toolName)) {
        throw new Error(`Access Denied: Agent ${agentId} lacks capability for ${toolName}`);
    }
}
