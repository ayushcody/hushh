import { Router, Request, Response } from 'express';
import { listMarketplaceItems, searchMarketplaceItems, logMarketplaceRef } from '../services/marketplace.service';

const router = Router();

router.get('/items', async (_req: Request, res: Response) => {
    try {
        const items = await listMarketplaceItems();
        res.json({ items, count: items.length });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/search', async (req: Request, res: Response) => {
    const q = (req.query.q as string) || '';
    if (!q) {
        return res.status(400).json({ error: 'Query is required' });
    }
    try {
        const items = await searchMarketplaceItems(q);
        res.json({ items, count: items.length });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/refs', async (req: Request, res: Response) => {
    const { threadId, agentId, itemId } = req.body as { threadId: string; agentId: 'HPA' | 'Kai' | 'Nav'; itemId: string };
    if (!threadId || !agentId || !itemId) {
        return res.status(400).json({ error: 'threadId, agentId, and itemId are required' });
    }
    try {
        const ref = await logMarketplaceRef({ threadId, agentId, itemId });
        res.json({ success: true, ref });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
