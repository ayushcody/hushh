import { prisma } from './db.service';
import { gemini } from '../llm/gemini';
import { cacheGet, cacheSet, cacheDelete } from './cache.service';

type AgentId = 'HPA' | 'Kai' | 'Nav';
const PINNED_FACTS_CACHE_TTL_MS = 60_000;

function pinnedFactsCacheKey(threadId: string, agentId: AgentId, scope: 'finance_only' | 'creator_only' | 'shared') {
    return `pinned:${threadId}:${agentId}:${scope}`;
}

export async function getPinnedFacts(threadId: string, agentId: AgentId, scope: 'finance_only' | 'creator_only' | 'shared') {
    const key = pinnedFactsCacheKey(threadId, agentId, scope);
    const cached = cacheGet<any>(key);
    if (cached) return cached;

    const facts = await prisma.pinnedFact.findMany({
        where: { threadId, agentId, scope }
    });
    cacheSet(key, facts, PINNED_FACTS_CACHE_TTL_MS);
    return facts;
}

export async function extractAndUpsertPinnedFacts(params: {
    threadId: string;
    agentId: AgentId;
    scope: 'finance_only' | 'creator_only' | 'shared';
    message: string;
    incognito?: boolean;
}) {
    if (params.incognito) return [];

    const prompt = `Extract stable facts from the message. Return JSON only.
Schema: {"facts":[{"key":"string","value":any,"source":"user","confidence":0-1,"expiresAt":null}]}
Rules: Only include stable profile or preference facts. Skip transient or sensitive details.

Message:
${params.message}
`;

    const response = await gemini.invoke(prompt);
    const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);

    let parsed: { facts: Array<{ key: string; value: any; source?: string; expiresAt?: string | null }> } = { facts: [] };
    try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            parsed = JSON.parse(jsonMatch[0]);
        }
    } catch {
        parsed = { facts: [] };
    }

    const results = [];
    for (const fact of parsed.facts || []) {
        if (!fact.key) continue;
        const record = await prisma.pinnedFact.upsert({
            where: {
                threadId_agentId_scope_key: {
                    threadId: params.threadId,
                    agentId: params.agentId,
                    scope: params.scope,
                    key: fact.key
                }
            },
            create: {
                threadId: params.threadId,
                agentId: params.agentId,
                scope: params.scope,
                key: fact.key,
                value: fact.value,
                source: fact.source || 'user',
                lastVerified: new Date(),
                expiresAt: fact.expiresAt ? new Date(fact.expiresAt) : undefined
            },
            update: {
                value: fact.value,
                source: fact.source || 'user',
                lastVerified: new Date(),
                expiresAt: fact.expiresAt ? new Date(fact.expiresAt) : undefined
            }
        });
        results.push(record);
    }

    cacheDelete(pinnedFactsCacheKey(params.threadId, params.agentId, params.scope));
    return results;
}
