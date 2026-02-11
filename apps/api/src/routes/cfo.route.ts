import { Router, Request, Response } from 'express';
import { chatWithCFO, handleBudgetCheck } from '../agent/cfo.agent.mcp';
import { generateInsights, getQuickAnalysis, PortfolioData, ChatMessage } from '../agent/cfo.agent';
import { agentRegistry } from '../services/registry.service';
import { logAuditEvent } from '../audit/AuditLogger';
import { prisma } from '../services/db.service';

const router = Router();

// Helper: Fetch Finance Context from DB
async function getFinanceContext(userId: string): Promise<PortfolioData | null> {
    // Find latest verified context for this user's finance thread
    // We assume there's a thread with section='finance'
    const thread = await prisma.thread.findFirst({
        where: {
            userId,
            section: 'finance'
        }
    });

    if (!thread) return null;

    const context = await prisma.financeVerifiedContext.findFirst({
        where: { threadId: thread.id },
        orderBy: { createdAt: 'desc' }
    });

    if (!context) return null;

    try {
        return JSON.parse(context.inputs as unknown as string) as PortfolioData;
    } catch (e) {
        console.error('Failed to parse finance context:', e);
        return null;
    }
}

/**
 * POST /api/cfo/chat
 * Chat with the CFO agent
 */
router.post('/chat', async (req: Request, res: Response) => {
    try {
        const { messages, mode = 'demo', userId = 'user_demo' } = req.body as {
            messages: ChatMessage[];
            mode?: 'demo' | 'real';
            userId?: string;
        };

        if (!messages || messages.length === 0) {
            return res.status(400).json({ error: 'Messages are required' });
        }

        // Fetch real data from DB (seeded or user)
        const portfolio = await getFinanceContext(userId);

        // If no data found, maybe fallback or error?
        // For now, if null, CFO agent handles it or we pass empty?
        // The CFO agent likely fetches it internally or we pass it? 
        // The previous code passed 'portfolio' logic inside the route?
        // Wait, existing code: `const portfolio = ...`. But it DOES NOT pass `portfolio` to `chatWithCFO`.
        // `chatWithCFO(messages, userId)` takes userId.
        // So `portfolio` variable in the route was UNUSED in previous core implementation?
        // Let's check existing code in step 439:
        // `const portfolio = ...`
        // `const response = await chatWithCFO(messages, userId);`
        // YES! `portfolio` variable was UNUSED in `POST /chat`!
        // It was only used for `DEMO_PORTFOLIO` reference in other endpoints. 
        // But `chatWithCFO` inside `cfo.agent.mcp.ts` likely fetches data itself?
        // I should check `cfo.agent.mcp.ts`. 
        // If `cfo.agent.mcp.ts` uses `DEMO_PORTFOLIO` internally, I need to refactor THAT file too.

        // Call MCP-powered CFO agent
        const response = await chatWithCFO(messages, userId);

        // Log audit event for CFO interaction
        logAuditEvent({
            userId,
            agentId: 'hushh_cfo_v1',
            type: 'agent_interaction',
            data: {
                action: 'chat',
                messageCount: messages.length,
                mode
            }
        });

        res.json({
            response,
            mode, // maintain mode in response for frontend compatibility
            timestamp: new Date().toISOString(),
        });
    } catch (error: any) {
        console.error('[CFO Route] Chat error:', error);
        res.status(500).json({ error: error.message || 'Failed to get CFO response' });
    }
});

/**
 * GET /api/cfo/portfolio
 * Get portfolio summary
 */
router.get('/portfolio', async (req: Request, res: Response) => {
    try {
        const mode = req.query.mode as 'demo' | 'real' || 'demo';
        const userId = (req.query.userId as string) || 'user_demo';

        const portfolio = await getFinanceContext(userId);

        if (!portfolio) {
            return res.status(404).json({ error: 'Finance profile not found' });
        }

        const analysis = getQuickAnalysis(portfolio);

        res.json({
            portfolio,
            analysis,
            mode,
            connectedSources: [], // TODO: Implementation
        });
    } catch (error: any) {
        console.error('[CFO Route] Portfolio error:', error);
        res.status(500).json({ error: error.message || 'Failed to get portfolio' });
    }
});

/**
 * GET /api/cfo/transactions
 * Get recent transactions
 */
