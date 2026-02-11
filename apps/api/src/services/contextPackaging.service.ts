import { getLatestSummary } from './summary.service';
import { getPinnedFacts } from './pinnedFacts.service';
import { prisma } from './db.service';
import { vectorService } from './vector.service';
import { buildPromptEnvelope } from '../llm/envelope';
import { createHash } from 'crypto';
import { cacheGetOrSet } from './cache.service';
import { getMarketplaceContextItems } from './marketplace.service';

type AgentId = 'HPA' | 'Kai' | 'Nav';
type Scope = 'finance_only' | 'creator_only' | 'shared';

export async function buildContextPackage(params: {
    threadId: string;
    agentId: AgentId;
    systemPrompt: string;
    userMessage: string;
    outputSchema: string;
    includeMarketplace?: boolean;
}) {
    const pinnedFacts = await getPinnedFacts(
        params.threadId,
        params.agentId,
        getScopeForAgent(params.agentId)
    );

    const summary = await getLatestSummary(params.threadId, params.agentId);
    const recentTurns = await prisma.threadMessage.findMany({
        where: { threadId: params.threadId },
        orderBy: { createdAt: 'desc' },
        take: 12,
        select: {
            role: true,
            content: true,
            createdAt: true
        }
    });
    const recentTurnsAsc = [...recentTurns].reverse();

    const retrievalKey = createHash('sha256')
        .update(`${params.threadId}:${params.agentId}:${params.userMessage}`)
        .digest('hex')
        .slice(0, 16);
    const retrieved = await cacheGetOrSet(
        `retrieval:${retrievalKey}`,
        30_000,
        () => vectorService.searchSimilar(
            params.userMessage,
            3,
            { threadId: params.threadId, agentId: params.agentId }
        )
    );

    const marketplaceItems = params.includeMarketplace
        ? await getMarketplaceContextItems(3)
        : [];

    const prompt = buildPromptEnvelope({
        systemPrompt: params.systemPrompt,
        pinnedFacts,
        rollingSummary: summary?.summary || '',
        recentTurns: recentTurnsAsc.map(m => ({ role: m.role, content: m.content })),
        retrievedSnippets: retrieved,
        marketplaceItems: marketplaceItems.map(item => ({
            id: item.id,
            label: item.label,
            itemType: item.itemType
        })),
        userMessage: params.userMessage,
        outputSchema: params.outputSchema
    });

    return {
        prompt,
        marketplaceItems
    };
}

function getScopeForAgent(agentId: AgentId): Scope {
    if (agentId === 'Kai') return 'finance_only';
    if (agentId === 'Nav') return 'creator_only';
    return 'shared';
}
