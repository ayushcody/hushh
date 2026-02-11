import { Router, Request, Response } from 'express';
import {
    getUserConsents,
    updateConsent,
    revokeAllConsents,
    getConsentHistory,
    grantConsentToService,
    revokeConsentFromService
} from '../services/consent.service';
import { getConsentBit, setConsentBit } from '../services/consentBits.service';
import { ConsentCategoryId, ConsentState, CONSENT_CATEGORIES } from '../../../../packages/contracts/consent.schema';

const router = Router();

/**
 * GET /api/consent - Get all consent states for a user
 */
router.get('/', async (req: Request, res: Response) => {
    const userId = req.query.userId as string || 'user_demo';

    try {
        const consents = await getUserConsents(userId);
        res.json({
            consents,
            categories: CONSENT_CATEGORIES,
        });
    } catch (error: any) {
        console.error('[Consent] Error getting consents:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * PUT /api/consent/:categoryId - Update consent for a category
 */
router.put('/:categoryId', async (req: Request, res: Response) => {
    const userId = req.query.userId as string || 'user_demo';
    const categoryId = req.params.categoryId as ConsentCategoryId;
    const { state, reason, grantedTo, limitedUntil } = req.body as {
        state: ConsentState;
        reason?: string;
        grantedTo?: string[];
        limitedUntil?: string;
    };

    if (!state) {
        return res.status(400).json({ error: 'State is required (granted | revoked | limited)' });
    }

    try {
        const record = await updateConsent(userId, categoryId, state, {
            source: 'user',
            reason,
            grantedTo,
            limitedUntil,
        });

        res.json({
            success: true,
            record,
            message: `Consent for ${categoryId} updated to ${state}`,
        });
    } catch (error: any) {
        console.error('[Consent] Error updating consent:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/consent/:categoryId/grant - Grant consent to a service
 */
router.post('/:categoryId/grant', async (req: Request, res: Response) => {
    const userId = req.query.userId as string || 'user_demo';
    const categoryId = req.params.categoryId as ConsentCategoryId;
    const { serviceName, purpose } = req.body as {
        serviceName: string;
        purpose?: string;
    };

    if (!serviceName) {
        return res.status(400).json({ error: 'serviceName is required' });
    }

    try {
        const record = await grantConsentToService(userId, categoryId, serviceName, purpose);

        res.json({
            success: true,
            record,
            message: `Consent for ${categoryId} granted to ${serviceName}`,
        });
    } catch (error: any) {
        console.error('[Consent] Error granting consent:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/consent/:categoryId/revoke - Revoke consent from a service
 */
router.post('/:categoryId/revoke', async (req: Request, res: Response) => {
    const userId = req.query.userId as string || 'user_demo';
    const categoryId = req.params.categoryId as ConsentCategoryId;
    const { serviceName } = req.body as { serviceName: string };

    if (!serviceName) {
        return res.status(400).json({ error: 'serviceName is required' });
    }

    try {
        const record = await revokeConsentFromService(userId, categoryId, serviceName);

        res.json({
            success: true,
            record,
            message: `Consent for ${categoryId} revoked from ${serviceName}`,
        });
    } catch (error: any) {
        console.error('[Consent] Error revoking consent:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * DELETE /api/consent - Revoke all consents (emergency button)
 */
router.delete('/', async (req: Request, res: Response) => {
    const userId = req.query.userId as string || 'user_demo';
    const { reason } = req.body as { reason?: string };

    try {
        const consents = await revokeAllConsents(userId, reason);

        res.json({
            success: true,
            consents,
            message: 'All consents have been revoked',
        });
    } catch (error: any) {
        console.error('[Consent] Error revoking all:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/consent/history - Get consent change history
 */
router.get('/history', async (req: Request, res: Response) => {
    const userId = req.query.userId as string || 'user_demo';

    try {
        const history = await getConsentHistory(userId);

        res.json({
            history,
            count: history.length,
        });
    } catch (error: any) {
        console.error('[Consent] Error getting history:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/consent/bits - Get consent bit for a scope/field
 */
router.get('/bits', async (req: Request, res: Response) => {
    const userId = req.query.userId as string || 'user_demo';
    const scope = req.query.scope as string;
    const field = req.query.field as string;

    if (!scope || !field) {
        return res.status(400).json({ error: 'scope and field are required' });
    }

    try {
        const bit = await getConsentBit(userId, scope, field);
        res.json({ bit });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/consent/bits - Set consent bit
 */
router.post('/bits', async (req: Request, res: Response) => {
    const userId = req.query.userId as string || 'user_demo';
    const { scope, field, state } = req.body as { scope: string; field: string; state: 'granted' | 'revoked' | 'limited' };

    if (!scope || !field || !state) {
        return res.status(400).json({ error: 'scope, field, and state are required' });
    }

    try {
        const bit = await setConsentBit(userId, scope, field, state);
        res.json({ success: true, bit });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
