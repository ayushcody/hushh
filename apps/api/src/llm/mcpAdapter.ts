import { listTools } from '../../../packages/mcp/server/listTools';
import { callTool } from '../../../packages/mcp/server/callTool';

/**
 * Simple MCP client adapter for LangChain
 * This wraps our existing MCP server functions
 * Later: replace with HTTP client for remote MCP server
 */
export const mcpAdapter = {
    async listTools() {
        return listTools();
    },

    async callTool(name: string, input: any) {
        return callTool(name, input);
    }
};

export default mcpAdapter;
