/**
 * A2A Routes - Agent-to-Agent Communication
 * Exposes Kai and Nav as A2A-compliant agents
 */

import { Router, Request, Response } from 'express';
import { AGENT_IDS, AGENT_MANIFESTS } from '../agent/manifests';
import { chatWithCFO, analyzePortfolio } from '../agent/cfo.agent.mcp';
import { chatWithLifestyle } from '../agent/lifestyle.agent.hitl';
import { AgentCard } from '../../../../packages/a2a/types';

const router = Router();

// Agent Cards for A2A discovery
const KAI_AGENT_CARD: AgentCard = {
    agentId: AGENT_IDS.KAI,
    name: 'Kai - Optimization Agent',
    description: 'Finance, optimization, transactions. Hustler energy. Buy/sell/negotiate.',
    version: '1.0.0',
    capabilities: [
        { name: 'budget_check', description: 'Check if user can afford a purchase' },
        { name: 'portfolio_analysis', description: 'Analyze investment portfolio' },
        { name: 'negotiate', description: 'Find best deals and negotiate' },
        { name: 'optimize', description: 'Optimize spending and investments' }
    ],
    endpoints: {
        agentCardEndpoint: 'http://localhost:3001/api/a2a/kai/agent-card',
        interactionEndpoint: 'http://localhost:3001/api/a2a/kai/interact'
    },
    metadata: {
        emoji: '💪',
        color: '#6366f1',
        personality: 'hustler'
    }
};

const NAV_AGENT_CARD: AgentCard = {
    agentId: AGENT_IDS.NAV,
    name: 'Nav - Creator Monetization Agent',
    description: 'Creator monetization, brand deals, data sovereignty, pipeline tracking.',
    version: '1.0.0',
    capabilities: [
        { name: 'brand_deal_pricing', description: 'Price brand deals and sponsorships' },
        { name: 'booking', description: 'Book flights, hotels, restaurants, cabs, movies, spas' },
        { name: 'pipeline_tracking', description: 'Track creator deal pipeline' },
        { name: 'data_sovereignty', description: 'Manage data privacy and consent' }
    ],
    endpoints: {
        agentCardEndpoint: 'http://localhost:3001/api/a2a/nav/agent-card',
        interactionEndpoint: 'http://localhost:3001/api/a2a/nav/interact'
    },
    metadata: {
        emoji: '🎯',
        color: '#8b5cf6',
        personality: 'creator'
    }
};

// ============ KAI A2A ENDPOINTS ============

/**
 * GET /api/a2a/kai/agent-card
 * Returns Kai's A2A agent card
 */
router.get('/kai/agent-card', (req: Request, res: Response) => {
    res.json(KAI_AGENT_CARD);
});

/**
 * POST /api/a2a/kai/interact
 * A2A interaction endpoint for Kai
 */
router.post('/kai/interact', async (req: Request, res: Response) => {
    const { type, message, userId = 'a2a_user', context } = req.body;

    console.log(`[A2A] Kai received: ${type} from ${context?.callingAgent || 'unknown'}`);

    try {
        let response: any;

        switch (type) {
            case 'chat':
                const chatResult = await chatWithCFO([{ role: 'user', content: message }], userId);
                response = {
                    type: 'chat_response',
                    agent: 'kai',
                    message: chatResult.response || chatResult.message,
                    data: chatResult
                };
                break;

            case 'budget_check':
                const analysis = await analyzePortfolio(userId);
                response = {
                    type: 'budget_check_response',
                    agent: 'kai',
                    canAfford: true, // Simplified
                    message: `Budget analysis complete. ${analysis.summary || 'Looking good!'}`
                };
                break;

            case 'optimize':
                response = {
                    type: 'optimize_response',
                    agent: 'kai',
                    message: 'Here are my optimization recommendations...',
                    recommendations: []
                };
                break;

            default:
                response = {
                    type: 'error',
                    agent: 'kai',
                    message: `Unknown interaction type: ${type}`
                };
        }

        res.json(response);
    } catch (error: any) {
        console.error('[A2A] Kai error:', error);
        res.status(500).json({
            type: 'error',
            agent: 'kai',
            message: error.message
        });
    }
});

// ============ NAV A2A ENDPOINTS ============

/**
 * GET /api/a2a/nav/agent-card
 * Returns Nav's A2A agent card
 */
router.get('/nav/agent-card', (req: Request, res: Response) => {
    res.json(NAV_AGENT_CARD);
});

/**
 * POST /api/a2a/nav/interact
 * A2A interaction endpoint for Nav
 */
router.post('/nav/interact', async (req: Request, res: Response) => {
    const { type, message, userId = 'a2a_user', context } = req.body;

    console.log(`[A2A] Nav received: ${type} from ${context?.callingAgent || 'unknown'}`);

    try {
        let response: any;

        switch (type) {
            case 'chat':
                const chatResult = await chatWithLifestyle([{ role: 'user', content: message }], userId);
                response = {
                    type: 'chat_response',
                    agent: 'nav',
                    message: chatResult.message,
                    data: chatResult
                };
                break;

            case 'booking':
                // Return booking form
                const bookingResult = await chatWithLifestyle([{ role: 'user', content: message }], userId);
                response = {
                    type: 'booking_response',
                    agent: 'nav',
                    ...bookingResult
                };
                break;

            case 'brand_deal':
                response = {
                    type: 'brand_deal_response',
                    agent: 'nav',
                    message: 'Let me calculate the optimal price for this brand deal...',
                    suggestedPrice: null
                };
                break;

            default:
                response = {
                    type: 'error',
                    agent: 'nav',
                    message: `Unknown interaction type: ${type}`
                };
        }

        res.json(response);
    } catch (error: any) {
        console.error('[A2A] Nav error:', error);
        res.status(500).json({
            type: 'error',
            agent: 'nav',
            message: error.message
        });
    }
});

// ============ DISCOVERY ============

/**
 * GET /api/a2a/agents
 * List all available A2A agents
 */
router.get('/agents', (req: Request, res: Response) => {
    res.json({
        agents: [KAI_AGENT_CARD, NAV_AGENT_CARD],
        count: 2
    });
});

export default router;
