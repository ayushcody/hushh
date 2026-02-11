/**
 * MCP Tool: Financial Data
 * Provides market data and portfolio queries via MCP
 */

import type { MCPToolResult } from '../../mcp/types';

export const financialTools = {
    /**
     * Fetch current market price for a ticker
     */
    fetchFinancialData: async (params: { ticker: string }): Promise<MCPToolResult> => {
        const { ticker } = params;

        // Mock market data - in production, call external API
        const mockPrices: Record<string, number> = {
            AAPL: 178.50,
            GOOGL: 142.30,
            MSFT: 380.75,
            TSLA: 245.60,
            AMZN: 175.20
        };

        const price = mockPrices[ticker.toUpperCase()];

        if (!price) {
            return {
                success: false,
                error: `Ticker ${ticker} not found in market data`
            };
        }

        return {
            success: true,
            data: {
                ticker: ticker.toUpperCase(),
                price,
                currency: 'USD',
                timestamp: new Date().toISOString(),
                source: 'mock_market_api'
            }
        };
    },

    /**
     * Get user's portfolio holdings
     */
    getPortfolio: async (params: { userId: string }): Promise<MCPToolResult> => {
        const { userId } = params;

        // Mock portfolio - in production, query from database
        const mockPortfolio = {
            userId,
            holdings: [
                { ticker: 'AAPL', shares: 10, avgCost: 150.0 },
                { ticker: 'GOOGL', shares: 5, avgCost: 120.0 },
                { ticker: 'MSFT', shares: 8, avgCost: 350.0 }
            ],
            cash: 50000,
            totalValue: 0,
            timestamp: new Date().toISOString()
        };

        // Calculate total value
        const prices = await Promise.all(
            mockPortfolio.holdings.map(h => financialTools.fetchFinancialData({ ticker: h.ticker }))
        );

        mockPortfolio.totalValue = mockPortfolio.holdings.reduce((sum, holding, idx) => {
            const priceData = prices[idx];
            if (priceData.success && priceData.data) {
                return sum + (holding.shares * priceData.data.price);
            }
            return sum;
        }, mockPortfolio.cash);

        return {
            success: true,
            data: mockPortfolio
        };
    },

    /**
     * Calculate portfolio analytics
     */
    analyzePortfolio: async (params: { userId: string }): Promise<MCPToolResult> => {
        const portfolioResult = await financialTools.getPortfolio(params);

        if (!portfolioResult.success) {
            return portfolioResult;
        }

        const portfolio = portfolioResult.data;
        const holdings = portfolio.holdings || [];

        // Calculate metrics
        const totalInvested = holdings.reduce((sum: number, h: any) => sum + (h.shares * h.avgCost), 0);
        const currentValue = portfolio.totalValue - portfolio.cash;
        const gainLoss = currentValue - totalInvested;
        const gainLossPercent = totalInvested > 0 ? (gainLoss / totalInvested) * 100 : 0;

        return {
            success: true,
            data: {
                totalValue: portfolio.totalValue,
                invested: totalInvested,
                cash: portfolio.cash,
                gainLoss,
                gainLossPercent: gainLossPercent.toFixed(2),
                holdingsCount: holdings.length,
                timestamp: new Date().toISOString()
            }
        };
    }
};
