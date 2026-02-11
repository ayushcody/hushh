import { prisma } from './db.service';
import { cacheGetOrSet } from './cache.service';

const MARKETPLACE_CONTEXT_TTL_MS = 120_000;

function marketplaceContextKey(limit: number) {
    return `marketplace:context:${limit}`;
}

export async function listMarketplaceItems() {
    return prisma.marketplaceItem.findMany({
        orderBy: { updatedAt: 'desc' }
    });
}

export async function searchMarketplaceItems(query: string, limit: number = 5) {
    return prisma.marketplaceItem.findMany({
        where: {
            OR: [
                { label: { contains: query } },
                { description: { contains: query } }
            ]
        },
        take: limit,
        orderBy: { updatedAt: 'desc' }
    });
}

export async function getMarketplaceContextItems(limit: number = 3) {
    return cacheGetOrSet(marketplaceContextKey(limit), MARKETPLACE_CONTEXT_TTL_MS, async () => {
        return prisma.marketplaceItem.findMany({
            take: limit,
            orderBy: { updatedAt: 'desc' }
        });
    });
}

export async function logMarketplaceRef(params: {
    threadId: string;
    agentId: 'HPA' | 'Kai' | 'Nav';
    itemId: string;
}) {
    return prisma.marketplaceRef.create({
        data: {
            threadId: params.threadId,
            agentId: params.agentId,
            itemId: params.itemId
        }
    });
}
