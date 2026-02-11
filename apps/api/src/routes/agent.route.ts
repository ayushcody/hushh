import express from 'express';
import { runAgentFlow } from '../agent/AgentRunner';
import { historyService } from '../services/history.service';
import { listThreads, createThread, getMessages, addMessage } from '../services/thread.service';

const router = express.Router();

router.get('/history', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'] as string;
        if (!userId) {
            return res.status(401).json({ error: 'Missing x-user-id header' });
        }

        const history = await historyService.getHistory(userId);
        res.json({ history });
    } catch (error: any) {
        console.error('[API] Error fetching history:', error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/conversations', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'] as string;
        if (!userId) {
            return res.status(401).json({ error: 'Missing x-user-id header' });
        }

        const section = req.query.section as 'finance' | 'creator' | 'general' | undefined;
        const agentId = req.query.agentId as 'HPA' | 'Kai' | 'Nav' | undefined;
        const threads = await listThreads(userId, section, agentId);
        res.json(threads);
    } catch (error: any) {
        console.error('[API] Error fetching conversations:', error);
        res.status(500).json({ error: error.message });
    }
});

router.get('/messages/:threadId', async (req, res) => {
    try {
        const { threadId } = req.params;
        const limit = Number(req.query.limit || 100);
        const beforeRaw = req.query.before as string | undefined;
        const beforeCandidate = beforeRaw ? new Date(beforeRaw) : undefined;
        const before = beforeCandidate && !Number.isNaN(beforeCandidate.getTime()) ? beforeCandidate : undefined;

        const messages = await getMessages(threadId, Number.isFinite(limit) ? limit : 100, before);
        const nextCursor = messages.length > 0 ? messages[0].createdAt.toISOString() : null;
        res.json({ messages, nextCursor });
    } catch (error: any) {
        console.error('[API] Error fetching messages:', error);
        res.status(500).json({ error: error.message });
    }
});

router.post('/threads', async (req, res) => {
    try {
        const { userId, section, ownerAgent, title } = req.body as {
            userId: string;
            section: 'finance' | 'creator' | 'general';
            ownerAgent: 'HPA' | 'Kai' | 'Nav';
            title?: string;
        };

        if (!userId || !section || !ownerAgent) {
            return res.status(400).json({ error: 'userId, section, ownerAgent required' });
        }

        const thread = await createThread({ userId, section, ownerAgent, title });
        res.json(thread);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/threads/:threadId/messages', async (req, res) => {
    try {
        const { threadId } = req.params;
        const { agentId, role, content, attachments, incognito } = req.body as {
            agentId: 'HPA' | 'Kai' | 'Nav';
            role: 'user' | 'assistant' | 'system';
            content: string;
            attachments?: any;
            incognito?: boolean;
        };
        if (!agentId || !role || !content) {
            return res.status(400).json({ error: 'agentId, role, content required' });
        }
        const message = await addMessage({
            threadId,
            agentId,
            role,
            content,
            attachments,
            incognito
        });
        res.json({ message });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/run', async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        const userId = req.headers['x-user-id'] as string;

        if (!userId) {
            return res.status(401).json({ error: 'Missing x-user-id header' });
        }

        const result = await runAgentFlow(message, userId);

        // Extract meta from marketplace result if available
        const meta = (result as any).meta || null;

        res.json({
            state: 'RESPOND',
            intent: result.intent,

            // 🔥 NEW: agent-to-agent trace
            delegation: {
                invokedAgent: "merchant.amazon.mock",
                protocol: "A2A",
                capability: "create_cart",
            },

            toolLog: [
                "MCP:marketplace_search",
                "A2A:create_cart"
            ],

            meta,

            cart: result.cart,
            cartMandate: result.cartMandate,
            paymentMandate: result.paymentMandate,
            budgetCheck: result.budgetCheck,
            message: result.message,
        });
    } catch (error: any) {
        console.error('[API] Error:', error);
        res.status(500).json({ error: error.message });
    }
});

export default router;
