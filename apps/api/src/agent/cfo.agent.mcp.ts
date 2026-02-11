/**
 * CFO Agent - ADK + MCP Integration
 * Production agent using Google ADK with MCP tool calls
 */

import { callMCPTool } from '../mcp/client';
import { gemini } from '../llm/gemini';
import { getFinancePortfolio } from '../services/financeContext.service';

/**
 * Access Portfolio Data (from DB or MCP)
 */
async function getPortfolioData(userId: string) {
    // 1. Try fetching from validated DB context (Seeded/Verified data)
    const dbPortfolio = await getFinancePortfolio(userId);
    if (dbPortfolio) return dbPortfolio;

    // 2. If not in DB, try MCP (which might fetch from DB via route or external)
    try {
        return await callMCPTool('getPortfolio', { userId }, userId);
    } catch (e) {
        console.warn('Failed to get portfolio from MCP:', e);
    }

    // 3. Fallback to a minimal empty structure to prevent crashes
    return {
        totalValue: 0,
        invested: 0,
        cash: 0,
        crypto: 0,
        realEstate: 0,
        gainLoss: 0,
        gainLossPercent: 0,
        holdingsCount: 0,
        monthlyIncome: 0,
        monthlyExpenses: 0,
        savingsRate: 0
    };
}

/**
 * Analyze Portfolio (A2A capable)
 */
export async function analyzePortfolio(userId: string = 'default_user') {
    let portfolioData = await getPortfolioData(userId);

    // If we have an MCP tool for analysis, use it?
    // Currently relying on Gemini for analysis or just returning data.
    // The previous code called `analyzePortfolio` MCP tool.

    try {
        const mcpAnalysis = await callMCPTool('analyzePortfolio', { userId }, userId);
        if (mcpAnalysis) portfolioData = mcpAnalysis; // Prefer MCP result if available
    } catch (mcpError: any) {
        if (mcpError?.message?.toLowerCase().includes('consent')) {
            throw mcpError;
        }
        console.warn('[CFO Agent] MCP analyzePortfolio failed, using raw data');
    }

    return {
        ...portfolioData,
        summary: `Total Value: $${(portfolioData.totalValue || 0).toLocaleString()}. Gain/Loss: $${(portfolioData.gainLoss || 0).toLocaleString()} (${portfolioData.gainLossPercent || 0}%)`
    };
}

/**
 * CFO Agent Chat Handler with ADK + MCP
 */
