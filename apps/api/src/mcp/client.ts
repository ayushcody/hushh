/**
 * MCP Client Helper
 * Utility to call MCP tools from agents
 */

import type { MCPRequest, MCPResponse } from './types';

const MCP_ENDPOINT = process.env.MCP_ENDPOINT || 'http://127.0.0.1:3001/mcp';

export async function callMCPTool(
    toolName: string,
    params: Record<string, any>,
    userId?: string
): Promise<any> {
    // Add userId to params if provided
    const requestParams = userId ? { ...params, userId } : params;

    const mcpRequest: MCPRequest = {
        jsonrpc: '2.0',
        id: Date.now(),
        method: toolName,
        params: requestParams
    };

    try {
        const response = await fetch(MCP_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(mcpRequest)
        });

        if (!response.ok) {
            throw new Error(`MCP request failed: ${response.status}`);
        }

        const mcpResponse = (await response.json()) as MCPResponse;

        if (mcpResponse.error) {
            throw new Error(`MCP tool error: ${mcpResponse.error.message}`);
        }

        return mcpResponse.result;
    } catch (error: any) {
        console.error(`[MCP Client] Failed to call ${toolName}:`, error.message);
        throw error;
    }
}
