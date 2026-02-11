/**
 * MCP Server for Hushh Consent Management
 * 
 * This creates a Model Context Protocol server that exposes
 * consent management as MCP tools/resources that any LLM can use.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
    CallToolRequestSchema,
    ListToolsRequestSchema,
    Tool,
} from '@modelcontextprotocol/sdk/types.js';

import { getUserConsents, updateConsent, grantConsentToService } from '../services/consent.service';
import { ConsentCategoryId, ConsentState } from '../../../../packages/contracts/consent.schema';

// Create MCP server
const server = new Server(
    {
        name: 'hushh-consent-mcp',
        version: '1.0.0',
    },
    {
        capabilities: {
            tools: {},
        },
    }
);

// Define MCP tools
const tools: Tool[] = [
    {
        name: 'get_consent_status',
        description: 'Get the current consent status for a user across all data categories',
        inputSchema: {
            type: 'object',
            properties: {
                userId: {
                    type: 'string',
                    description: 'User ID to check consent for',
                },
            },
            required: ['userId'],
        },
    },
    {
        name: 'grant_consent',
        description: 'Grant consent for a specific data category to a service',
        inputSchema: {
            type: 'object',
            properties: {
                userId: { type: 'string' },
                category: {
                    type: 'string',
                    enum: ['profile', 'calendar', 'email', 'location', 'health', 'financial'],
                },
                serviceName: { type: 'string' },
                purpose: { type: 'string' },
            },
            required: ['userId', 'category', 'serviceName'],
        },
    },
    {
        name: 'revoke_consent',
        description: 'Revoke consent for a specific data category',
        inputSchema: {
            type: 'object',
            properties: {
                userId: { type: 'string' },
                category: { type: 'string' },
                reason: { type: 'string' },
            },
            required: ['userId', 'category'],
        },
    },
];

// List tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools,
}));

// Call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    switch (name) {
        case 'get_consent_status': {
            const consents = await getUserConsents(args.userId as string);
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify(consents, null, 2),
                    },
                ],
            };
        }

        case 'grant_consent': {
            const record = await grantConsentToService(
                args.userId as string,
                args.category as ConsentCategoryId,
                args.serviceName as string,
                args.purpose as string
            );
            return {
                content: [
                    {
                        type: 'text',
                        text: `Consent granted: ${JSON.stringify(record)}`,
                    },
                ],
            };
        }

        case 'revoke_consent': {
            const record = await updateConsent(
                args.userId as string,
                args.category as ConsentCategoryId,
                'revoked' as ConsentState,
                {
                    source: 'user',
                    reason: args.reason as string,
                }
            );
            return {
                content: [
                    {
                        type: 'text',
                        text: `Consent revoked: ${JSON.stringify(record)}`,
                    },
                ],
            };
        }

        default:
            throw new Error(`Unknown tool: ${name}`);
    }
});

// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('[MCP] Hushh Consent Server started');
}

main().catch(console.error);