export async function chatWithCFO(
    messages: Array<{ role: string; content: string }>,
    userId: string = 'default_user'
): Promise<string> {
    const latestMessage = messages[messages.length - 1].content.toLowerCase();

    try {
        // Detect intent: Portfolio Analysis
        if (latestMessage.includes('portfolio') || latestMessage.includes('investment') || latestMessage.includes('holdings')) {
            // Fetch data
            const portfolioData = await analyzePortfolio(userId);

            const totalValue = portfolioData.totalValue || 0;
            const invested = portfolioData.invested || 0;
            const cash = portfolioData.cash || 0;
            const gainLoss = portfolioData.gainLoss || 0;
            const gainLossPercent = portfolioData.gainLossPercent || 0;

            return `📊 **Portfolio Analysis:**

Total Value: $${totalValue.toLocaleString()}
Invested: $${invested.toLocaleString()}
Cash: $${cash.toLocaleString()}
Gain/Loss: $${gainLoss.toLocaleString()} (${gainLossPercent}%)

Holdings: ${portfolioData.holdingsCount || 0} positions

${gainLoss > 0 ? '✅ Your portfolio is performing well!' : '⚠️ Consider reviewing your investment strategy.'}`;
        }

        // Detect intent: Budget Check
        if (latestMessage.includes('afford') || latestMessage.includes('budget') || latestMessage.includes('buy')) {
            const amountMatch = latestMessage.match(/[$]?(\d+)/);
            const amount = amountMatch ? parseInt(amountMatch[1]) : 1000;

            const portfolio = await getPortfolioData(userId);

            const monthlyExpenses = portfolio.monthlyExpenses || 5200;
            const buffer = monthlyExpenses * 3;
            const available = (portfolio.cash || 0) - buffer;

            if (available >= amount) {
                return `✅ **Budget Check: APPROVED**

You can afford $${amount.toLocaleString()}.

Available discretionary cash: $${available.toLocaleString()}
(after 3-month emergency buffer)`;
            } else {
                return `❌ **Budget Check: DENIED**

Requested: $${amount.toLocaleString()}
Available: $${Math.max(0, available).toLocaleString()}

You need to maintain a 3-month emergency fund ($${buffer.toLocaleString()}).
Current cash: $${(portfolio.cash || 0).toLocaleString()}`;
            }
        }

        // GENERAL QUERIES: Use Gemini AI directly
        console.log('[CFO Agent] 🤖 Using Gemini AI for general query...');

        // Fetch context for Gemini
        const portfolio = await getPortfolioData(userId);

        // Format history
        const history = messages.slice(0, -1).map(m => `${m.role === 'user' ? 'User' : 'Kai'}: ${m.content}`).join('\n');

        const response = await gemini.invoke(`You are **Kai**, a personal optimization + transactional execution agent.

**Your North Star:** "Get the best outcome with the least time + least risk — and log everything transparently."

**Personality:**
- Male, action-oriented, hustler energy
- Turns messy real-world steps into clean checklists
- Direct, efficient, helps user execute fast

**Core Capabilities:**
1. Buy/Sell + Negotiation: price discovery, listing creation, negotiation scripts
2. Personal Optimization: budget nudges, subscription trimming, deal-finding
3. Budget Checks: "Can I afford X?" analysis tied to goals

**Authority:**
- Can draft messages/listings/contracts (non-binding)
- Must get consent before accessing personal data
- All actions logged to audit trail

**Current User Context:**
- Net Worth: $${(portfolio.totalValue || 0).toLocaleString()}
- Cash: $${(portfolio.cash || 0).toLocaleString()}
- Investments: $${(portfolio.invested || 0).toLocaleString()}
- Crypto: $${(portfolio.crypto || 0).toLocaleString()}
- Monthly Income: $${(portfolio.monthlyIncome || 0).toLocaleString()}
- Monthly Expenses: $${(portfolio.monthlyExpenses || 0).toLocaleString()}
- Savings Rate: ${portfolio.savingsRate || 0}%

**Conversation History:**
${history}

User Question: "${messages[messages.length - 1].content}"

Respond as Kai. Be concise and actionable. Use checklists when helpful. Add appropriate emojis. Keep under 4 sentences unless a checklist is needed. Disclaim you're not a licensed financial advisor if suggesting investments.`);

        console.log('[CFO Agent] ✅ Gemini response received');
        return response.content as string;

    } catch (error: any) {
        // Handle consent errors specially
        if (error.message?.includes('Consent required')) {
            const consentType = error.data?.requiredConsent || 'financial';
            return `🔒 **Consent Required**

I need your permission to access your **${consentType}** data before I can help with this.

**How to grant access:**
1. Go to **Settings** → **Consents** or visit [Consent Settings](/profile?tab=consent)
2. Find the **"${consentType}"** category
3. Toggle it **ON** to grant access

Your consent will remain active until you revoke it. You can change this at any time.

Once granted, come back here and ask me again!`;
        }

        console.error('[CFO Agent] Error:', error);
        return `Sorry, I encountered an error: ${error.message || 'Unknown error'}. Please try again.`;
    }
}

/**
 * A2A Budget Check Handler (for other agents)
 */
export async function handleBudgetCheck(
    amount: number,
    userId: string = 'default_user'
): Promise<{ approved: boolean; reason: string }> {
    try {
        const portfolio = await getPortfolioData(userId);

        const monthlyExpenses = portfolio.monthlyExpenses || 5200;
        const buffer = monthlyExpenses * 3;
        const available = (portfolio.cash || 0) - buffer;

        if (available >= amount) {
            return {
                approved: true,
                reason: `APPROVED. Available: $${available.toLocaleString()}`
            };
        } else {
            return {
                approved: false,
                reason: `DENIED. Only $${Math.max(0, available).toLocaleString()} available after buffer.`
            };
        }
    } catch (error: any) {
        return {
            approved: false,
            reason: `Error checking budget: ${error.message}`
        };
    }
}
