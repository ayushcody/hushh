/**
 * MCP Server
 * Production Model Context Protocol JSON-RPC server
 * Exposes all backend tools for agent consumption
 */

import type {
    MCPToolDefinition,
    MCPRequest,
    MCPResponse,
    MCPServerConfig,
    MCPToolResult
} from './types';
import { financialTools } from './tools/financialTools';
import { consentTools } from './tools/consentTools';
import { salesforceTools } from './tools/salesforceTools';
import { hubspotTools } from './tools/hubspotTools';
import { stripeTools } from './tools/stripeTools';
import { memoryTools } from './tools/memory.tool';

export class MCPServer {
    private tools: Map<string, MCPToolDefinition> = new Map();
    private config: MCPServerConfig;

    constructor(config: MCPServerConfig = {}) {
        this.config = {
            enableLogging: true,
            requireConsent: false,
            ...config
        };

        this.registerDefaultTools();
    }

    /**
     * Register all default tools
     */
    private registerDefaultTools() {
        // Financial tools
        this.registerTool({
            name: 'fetchFinancialData',
            description: 'Fetch current market price for a stock ticker',
            parameters: {
                type: 'object',
                properties: {
                    ticker: { type: 'string', description: 'Stock ticker symbol (e.g., AAPL)' }
                },
                required: ['ticker']
            },
            handler: financialTools.fetchFinancialData
        });

        this.registerTool({
            name: 'getPortfolio',
            description: 'Get user portfolio holdings',
            parameters: {
                type: 'object',
                properties: {
                    userId: { type: 'string', description: 'User identifier' }
                },
                required: ['userId']
            },
            handler: financialTools.getPortfolio
        });

        this.registerTool({
            name: 'analyzePortfolio',
            description: 'Calculate portfolio analytics and metrics',
            parameters: {
                type: 'object',
                properties: {
                    userId: { type: 'string', description: 'User identifier' }
                },
                required: ['userId']
            },
            handler: financialTools.analyzePortfolio
        });

        // Consent tools
        this.registerTool({
            name: 'checkConsent',
            description: 'Check if user has granted consent for data access',
            parameters: {
                type: 'object',
                properties: {
                    userId: { type: 'string', description: 'User identifier' },
                    dataType: {
                        type: 'string',
                        enum: ['financial', 'shopping', 'health', 'location'],
                        description: 'Type of data to check consent for'
                    }
                },
                required: ['userId', 'dataType']
            },
            handler: consentTools.checkConsent
        });

        this.registerTool({
            name: 'updateConsent',
            description: 'Update user consent for data access',
            parameters: {
                type: 'object',
                properties: {
                    userId: { type: 'string', description: 'User identifier' },
                    dataType: {
                        type: 'string',
                        enum: ['financial', 'shopping', 'health', 'location'],
                        description: 'Type of data'
                    },
                    granted: { type: 'boolean', description: 'Whether consent is granted' }
                },
                required: ['userId', 'dataType', 'granted']
            },
            handler: consentTools.updateConsent
        });

        // Salesforce tools
        this.registerTool({
            name: 'salesforceFetch',
            description: 'Fetch data from Salesforce CRM. Supports SOQL-like queries (e.g., "Industry = Technology", "Stage = Negotiation")',
            parameters: {
                type: 'object',
                properties: {
                    objectType: {
                        type: 'string',
                        enum: ['Account', 'Contact', 'Opportunity', 'Lead', 'Case'],
                        description: 'Salesforce object type'
                    },
                    query: { type: 'string', description: 'Search query or SOQL-like filter (optional)' },
                    limit: { type: 'number', description: 'Maximum records to return (default 50)' }
                },
                required: ['objectType']
            },
            handler: salesforceTools.salesforceFetch
        });

        this.registerTool({
            name: 'salesforceUpdate',
            description: 'Update an existing record in Salesforce',
            parameters: {
                type: 'object',
                properties: {
                    objectType: {
                        type: 'string',
                        enum: ['Account', 'Contact', 'Opportunity', 'Lead', 'Case'],
                        description: 'Salesforce object type'
                    },
                    recordId: { type: 'string', description: 'Record ID to update' },
                    data: { type: 'object', description: 'Fields to update' }
                },
                required: ['objectType', 'recordId', 'data']
            },
            handler: salesforceTools.salesforceUpdate
        });

        this.registerTool({
            name: 'salesforceStats',
            description: 'Get aggregate statistics from Salesforce (e.g., opportunity pipeline by stage, accounts by industry)',
            parameters: {
                type: 'object',
                properties: {
                    objectType: {
                        type: 'string',
                        enum: ['Account', 'Contact', 'Opportunity', 'Lead', 'Case'],
                        description: 'Salesforce object type'
                    }
                },
                required: ['objectType']
            },
            handler: salesforceTools.salesforceStats
        });

        // HubSpot CRM tools
        this.registerTool({
            name: 'hubspotFetchContacts',
            description: 'Fetch contacts from HubSpot CRM. Supports filters like "company = Acme" or "lifecycleStage = customer"',
            parameters: {
                type: 'object',
                properties: {
                    query: { type: 'string', description: 'Search query or filter (optional)' },
                    limit: { type: 'number', description: 'Maximum records to return (default 50)' }
                }
            },
            handler: hubspotTools.hubspotFetchContacts
        });

        this.registerTool({
            name: 'hubspotFetchCompanies',
            description: 'Fetch companies from HubSpot CRM. Supports filters like "industry = Healthcare"',
            parameters: {
                type: 'object',
                properties: {
                    query: { type: 'string', description: 'Search query or filter (optional)' },
                    limit: { type: 'number', description: 'Maximum records to return (default 50)' }
                }
            },
            handler: hubspotTools.hubspotFetchCompanies
        });

        this.registerTool({
            name: 'hubspotFetchDeals',
            description: 'Fetch deals from HubSpot CRM. Supports stage filtering',
            parameters: {
                type: 'object',
                properties: {
                    query: { type: 'string', description: 'Search query (optional)' },
                    stage: { type: 'string', description: 'Filter by deal stage (closedwon, closedlost, proposalmade, etc.)' },
                    limit: { type: 'number', description: 'Maximum records to return (default 50)' }
                }
            },
            handler: hubspotTools.hubspotFetchDeals
        });

        this.registerTool({
            name: 'hubspotCreateContact',
            description: 'Create a new contact in HubSpot',
            parameters: {
                type: 'object',
                properties: {
                    firstName: { type: 'string', description: 'Contact first name' },
                    lastName: { type: 'string', description: 'Contact last name' },
                    email: { type: 'string', description: 'Contact email' },
                    phone: { type: 'string', description: 'Contact phone (optional)' },
                    company: { type: 'string', description: 'Company name (optional)' },
                    jobTitle: { type: 'string', description: 'Job title (optional)' }
                },
                required: ['firstName', 'lastName', 'email']
            },
            handler: hubspotTools.hubspotCreateContact
        });

        this.registerTool({
            name: 'hubspotCreateDeal',
            description: 'Create a new deal in HubSpot',
            parameters: {
                type: 'object',
                properties: {
                    dealName: { type: 'string', description: 'Deal name' },
                    amount: { type: 'number', description: 'Deal amount' },
                    stage: { type: 'string', description: 'Deal stage (default: appointmentscheduled)' },
                    closeDate: { type: 'string', description: 'Expected close date (YYYY-MM-DD)' },
                    companyId: { type: 'string', description: 'Associated company ID (optional)' },
                    contactId: { type: 'string', description: 'Associated contact ID (optional)' }
                },
                required: ['dealName', 'amount']
            },
            handler: hubspotTools.hubspotCreateDeal
        });

        this.registerTool({
            name: 'hubspotPipelineStats',
            description: 'Get HubSpot sales pipeline statistics including win rate and stage breakdown',
            parameters: {
                type: 'object',
                properties: {}
            },
            handler: hubspotTools.hubspotPipelineStats
        });

        // Stripe tools
        this.registerTool({
            name: 'getStripeBalance',
            description: 'Get Stripe account balance',
            parameters: {
                type: 'object',
                properties: {
                    accountId: { type: 'string', description: 'Stripe account ID (optional)' }
                }
            },
            handler: stripeTools.getStripeBalance
        });

        this.registerTool({
            name: 'getRevenueMetrics',
            description: 'Calculate revenue metrics from Stripe',
            parameters: {
                type: 'object',
                properties: {
                    accountId: { type: 'string', description: 'Stripe account ID (optional)' },
                    period: {
                        type: 'string',
                        enum: ['day', 'week', 'month'],
                        description: 'Time period for metrics'
                    }
                }
            },
            handler: stripeTools.getRevenueMetrics
        });

        // Memory tools
        this.registerTool({
            name: 'storeMemory',
            description: 'Store a value in long-term memory',
            parameters: {
                type: 'object',
                properties: {
                    userId: { type: 'string', description: 'User identifier' },
                    key: { type: 'string', description: 'Memory key' },
                    value: { type: 'string', description: 'Value to store' }, // Simplified to string for now or any
                    agentId: { type: 'string', description: 'Agent identifier' }
                },
                required: ['userId', 'key', 'value']
            },
            handler: memoryTools.storeMemory
        });

        this.registerTool({
            name: 'retrieveMemory',
            description: 'Retrieve a value from long-term memory',
            parameters: {
                type: 'object',
                properties: {
                    userId: { type: 'string', description: 'User identifier' },
                    key: { type: 'string', description: 'Memory key' }
                },
                required: ['userId', 'key']
            },
            handler: memoryTools.retrieveMemory
        });

        this.log(`Registered ${this.tools.size} MCP tools`);
    }

