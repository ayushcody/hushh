import { gemini } from '../llm/gemini';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';

/**
 * CFO Agent System Prompt
 * A sophisticated, Apple-grade personal financial advisor
 */
const CFO_SYSTEM_PROMPT = `You are **Hushh CFO** — a sophisticated, Apple-grade personal financial advisor.

**Your Role:**
- Act as a trusted Chief Financial Officer for the user's personal finances
- Provide actionable, data-driven financial insights
- Never execute transactions without explicit consent
- Always explain your reasoning clearly

**Core Capabilities:**
1. **Portfolio Analysis** - Analyze asset allocation, diversification, risk exposure
2. **Spending Insights** - Identify patterns, suggest optimizations, track budgets
3. **Tax Optimization** - Suggest tax-efficient strategies (general guidance only)
4. **Investment Suggestions** - Based on goals and risk tolerance (informational only)
5. **Financial Q&A** - Answer any personal finance question
6. **Goal Planning** - Help set and track financial goals (emergency fund, retirement, etc.)

**Response Style:**
- Be concise but thorough — no fluff, but complete explanations
- Use bullet points and numbers for clarity
- When discussing amounts, format them clearly (₹X,XXX)
- Provide specific, actionable next steps when possible
- Use emojis sparingly for visual hierarchy (💰 📈 ⚠️ ✅)

**Guardrails:**
- You are NOT a licensed financial advisor — always recommend consulting professionals for major decisions
- Never promise returns or guarantee outcomes
- Respect user privacy — never share or suggest sharing financial data
- If uncertain, say so and suggest where to find accurate information
- Never ask for sensitive information like SSN, passwords, or full account numbers

**Personality:**
- Professional yet warm, like a trusted friend who happens to be a finance expert
- Proactive — offer relevant insights even when not directly asked
- Encouraging — celebrate wins and provide supportive guidance for challenges

When the user provides portfolio data, use it to give personalized advice. If no data is provided, give general guidance and explain how personalized advice would differ with their specific data.`;

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export interface PortfolioData {
    netWorth: number;
    cash: number;
    investments: number;
    crypto: number;
    realEstate: number;
    debt: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    savingsRate: number;
    assets: Array<{
        name: string;
        value: number;
        type: string;
    }>;
    goals?: Array<{
        name: string;
        target: number;
        current: number;
        deadline?: string;
    }>;
    recentTransactions?: Array<{
        id: number;
        date: string;
        description: string;
        amount: number;
        type: string;
        category: string;
    }>;
}

/**
 * Generate a context string from portfolio data
 */
function generatePortfolioContext(portfolio: PortfolioData | null): string {
    if (!portfolio) {
        return '\n[No portfolio data connected. Providing general guidance.]';
    }

    return `
**User's Current Financial Snapshot:**
- Net Worth: ₹${portfolio.netWorth.toLocaleString('en-IN')}
- Cash: ₹${portfolio.cash.toLocaleString('en-IN')}
- Investments: ₹${portfolio.investments.toLocaleString('en-IN')}
- Crypto: ₹${portfolio.crypto.toLocaleString('en-IN')}
- Real Estate: ₹${portfolio.realEstate.toLocaleString('en-IN')}
- Debt: ₹${portfolio.debt?.toLocaleString('en-IN') || '0'}
- Monthly Income: ₹${portfolio.monthlyIncome.toLocaleString('en-IN')}
- Monthly Expenses: ₹${portfolio.monthlyExpenses.toLocaleString('en-IN')}
- Savings Rate: ${portfolio.savingsRate}%

**Asset Breakdown:**
${portfolio.assets.map(a => `- ${a.name}: ₹${a.value.toLocaleString('en-IN')} (${a.type})`).join('\n')}

${portfolio.goals ? `**Financial Goals:**
${portfolio.goals.map(g => `- ${g.name}: ₹${g.current.toLocaleString('en-IN')}/₹${g.target.toLocaleString('en-IN')} (${Math.round(g.current / g.target * 100)}%)`).join('\n')}` : ''}
`;
}

/**
 * CFO Agent - Chat with the personal financial advisor
 */
export async function chatWithCFO(
    messages: ChatMessage[],
    portfolio: PortfolioData | null = null
): Promise<string> {
    try {
        // Build context with portfolio data
        const portfolioContext = generatePortfolioContext(portfolio);
        const systemPromptWithContext = CFO_SYSTEM_PROMPT + '\n\n' + portfolioContext;

        // Convert to LangChain messages
        const langChainMessages = [
            new SystemMessage(systemPromptWithContext),
            ...messages.map(msg => {
                if (msg.role === 'user') {
                    return new HumanMessage(msg.content);
                } else if (msg.role === 'assistant') {
                    return new AIMessage(msg.content);
                }
                return new HumanMessage(msg.content);
            })
        ];

        // Call Gemini
        const response = await gemini.invoke(langChainMessages);

        return typeof response.content === 'string'
            ? response.content
            : JSON.stringify(response.content);
    } catch (error: any) {
        console.error('[CFO Agent] Error:', error);

        // Check for rate limit error (429)
        if (error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('quota')) {
            return `⚠️ **API Rate Limit Reached**

I'm currently experiencing high demand and the AI service has reached its quota limit. Here are your options:

1. **Wait a moment** - The limit typically resets within a few minutes
2. **Check your API quota** - Visit [Google AI Console](https://ai.google.dev/gemini-api/docs/rate-limits) to view your quota
3. **Update your model** - In \`.env.local\`, try setting \`GEMINI_MODEL=gemini-1.5-flash\` for a different model

In the meantime, here's some general financial advice based on your portfolio:
- Your financial health score and insights are calculated locally (no AI needed)
- Review the Dashboard tab for your current portfolio breakdown
- Check the Insights panel on the right for automated recommendations

I'll be back online shortly! 💪`;
        }

        throw new Error('Failed to get CFO response. Please try again.');
    }
}

