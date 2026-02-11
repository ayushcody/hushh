import dotenv from 'dotenv';
import path from 'path';

// Load .env.local files first (they contain API keys)
// dotenv does NOT override existing values, so first loaded wins
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), 'apps/api/.env.local') });
// Also load root .env for DATABASE_URL, PORT, etc.
dotenv.config();

// Ensure GOOGLE_API_KEY is set (LangChain requires it)
if (!process.env.GOOGLE_API_KEY && process.env.GEMINI_API_KEY) {
    process.env.GOOGLE_API_KEY = process.env.GEMINI_API_KEY;
}
if (!process.env.GEMINI_API_KEY && process.env.GOOGLE_API_KEY) {
    process.env.GEMINI_API_KEY = process.env.GOOGLE_API_KEY;
}

import express from 'express';
import cors from 'cors';
import agentRouter from './routes/agent.route';
import { agentRegistry } from './services/registry.service';
const app = express();
const PORT = process.env.PORT || 3001;

const DEFAULT_AGENT_CARD_URLS = [
    "http://127.0.0.1:4001/a2a/agent-card"
];

function parseAgentCardUrls(): string[] {
    const envList = process.env.A2A_AGENT_CARD_URLS?.split(',').map(url => url.trim()).filter(Boolean) ?? [];
    return envList;
}

async function registerAgents(urls: string[]) {
    for (const url of urls) {
        try {
            await agentRegistry.registerAgent(url);
        } catch (error: any) {
            console.error('[Server] Failed to register agent card:', url, error.message || error);
        }
    }
}

// Middleware
app.use(cors());
app.use(express.json());
// Bootstrap: Register known agents
async function bootstrap() {
    const agentUrls = Array.from(new Set([
        ...DEFAULT_AGENT_CARD_URLS,
        ...parseAgentCardUrls()
    ]));

    await registerAgents(agentUrls);
    console.log('[Server] A2A agent registration finished');
}

import auditRouter from './routes/audit.route';
import authRouter from './routes/auth.route';
import orderRouter from './routes/order.route';
import userRouter from './routes/user.route';
import cfoRouter from './routes/cfo.route';
import consentRouter from './routes/consent.route';
import voiceRouter from './routes/voice.route';
import lifestyleRouter from './routes/lifestyle.route';
import ap2Router from './routes/ap2.route';
import hpaRouter from './routes/hpa.route';
import calendarRouter from './routes/calendar.route';
import a2aRouter from './routes/a2a.route';
import marketplaceRouter from './routes/marketplace.route';
import { mcpServer } from './mcp/mcpServer';
import { extractUserId } from './mcp/ConsentMiddleware';

// Routes
app.use('/api/agent', agentRouter);
app.use('/api/audit', auditRouter);
app.use('/api/auth', authRouter);
app.use('/api/orders', orderRouter);
app.use('/api/user', userRouter);
app.use('/api/cfo', cfoRouter);
app.use('/api/consent', consentRouter);
app.use('/api/voice', voiceRouter);
app.use('/api/lifestyle', lifestyleRouter);
app.use('/api/ap2', ap2Router);
app.use('/api/hpa', hpaRouter);
app.use('/api/calendar', calendarRouter);
app.use('/api/a2a', a2aRouter);
app.use('/api/marketplace', marketplaceRouter);

// MCP JSON-RPC endpoint with consent enforcement
app.post('/mcp', async (req, res) => {
    try {
        console.log(`[MCP] Incoming RPC: ${req.body.method} (ID: ${req.body.id})`);
        // Extract userId from request (from params, auth token, or session)
        const userId = extractUserId(req.body);

        // Handle request with consent enforcement
        const response = await mcpServer.handleRequest(req.body, userId);
        res.json(response);
    } catch (error: any) {
        console.error('[MCP Endpoint Error]', error);
        res.status(500).json({
            jsonrpc: '2.0',
            id: req.body.id || null,
            error: {
                code: -32603,
                message: `Internal error: ${error.message}`
            }
        });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[Server] Error:', err);
    res.status(500).json({ error: err.message });
});

app.listen(PORT, async () => {
    console.log(`[Server] Running on http://localhost:${PORT}`);
    await bootstrap();
});
