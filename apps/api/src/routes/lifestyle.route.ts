import { Router, Request, Response } from 'express';
import { chatWithLifestyle } from '../agent/lifestyle.agent.hitl';
import { toggleDataSource, updateBrandRequestStatus } from '../services/creatorContext.service';
import { agentRegistry } from '../services/registry.service';

const router = Router();

/**
 * GET /api/lifestyle/a2a/agent-card
 * Return agent card for Lifestyle agent
 */
router.get('/a2a/agent-card', (req, res) => {
    res.json({
        agentId: 'nav_agent',
        name: 'Nav - Creator Monetization Agent',
        capabilities: [
            { name: 'deal_pricing', description: 'Price brand deals and sponsorships based on engagement metrics' },
            { name: 'pipeline_management', description: 'Track deals, renewals, follow-ups, and invoices' },
            { name: 'revenue_analytics', description: 'Cash flow analysis, payouts, subscription tracking' },
            { name: 'data_sovereignty', description: 'Consent-based data sharing for creators' },
            { name: 'outreach_drafting', description: 'Draft brand pitches and follow-up messages' }
        ],
        description: 'Personal CFO + monetization agent for creators and founders. Data sovereignty first.',
        endpoints: {
            agentCard: 'http://127.0.0.1:3001/api/lifestyle/a2a/agent-card',
            interactionEndpoint: 'http://127.0.0.1:3001/api/lifestyle/a2a/interact'
        }
    });
});

/**
 * POST /api/lifestyle/chat
 * Chat with Lifestyle agent (with HITL payment preview)
 * Pass context='creator' to enable creator dashboard context awareness
 */
router.post('/chat', async (req: Request, res: Response) => {
    try {
        const { messages, userId = 'default_user', context } = req.body as {
            messages: Array<{ role: string; content: string }>;
            userId?: string;
            context?: 'creator' | 'lifestyle';
        };

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'Messages array required' });
        }

        console.log('[Lifestyle Route] 🚀 Handling chat request', { userId, context, msg: messages[messages.length - 1]?.content });
        const response = await chatWithLifestyle(messages, userId, context);

        res.json(response);
    } catch (error: any) {
        console.error('[Lifestyle Route] Chat error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/lifestyle/confirm/:previewId
 * Confirm payment from preview (HITL)
 */
router.post('/confirm/:previewId', async (req: Request, res: Response) => {
    try {
        const { previewId } = req.params;
        const { userId, confirmationMethod = 'web' } = req.body;

        if (!userId) {
            return res.status(400).json({ error: 'userId required' });
        }

        const { confirmPaymentFromPreview } = await import('../agent/lifestyle.agent.hitl');
        const result = await confirmPaymentFromPreview(previewId as string, userId as string, confirmationMethod as any);

        res.json(result);
    } catch (error: any) {
        console.error('[Lifestyle Route] Confirm error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/lifestyle/a2a/interact
 * Endpoint for other Agents to call (e.g. if CFO wants to suggest a cheaper gym)
 */
router.post('/a2a/interact', async (req: Request, res: Response) => {
    try {
        const { query } = req.body;
        // Simple response logic for now
        const response = `[Concierge] Received query: "${query}". usage: This agent handles bookings.`;
        res.json({ response });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/lifestyle/data-source/toggle
 * Toggle a Creator Dashboard data source
 */
router.post('/data-source/toggle', async (req: Request, res: Response) => {
    try {
        const { id, userId = 'user_demo' } = req.body;
        if (!id) return res.status(400).json({ error: 'Data source ID required' });

        const updatedSource = await toggleDataSource(userId, id);
        if (!updatedSource) return res.status(404).json({ error: 'Data source not found' });

        res.json({ success: true, source: updatedSource });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/lifestyle/brand-request/update
 * Update status of a brand request (accept, decline, counter)
 */
router.post('/brand-request/update', async (req: Request, res: Response) => {
    try {
        const { id, status, counterAmount, userId = 'user_demo' } = req.body;
        if (!id || !status) return res.status(400).json({ error: 'ID and status required' });

        const updatedRequest = await updateBrandRequestStatus(userId, id, status, counterAmount);
        if (!updatedRequest) return res.status(404).json({ error: 'Request not found' });

        res.json({ success: true, request: updatedRequest });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Auto-register self on startup (or when route is loaded)
agentRegistry.registerAgent('http://127.0.0.1:3001/api/lifestyle/a2a/agent-card').catch(console.error);

export default router;
