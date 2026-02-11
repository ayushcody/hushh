import { AgentCard } from "../types";

type RegisterOptions = {
    retries?: number;
    retryDelayMs?: number;
};

const DEFAULT_RETRIES = 2;
const DEFAULT_RETRY_DELAY = 800;
const MAX_BACKGROUND_RETRIES = 5;

export class AgentRegistry {
    private agents: Map<string, AgentCard> = new Map();
    private registeredUrls: Set<string> = new Set();
    private pendingRegistrations: Set<string> = new Set();
    private urlToAgentId: Map<string, string> = new Map();

    async registerAgent(agentCardUrl: string, options: RegisterOptions = {}) {
        const normalizedUrl = agentCardUrl.trim();

        if (this.registeredUrls.has(normalizedUrl)) {
            console.log('[A2A Registry] Agent already registered for URL:', normalizedUrl);
            return this.findByUrl(normalizedUrl);
        }

        if (this.pendingRegistrations.has(normalizedUrl)) {
            console.log('[A2A Registry] Registration already in progress for:', normalizedUrl);
            return;
        }

        this.pendingRegistrations.add(normalizedUrl);

        const retries = options.retries ?? DEFAULT_RETRIES;
        const delay = options.retryDelayMs ?? DEFAULT_RETRY_DELAY;
        let lastError: Error | null = null;

        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                const card = await this.fetchAgentCard(normalizedUrl);
                this.pendingRegistrations.delete(normalizedUrl);
                this.registeredUrls.add(normalizedUrl);
                return card;
            } catch (error: any) {
                lastError = error;
                console.warn(`[A2A Registry] Failed to register (${attempt}/${retries}):`, normalizedUrl, '-', error.message);
                if (attempt < retries) {
                    await this.delay(delay * attempt);
                }
            }
        }

        this.pendingRegistrations.delete(normalizedUrl);
        this.scheduleBackgroundRetry(normalizedUrl);
        throw lastError!;
    }

    private async fetchAgentCard(agentCardUrl: string): Promise<AgentCard> {
        console.log('[A2A Registry] Discovering agent:', agentCardUrl);
        const res = await fetch(agentCardUrl, { method: 'GET' });

        if (!res.ok) {
            throw new Error(`Failed to fetch agent card (${res.status} ${res.statusText})`);
        }

        const card: AgentCard = await res.json();
        this.agents.set(card.agentId, card);
        this.urlToAgentId.set(agentCardUrl, card.agentId);
        console.log('[A2A Registry] Registered agent:', card.agentId);
        return card;
    }

    private scheduleBackgroundRetry(agentCardUrl: string, attempt: number = 1) {
        if (attempt > MAX_BACKGROUND_RETRIES) {
            console.error('[A2A Registry] Max background retries reached for:', agentCardUrl);
            return;
        }

        const backoff = Math.min(30000, 2000 * attempt);
        console.log(`[A2A Registry] Scheduling background retry ${attempt} for ${agentCardUrl} in ${backoff}ms`);

        setTimeout(async () => {
            try {
                await this.registerAgent(agentCardUrl, { retries: 1, retryDelayMs: backoff });
                console.log('[A2A Registry] Background retry succeeded for:', agentCardUrl);
            } catch (error) {
                console.warn('[A2A Registry] Background retry failed:', error instanceof Error ? error.message : error);
                this.scheduleBackgroundRetry(agentCardUrl, attempt + 1);
            }
        }, backoff);
    }

    private findByUrl(url: string): AgentCard | undefined {
        const agentId = this.urlToAgentId.get(url);
        if (agentId) {
            return this.agents.get(agentId);
        }
        return undefined;
    }

    private delay(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    listAgents(): AgentCard[] {
        return Array.from(this.agents.values());
    }

    findByCapability(capabilityName: string): AgentCard[] {
        const matches = this.listAgents().filter(agent =>
            agent.capabilities.some(c => c.name === capabilityName)
        );
        console.log(`[A2A Registry] Found ${matches.length} agents with capability: ${capabilityName}`);
        return matches;
    }
    async callAgent(agentId: string, payload: any): Promise<any> {
        const agent = this.agents.get(agentId);
        if (!agent) {
            throw new Error(`Agent not found: ${agentId}`);
        }

        if (!agent.endpoints.interactionEndpoint) {
            throw new Error(`Agent ${agentId} does not support A2A interaction`);
        }

        console.log(`[A2A Registry] Calling agent ${agentId} at ${agent.endpoints.interactionEndpoint}`);

        let a2aStepId: string | null = null;
        if (payload?.threadId) {
            try {
                const { logA2AStep } = await import('../../../apps/api/src/services/a2aLog.service');
                const step = await logA2AStep({
                    threadId: payload.threadId,
                    fromAgent: payload.fromAgent || 'HPA',
                    toAgent: agentId === 'hushh_cfo_v1' ? 'Kai' : 'Nav',
                    status: 'running',
                    payloadPreview: payload
                });
                a2aStepId = step.id;
            } catch (error) {
                console.warn('[A2A Registry] Failed to log A2A step:', error instanceof Error ? error.message : error);
            }
        }

        try {
            const res = await fetch(agent.endpoints.interactionEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                throw new Error(`Agent call failed: ${res.status} ${res.statusText}`);
            }

            const result = await res.json();
            if (a2aStepId) {
                try {
                    const { updateA2AStep } = await import('../../../apps/api/src/services/a2aLog.service');
                    await updateA2AStep(a2aStepId, 'done');
                } catch (error) {
                    console.warn('[A2A Registry] Failed to update A2A step:', error instanceof Error ? error.message : error);
                }
            }
            return result;
        } catch (error) {
            console.error(`[A2A Registry] Failed to call agent ${agentId}:`, error);
            if (a2aStepId) {
                try {
                    const { updateA2AStep } = await import('../../../apps/api/src/services/a2aLog.service');
                    await updateA2AStep(a2aStepId, 'failed');
                } catch (updateError) {
                    console.warn('[A2A Registry] Failed to update A2A step:', updateError instanceof Error ? updateError.message : updateError);
                }
            }
            throw error;
        }
    }
}
