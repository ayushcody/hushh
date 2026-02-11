import express from 'express';
import { getAuditEvents } from '../audit/AuditLogger';

const router = express.Router();

// Root endpoint - returns all events for user (or demo user)
router.get('/', async (req, res) => {
    try {
        const userId = req.query.userId as string || 'user_demo';
        const events = await getAuditEvents(userId);
        res.json(events);
    } catch (error) {
        console.error('[Audit Route] Error fetching events:', error);
        res.status(500).json({ error: 'Failed to fetch audit events' });
    }
});

router.get('/timeline', async (req, res) => {
    try {
        const userId = req.query.userId as string;

        // In PoC we might want all events if no userId provided, or default to demo user
        // But strict implementation requires userId
        if (!userId) {
            // For demo convenience, getting all if we can't filter by user yet, 
            // or just return events for 'user_demo' by default for easy testing
            const events = await getAuditEvents('user_demo');
            return res.json(events);
        }

        const events = await getAuditEvents(userId);
        res.json(events);
    } catch (error) {
        console.error('[Audit Route] Error fetching timeline:', error);
        res.status(500).json({ error: 'Failed to fetch timeline' });
    }
});

export default router;
