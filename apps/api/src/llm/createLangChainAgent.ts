import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import mcpAdapter from './mcpAdapter';

/**
 * Convert MCP tools to LangChain tools
 */
async function getMCPToolsAsLangChainTools() {
    const mcpTools = await mcpAdapter.listTools();

    return mcpTools.map((tool: any) => {
        // Create Zod schema from MCP tool schema
        const schema = z.object({
            product: z.string().optional(),
            maxPrice: z.number().optional(),
            price: z.number().optional(),
        });

        return new DynamicStructuredTool({
            name: tool.name,
            description: tool.description,
            schema,
            func: async (input: any) => {
                console.log(`[LangChain] Tool suggested: ${tool.name}`, input);
                // Return suggestion only - don't execute
                return JSON.stringify({
                    suggested: true,
                    toolName: tool.name,
                    params: input
                });
            },
        });
    });
}

/**
 * Create LangChain agent with Gemini model
 * Tools are registered but NOT executed by LangChain
 */
export async function createLangChainAgent() {
    const model = new ChatGoogleGenerativeAI({
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        temperature: 0,
        apiKey: process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
    });

    const tools = await getMCPToolsAsLangChainTools();

    // Bind tools to model (for reasoning only)
    const modelWithTools = model.bind({ tools });

    return {
        model: modelWithTools,
        tools,
    };
}