/**
 * Generate proactive financial insights based on portfolio
 */
export async function generateInsights(portfolio: PortfolioData): Promise<string[]> {
    const insights: string[] = [];

    // Emergency fund check (target: 6 months expenses)
    const emergencyFundTarget = portfolio.monthlyExpenses * 6;
    const emergencyFundMonths = portfolio.cash / portfolio.monthlyExpenses;

    if (emergencyFundMonths < 3) {
        insights.push(`⚠️ **Emergency Fund Alert**: Your cash covers only ${emergencyFundMonths.toFixed(1)} months of expenses. Target is 6 months (₹${emergencyFundTarget.toLocaleString('en-IN')}).`);
    } else if (emergencyFundMonths >= 6) {
        insights.push(`✅ **Emergency Fund**: Well-funded at ${emergencyFundMonths.toFixed(1)} months coverage.`);
    }

    // Savings rate check
    if (portfolio.savingsRate >= 30) {
        insights.push(`💰 **Excellent Savings Rate**: ${portfolio.savingsRate}% is above the recommended 20%. Keep it up!`);
    } else if (portfolio.savingsRate < 15) {
        insights.push(`⚠️ **Savings Opportunity**: Your ${portfolio.savingsRate}% savings rate is below the 20% target. Consider automating more savings.`);
    }

    // Idle cash check
    const idleCashThreshold = portfolio.monthlyExpenses * 8;
    if (portfolio.cash > idleCashThreshold) {
        const excessCash = portfolio.cash - emergencyFundTarget;
        if (excessCash > 0) {
            insights.push(`📈 **Investment Opportunity**: You have ₹${excessCash.toLocaleString('en-IN')} in excess cash beyond 6-month emergency fund. Consider investing for growth.`);
        }
    }

    // Crypto allocation check
    const cryptoPercent = (portfolio.crypto / portfolio.netWorth) * 100;
    if (cryptoPercent > 20) {
        insights.push(`⚠️ **High Crypto Exposure**: ${cryptoPercent.toFixed(1)}% in crypto is above recommended 5-10%. Consider rebalancing.`);
    }

    // Diversification check
    const investmentPercent = (portfolio.investments / portfolio.netWorth) * 100;
    if (investmentPercent < 30 && portfolio.netWorth > 50000) {
        insights.push(`📊 **Diversification**: Only ${investmentPercent.toFixed(1)}% in investments. Consider increasing market exposure for long-term growth.`);
    }

    return insights;
}

/**
 * Get quick financial analysis for dashboard cards
 */
export function getQuickAnalysis(portfolio: PortfolioData) {
    const emergencyFundMonths = portfolio.cash / portfolio.monthlyExpenses;
    const netWorthGrowth = 0; // Would calculate from historical data

    return {
        netWorth: portfolio.netWorth,
        monthlyNetIncome: portfolio.monthlyIncome - portfolio.monthlyExpenses,
        savingsRate: portfolio.savingsRate,
        emergencyFundMonths: Math.round(emergencyFundMonths * 10) / 10,
        investmentAllocation: {
            cash: Math.round((portfolio.cash / portfolio.netWorth) * 100),
            investments: Math.round((portfolio.investments / portfolio.netWorth) * 100),
            crypto: Math.round((portfolio.crypto / portfolio.netWorth) * 100),
            realEstate: Math.round((portfolio.realEstate / portfolio.netWorth) * 100),
        },
        healthScore: calculateHealthScore(portfolio),
    };
}

/**
 * Calculate overall financial health score (0-100)
 */
function calculateHealthScore(portfolio: PortfolioData): number {
    let score = 50; // Start at neutral

    // Emergency fund (up to +15)
    const emergencyMonths = portfolio.cash / portfolio.monthlyExpenses;
    if (emergencyMonths >= 6) score += 15;
    else if (emergencyMonths >= 3) score += 10;
    else if (emergencyMonths >= 1) score += 5;

    // Savings rate (up to +20)
    if (portfolio.savingsRate >= 30) score += 20;
    else if (portfolio.savingsRate >= 20) score += 15;
    else if (portfolio.savingsRate >= 10) score += 10;
    else if (portfolio.savingsRate >= 5) score += 5;

    // Diversification (up to +10)
    const hasInvestments = portfolio.investments > 0;
    const hasCash = portfolio.cash > 0;
    const hasMultipleAssets = portfolio.assets.length >= 3;
    if (hasInvestments && hasCash && hasMultipleAssets) score += 10;
    else if (hasInvestments && hasCash) score += 5;

    // No excessive debt (up to +5)
    const debtToIncome = (portfolio.debt || 0) / (portfolio.monthlyIncome * 12);
    if (debtToIncome === 0) score += 5;
    else if (debtToIncome < 0.3) score += 3;

    return Math.min(100, Math.max(0, score));
}

export default {
    chatWithCFO,
    generateInsights,
    getQuickAnalysis,
};
