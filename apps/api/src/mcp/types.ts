/**
 * MCP Types
 * Shared type definitions for Model Context Protocol
 */

export interface MCPToolResult {
    success: boolean;
    data?: any;
    error?: string;
}

export interface MCPToolDefinition {
    name: string;
    description: string;
    parameters: {
        type: 'object';
        properties: Record<string, any>;
        required?: string[];
    };
    handler: (params: any) => Promise<MCPToolResult>;
}

export interface MCPRequest {
    jsonrpc: '2.0';
    id: string | number;
    method: string;
    params?: any;
}

export interface MCPResponse {
    jsonrpc: '2.0';
    id: string | number;
    result?: any;
    error?: {
        code: number;
        message: string;
        data?: any;
    };
}

export interface MCPServerConfig {
    enableLogging?: boolean;
    requireConsent?: boolean;
}