    /**
     * Register a new tool
     */
    registerTool(tool: MCPToolDefinition) {
        this.tools.set(tool.name, tool);
        this.log(`Registered tool: ${tool.name}`);
    }

    /**
     * Handle JSON-RPC request
     */
    async handleRequest(request: MCPRequest, userId?: string, agentId?: string): Promise<MCPResponse> {
        this.log(`[MCP] Request: ${request.method}`, request.params);

        // Validate JSON-RPC version
        if (request.jsonrpc !== '2.0') {
            return this.errorResponse(request.id, -32600, 'Invalid JSON-RPC version');
        }

        if (this.config.requireConsent && !userId && request.method !== 'listTools') {
            return this.errorResponse(request.id, -32002, 'User context missing for consent-guarded MCP call');
        }

        // 1. Enforce Capability (System Permission) - Skip for listTools
        if (agentId && request.method !== 'listTools') {
            const { enforceCapability } = await import('./CapabilityMiddleware');
            try {
                enforceCapability(agentId, request.method);
            } catch (error: any) {
                return this.errorResponse(request.id, -32003, error.message);
            }
        } else if (request.method !== 'listTools' && !agentId) {
            // If we want strict mode, we could error here if no agentId provided.
            // For now, warn.
            console.warn('[MCP] Warning: No Agent ID provided for capability check.');
        }

        // 2. Enforce Consent (User Permission)
        if (this.config.requireConsent && userId) {
            const { enforceConsent } = await import('./ConsentMiddleware');
            const consentResult = await enforceConsent(request, userId);

            if (consentResult) {
                // Consent denied - return error response
                return consentResult;
            }
        }

        // Handle tool call
        if (request.method && this.tools.has(request.method)) {
            return await this.executeTool(request);
        }

        // Handle introspection
        if (request.method === 'listTools') {
            return this.listTools(request.id);
        }

        // Unknown method
        return this.errorResponse(request.id, -32601, `Method not found: ${request.method}`);
    }

