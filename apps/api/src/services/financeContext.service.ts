import { prisma } from './db.service';

export type FinanceInput = {
    key: string;
    value: number;
    currency: string;
    source: string;
    timestamp: string;
};

export type FinanceContext = {
    id: string;
    threadId: string;
    version: number;
    currency: string;
    inputs: FinanceInput[];
    assumptions: string[];
    stalenessRules: { days: number };
    createdAt: string;
};

const DEFAULT_STALENESS_DAYS = 30;

export async function getLatestFinanceContext(threadId: string) {
    return prisma.financeVerifiedContext.findFirst({
        where: { threadId },
        orderBy: { version: 'desc' }
    });
}

export async function isStale(context: { createdAt: Date }, stalenessDays: number = DEFAULT_STALENESS_DAYS) {
    const ageMs = Date.now() - context.createdAt.getTime();
    return ageMs > stalenessDays * 24 * 60 * 60 * 1000;
}

export async function createFinanceContext(params: {
    threadId: string;
    currency: string;
    inputs: FinanceInput[];
    assumptions: string[];
    stalenessDays?: number;
}) {
    const previous = await getLatestFinanceContext(params.threadId);
    const version = (previous?.version || 0) + 1;

    return prisma.financeVerifiedContext.create({
        data: {
            threadId: params.threadId,
            version,
            currency: params.currency,
            inputs: params.inputs,
            assumptions: params.assumptions,
            stalenessRules: { days: params.stalenessDays || DEFAULT_STALENESS_DAYS }
        }
    });
}

export async function ensureVerifiedFinanceContext(threadId: string) {
    const latest = await getLatestFinanceContext(threadId);
    if (!latest) return { ok: false, reason: 'missing' as const };
    const stale = await isStale(latest, (latest.stalenessRules as any)?.days || DEFAULT_STALENESS_DAYS);
    if (stale) return { ok: false, reason: 'stale' as const, context: latest };
    return { ok: true, context: latest };
}

export async function getFinancePortfolio(userId: string) {
    const thread = await prisma.thread.findFirst({
        where: { userId, section: 'finance' }
    });

    if (!thread) return null;

    const context = await prisma.financeVerifiedContext.findFirst({
        where: { threadId: thread.id },
        orderBy: { createdAt: 'desc' }
    });

    if (!context) return null;

    try {
        return JSON.parse(context.inputs as unknown as string);
    } catch (e) {
        console.error('Failed to parse finance context inputs:', e);
        return null;
    }
}
