import { prisma } from './db.service';
import { gemini } from '../llm/gemini';
import { cacheGet, cacheSet, cacheDelete } from './cache.service';

const SUMMARY_CACHE_TTL_MS = 60_000;

function summaryCacheKey(threadId: string, agentId: 'HPA' | 'Kai' | 'Nav') {
    return `summary:${threadId}:${agentId}`;
}

export async function getLatestSummary(threadId: string, agentId: 'HPA' | 'Kai' | 'Nav') {
    const key = summaryCacheKey(threadId, agentId);
    const cached = cacheGet<any>(key);
    if (cached !== null) return cached;

    const summary = await prisma.rollingSummary.findFirst({
        where: { threadId, agentId },
        orderBy: { version: 'desc' }
    });
    cacheSet(key, summary, SUMMARY_CACHE_TTL_MS);
    return summary;
}

export async function updateRollingSummary(threadId: string, agentId: 'HPA' | 'Kai' | 'Nav', recentMessages: Array<{ role: string; content: string }>) {
    const previous = await getLatestSummary(threadId, agentId);
    const version = (previous?.version || 0) + 1;

    const history = recentMessages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    const prompt = `Summarize the following conversation in 6-8 bullet points.
Keep it factual and avoid sensitive details.
If a fact is uncertain, mark it as "unverified".

Previous Summary:
${previous?.summary || 'None'}

Recent Messages:
${history}
`;

    const response = await gemini.invoke(prompt);
    const summary = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);

    const created = await prisma.rollingSummary.create({
        data: {
            threadId,
            agentId,
            version,
            summary
        }
    });
    cacheDelete(summaryCacheKey(threadId, agentId));
    return created;
}
