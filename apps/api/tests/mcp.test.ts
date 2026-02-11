/**
 * MCP Server Test
 * Test MCP JSON-RPC tool calling
 */

import { mcpServer } from '../src/mcp/mcpServer';
import type { MCPRequest, MCPResponse } from '../src/mcp/types';

describe('MCP Server', () => {
    describe('Tool Registration', () => {
        it('should list all registered tools', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 1,
                method: 'listTools'
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.jsonrpc).toBe('2.0');
            expect(response.id).toBe(1);
            expect(response.result).toHaveProperty('tools');
            expect(response.result.tools.length).toBeGreaterThan(0);
        });
    });

    describe('Financial Tools', () => {
        it('should fetch financial data for AAPL', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 2,
                method: 'fetchFinancialData',
                params: { ticker: 'AAPL' }
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeUndefined();
            expect(response.result).toHaveProperty('ticker', 'AAPL');
            expect(response.result).toHaveProperty('price');
            expect(typeof response.result.price).toBe('number');
        });

        it('should return error for unknown ticker', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 3,
                method: 'fetchFinancialData',
                params: { ticker: 'UNKNOWN' }
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeDefined();
            expect(response.error?.message).toContain('not found');
        });

        it('should get portfolio for user', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 4,
                method: 'getPortfolio',
                params: { userId: 'user123' }
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeUndefined();
            expect(response.result).toHaveProperty('holdings');
            expect(response.result).toHaveProperty('totalValue');
            expect(Array.isArray(response.result.holdings)).toBe(true);
        });

        it('should analyze portfolio', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 5,
                method: 'analyzePortfolio',
                params: { userId: 'user123' }
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeUndefined();
            expect(response.result).toHaveProperty('totalValue');
            expect(response.result).toHaveProperty('gainLoss');
            expect(response.result).toHaveProperty('gainLossPercent');
        });
    });

    describe('Consent Tools', () => {
        it('should check user consent', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 6,
                method: 'checkConsent',
                params: { userId: 'user123', dataType: 'financial' }
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeUndefined();
            expect(response.result).toHaveProperty('hasConsent');
            expect(typeof response.result.hasConsent).toBe('boolean');
        });
    });

    describe('Salesforce Tools', () => {
        it('should fetch Salesforce accounts', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 7,
                method: 'salesforceFetch',
                params: { objectType: 'Account', query: 'Acme' }
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeUndefined();
            expect(response.result).toHaveProperty('records');
            expect(Array.isArray(response.result.records)).toBe(true);
        });
    });

    describe('Stripe Tools', () => {
        it('should get Stripe balance', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 8,
                method: 'getStripeBalance',
                params: {}
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeUndefined();
            expect(response.result).toHaveProperty('available');
            expect(Array.isArray(response.result.available)).toBe(true);
        });

        it('should get revenue metrics', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 9,
                method: 'getRevenueMetrics',
                params: { period: 'month' }
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeUndefined();
            expect(response.result).toHaveProperty('totalRevenue');
            expect(typeof response.result.totalRevenue).toBe('number');
        });
    });

    describe('Error Handling', () => {
        it('should return error for unknown method', async () => {
            const request: MCPRequest = {
                jsonrpc: '2.0',
                id: 10,
                method: 'unknownMethod',
                params: {}
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeDefined();
            expect(response.error?.code).toBe(-32601);
            expect(response.error?.message).toContain('not found');
        });

        it('should handle invalid JSON-RPC version', async () => {
            const request: any = {
                jsonrpc: '1.0',
                id: 11,
                method: 'fetchFinancialData'
            };

            const response: MCPResponse = await mcpServer.handleRequest(request);

            expect(response.error).toBeDefined();
            expect(response.error?.code).toBe(-32600);
        });
    });
});