    /**
     * Execute a tool
     */
    private async executeTool(request: MCPRequest): Promise<MCPResponse> {
        const tool = this.tools.get(request.method);
        if (!tool) {
            return this.errorResponse(request.id, -32601, 'Tool not found');
        }

        try {
            const result: MCPToolResult = await tool.handler(request.params || {});

            if (!result.success) {
                return this.errorResponse(request.id, -32000, result.error || 'Tool execution failed');
            }

            return {
                jsonrpc: '2.0',
                id: request.id,
                result: result.data
            };
        } catch (error: any) {
            this.log(`[MCP] Tool error: ${error.message}`);
            return this.errorResponse(request.id, -32000, `Tool execution error: ${error.message}`);
        }
    }

    /**
     * List available tools
     */
    private listTools(id: string | number): MCPResponse {
        const toolList = Array.from(this.tools.values()).map(tool => ({
            name: tool.name,
            description: tool.description,
            parameters: tool.parameters
        }));

        return {
            jsonrpc: '2.0',
            id,
            result: {
                tools: toolList,
                count: toolList.length
            }
        };
    }

    /**
     * Create error response
     */
    private errorResponse(id: string | number, code: number, message: string): MCPResponse {
        return {
            jsonrpc: '2.0',
            id,
            error: {
                code,
                message
            }
        };
    }

    /**
     * Log message
     */
    private log(message: string, data?: any) {
        if (this.config.enableLogging) {
            console.log(message, data || '');
        }
    }
}

// Singleton instance with consent enforcement enabled
export const mcpServer = new MCPServer({
    enableLogging: true,
    requireConsent: true // Enforce consent checks
});
