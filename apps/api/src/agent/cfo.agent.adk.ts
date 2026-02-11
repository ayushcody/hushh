/**
 * Example: CFO Agent using Google ADK
 * 
 * This demonstrates how to use the official @google/adk package
 * for more robust agent orchestration, tool calling, and state management.
 */

import { Agent, Tool } from '@google/adk';

// Define tools using ADK's type-safe tool system
const portfolioAnalysisTool: Tool = {
    name: 'analyzePortfolio',
    description: 'Analyzes user portfolio and provides financial insights',
    parameters: {
        type: 'object',
        properties: {
            userId: { type: 'string', description: 'User ID' },
            includeRecommendations: { type: 'boolean', description: 'Include investment recommendations' }
        },
        required: ['userId']
    },
    handler: async ({ userId, includeRecommendations }) => {
        // TODO: Replace with actual portfolio fetch
        const portfolio = {
            netWorth: 127500,
            cash: 15000,
            savingsRate: 38.8
        };

        const analysis = {
            healthScore: 85,
            cashRatio: (portfolio.cash / portfolio.netWorth * 100).toFixed(1),
            recommendation: includeRecommendations
                ? 'Your emergency fund is healthy. Consider investing excess cash.'
                : null
        };

        return JSON.stringify(analysis);
    }
};

const budgetCheckTool: Tool = {
    name: 'checkBudget',
    description: 'Check if user can afford a discretionary expense',
    parameters: {
        type: 'object',
        properties: {
            amount: { type: 'number', description: 'Expense amount in currency' },
            category: { type: 'string', description: 'Expense category (optional)' }
        },
        required: ['amount']
    },
    handler: async ({ amount, category }) => {
        // TODO: Fetch real portfolio
        const portfolio = { cash: 15000, monthlyExpenses: 5200 };
        const buffer = portfolio.monthlyExpenses * 3;
        const available = portfolio.cash - buffer;

        if (available >= amount) {
            return JSON.stringify({
                approved: true,
                available,
                message: `Approved. You have ₹${available} discretionary cash.`
            });
        } else {
            return JSON.stringify({
                approved: false,
                available: Math.max(0, available),
                message: `Denied. Only ₹${Math.max(0, available)} available after buffer.`
            });
        }
    }
};

// Create the CFO Agent using ADK
export const cfoAgentADK = new Agent({
    name: 'CFO Agent',
    description: 'Personal financial advisor powered by Google ADK',
    model: 'gemini-2.0-flash', // Or whatever model you're using
    instructions: `You are Hushh CFO — a sophisticated personal financial advisor.
  
Your capabilities:
- Portfolio analysis and insights
- Budget checking for discretionary expenses
- Tax optimization suggestions
- Investment recommendations

Always be concise, data-driven, and respect user privacy.`,
    tools: [portfolioAnalysisTool, budgetCheckTool],

    // ADK handles conversation state automatically
    config: {
        temperature: 0.7,
        maxTokens: 1000
    }
});

/**
 * Example usage:
 * 
 * const response = await cfoAgentADK.run({
 *   message: "Can I afford a ₹5000 spa day?",
 *   sessionId: "user_123"
 * });
 */