router.get('/transactions', async (req: Request, res: Response) => {
    try {
        const mode = req.query.mode as 'demo' | 'real' || 'demo';
        const limit = parseInt(req.query.limit as string) || 10;
        const userId = (req.query.userId as string) || 'user_demo';

        const portfolio = await getFinanceContext(userId);
        const transactions = portfolio?.recentTransactions?.slice(0, limit) || [];

        res.json({
            transactions,
            mode,
        });
    } catch (error: any) {
        console.error('[CFO Route] Transactions error:', error);
        res.status(500).json({ error: error.message || 'Failed to get transactions' });
    }
});

/**
 * GET /api/cfo/insights
 * Get proactive financial insights
 */
router.get('/insights', async (req: Request, res: Response) => {
    try {
        const mode = req.query.mode as 'demo' | 'real' || 'demo';
        const userId = (req.query.userId as string) || 'user_demo';

        const portfolio = await getFinanceContext(userId);

        if (!portfolio) {
            return res.status(404).json({ error: 'Finance profile not found' });
        }

        const insights = await generateInsights(portfolio);

        res.json({
            insights,
            mode,
            generatedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        console.error('[CFO Route] Insights error:', error);
        res.status(500).json({ error: error.message || 'Failed to generate insights' });
    }
});

/**
 * GET /api/cfo/goals
 * Get financial goals
 */
router.get('/goals', async (req: Request, res: Response) => {
    try {
        const mode = req.query.mode as 'demo' | 'real' || 'demo';
        const userId = (req.query.userId as string) || 'user_demo';

        const portfolio = await getFinanceContext(userId);

        res.json({
            goals: portfolio?.goals || [],
            mode,
        });
    } catch (error: any) {
        console.error('[CFO Route] Goals error:', error);
        res.status(500).json({ error: error.message || 'Failed to get goals' });
    }
});


/**
 * POST /api/cfo/a2a/interact
 * Handle A2A queries (e.g., from Lifestyle Agent)
 */
router.post('/a2a/interact', async (req: Request, res: Response) => {
    try {
        const { role, query, paymentIntentId, userId = 'default_user' } = req.body;
        console.log(`[CFO] Received A2A Query from ${role}: ${query}`);

        // Handle budget check queries
        if (query.includes('budget') || query.includes('afford')) {
            // Extract amount from query
            const amountMatch = query.match(/(\d+)/);
            const amount = amountMatch ? parseInt(amountMatch[1]) : 0;

            // Use MCP-integrated budget check
            const result = await handleBudgetCheck(amount, userId);

            // Log A2A budget check
            logAuditEvent({
                userId,
                agentId: 'hushh_cfo_v1',
                type: 'agent_interaction',
                data: {
                    action: 'a2a_budget_check',
                    role,
                    amount,
                    approved: result.approved
                }
            });

            return res.json({
                agentId: 'cfo_agent',
                response: result.reason,
                approved: result.approved,
                paymentIntentId,
                timestamp: Date.now()
            });
        }

        // Default response
        res.json({
            agentId: 'cfo_agent',
            response: 'CFO Agent received your query. Please specify a budget check request.',
            timestamp: Date.now()
        });
    } catch (error: any) {
        console.error('[CFO] A2A error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/cfo/a2a/agent-card
 */
router.get('/a2a/agent-card', (req: Request, res: Response) => {
    res.json({
        agentId: 'hushh_cfo_v1',
        name: 'Hushh CFO Agent',
        description: 'Financial advisor and budget gatekeeper',
        version: '1.0.0',
        capabilities: [
            {
                name: 'financial_advisory',
                description: 'Provides financial advice and analysis',
                inputSchema: { query: 'string' },
                outputSchema: { response: 'string' }
            },
            {
                name: 'budget_approval',
                description: 'Authorizes spending based on current budget',
                inputSchema: { amount: 'number', userId: 'string' },
                outputSchema: { approved: 'boolean', reason: 'string' }
            }
        ],
        endpoints: {
            message: 'http://127.0.0.1:3001/api/cfo/chat',
            agentCard: 'http://127.0.0.1:3001/api/cfo/a2a/agent-card',
            interactionEndpoint: 'http://127.0.0.1:3001/api/cfo/a2a/interact'
        }
    });
});

// Auto-register CFO agent
agentRegistry.registerAgent('http://127.0.0.1:3001/api/cfo/a2a/agent-card').catch(console.error);

export default router;
