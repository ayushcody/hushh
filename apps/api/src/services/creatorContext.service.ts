/**
 * Creator Context Service
 * Provides Nav with access to Creator Dashboard data
 * Uses Prisma Database instead of In-Memory Mocks
 */
import { prisma } from './db.service';
import { logAuditEvent } from '../audit/AuditLogger';

// Types mirror Prisma models but we keep interfaces for compatibility if needed
// though we usually return Prisma types directly.
// The frontend likely expects specific shapes.
// Prisma return types:
// CreatorDataSource: { id, userId, key, name, category, enabled, monthlyValue, usagePercent, accessingBrands (string), description, updatedAt }
// BrandRequest: { id, userId, brandName, dataRequested (string), offerAmount, status, expiresInDays, message, ... }

/**
 * Get all creator data sources for a user
 */
export async function getDataSources(userId: string) {
    const sources = await prisma.creatorDataSource.findMany({
        where: { userId }
    });
    // Parse accessingBrands from JSON string if needed?
    // Prisma Client types say `accessingBrands` is `String` (from schema) but we stored JSON.
    // We should parse it to match previous interface returning string[].
    return sources.map(s => ({
        ...s,
        accessingBrands: JSON.parse(s.accessingBrands) as string[],
        // We might want to return 'id' as 'key' if frontend expects 'instagram' as ID?
        // The mock data had id='instagram'. Use 'key' as 'id' to maintain compatibility?
        // Let's check mock data: id: 'instagram'.
        // So we should map 'key' to 'id' for frontend compatibility.
        id: s.key,
        _dbId: s.id // keep real DB id
    }));
}

/**
 * Get active (enabled) data sources
 */
export async function getActiveDataSources(userId: string) {
    const sources = await getDataSources(userId);
    return sources.filter(ds => ds.enabled);
}

/**
 * Get pending brand requests
 */
export async function getPendingBrandRequests(userId: string) {
    const requests = await prisma.brandRequest.findMany({
        where: { userId, status: 'pending' }
    });
    return requests.map(r => ({
        ...r,
        dataRequested: JSON.parse(r.dataRequested) as string[]
    }));
}

/**
 * Get all brand requests
 */
export async function getAllBrandRequests(userId: string) {
    const requests = await prisma.brandRequest.findMany({
        where: { userId }
    });
    return requests.map(r => ({
        ...r,
        dataRequested: JSON.parse(r.dataRequested) as string[]
    }));
}

/**
 * Get earnings history
 */
export async function getEarningsHistory(userId: string) {
    const records = await prisma.earningsRecord.findMany({
        where: { userId },
        orderBy: { date: 'asc' }
    });
    return records.map(r => ({
        month: r.date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), // e.g. "Aug 2025"
        amount: r.amount,
        breakdown: JSON.parse(r.breakdown) as { source: string; amount: number }[]
    }));
}

/**
 * Calculate total earnings
 */
export async function getTotalEarnings(userId: string): Promise<number> {
    const history = await getEarningsHistory(userId);
    return history.reduce((sum, record) => sum + record.amount, 0);
}

/**
 * Get current month earnings
 */
export async function getCurrentMonthEarnings(userId: string): Promise<number> {
    const history = await getEarningsHistory(userId);
    // Assuming history is ordered asc, last one is current
    return history[history.length - 1]?.amount || 0;
}

/**
 * Get monthly revenue from active sources
 */
export async function getMonthlyRevenue(userId: string): Promise<number> {
    const activeSources = await getActiveDataSources(userId);
    return activeSources.reduce((sum, ds) => sum + ds.monthlyValue, 0);
}

/**
 * Get detailed brand request info
 */
export async function getBrandRequestDetails(userId: string, brandName: string) {
    const requests = await getAllBrandRequests(userId);
    return requests.find(r => r.brandName.toLowerCase() === brandName.toLowerCase());
}

/**
 * Calculate fair market rate for a brand deal
 */
export async function calculateFairRate(userId: string, dataSourceKeys: string[]): Promise<{ min: number; max: number; suggested: number }> {
    const allSources = await getDataSources(userId);
    // dataSourceKeys are likely keys like 'instagram'
    const sources = allSources.filter(ds => dataSourceKeys.includes(ds.key));
    const baseValue = sources.reduce((sum, ds) => sum + ds.monthlyValue, 0);

    return {
        min: Math.round(baseValue * 0.9),
        max: Math.round(baseValue * 1.4),
        suggested: Math.round(baseValue * 1.15)
    };
}

/**
 * Toggle data source enabled state
 */
export async function toggleDataSource(userId: string, key: string) {
    // We treat 'key' as the ID for consistency with legacy Mock
    const source = await prisma.creatorDataSource.findUnique({
        where: { userId_key: { userId, key } }
    });

    if (source) {
        const updated = await prisma.creatorDataSource.update({
            where: { id: source.id },
            data: { enabled: !source.enabled }
        });

        // Log to audit trail
        logAuditEvent({
            userId,
            agentId: 'nav_agent',
            type: 'PERMISSION_UPDATED',
            data: {
                source: 'creator_dashboard',
                action: updated.enabled ? 'enable_source' : 'disable_source',
                target: updated.name
            }
        });

        // Return mapped format
        return {
            ...updated,
            accessingBrands: JSON.parse(updated.accessingBrands) as string[],
            id: updated.key,
            _dbId: updated.id
        };
    }
    return undefined;
}

/**
 * Update brand request status
 */
export async function updateBrandRequestStatus(userId: string, id: string, status: string, counterAmount?: number) {
    // id could be CUID or legacy mock ID.
    // If it's legacy mock ID (e.g. 'req-1'), we might fail unless we migrated it.
    // Seeded data has CUIDs. Frontend might still send 'req-1' if it hasn't refreshed?
    // We assume frontend refreshes and gets new IDs.

    // Check if request exists and belongs to user
    const request = await prisma.brandRequest.findFirst({
        where: { id, userId }
    });

    if (request) {
        const updated = await prisma.brandRequest.update({
            where: { id },
            data: {
                status,
                offerAmount: counterAmount || request.offerAmount
            }
        });

        // Log to audit trail
        logAuditEvent({
            userId,
            agentId: 'nav_agent',
            type: 'DECISION_MADE',
            data: {
                context: 'brand_deal',
                action: status,
                brand: updated.brandName,
                amount: updated.offerAmount
            }
        });

        return {
            ...updated,
            dataRequested: JSON.parse(updated.dataRequested) as string[]
        };
    }
    return undefined;
}

/**
 * Get summary context for Nav agent
 * This is the main function Nav uses to understand the Creator Dashboard
 */
export async function getCreatorContext(userId: string): Promise<string> {
    const activeSources = await getActiveDataSources(userId);
    const pendingRequests = await getPendingBrandRequests(userId);
    const totalEarnings = await getTotalEarnings(userId);
    const currentMonth = await getCurrentMonthEarnings(userId);
    const monthlyRevenue = await getMonthlyRevenue(userId);
    const allSourcesCount = await prisma.creatorDataSource.count({ where: { userId } });

    return `
**Creator Dashboard Summary:**

📊 **Earnings Overview:**
- Total Lifetime Earnings: ₹${totalEarnings.toLocaleString('en-IN')}
- This Month (Jan 2026): ₹${currentMonth.toLocaleString('en-IN')}
- Monthly Revenue from Active Sources: ₹${monthlyRevenue.toLocaleString('en-IN')}

📦 **Data Portfolio:**
- Active Data Sources: ${activeSources.length}/${allSourcesCount}
- Top Earners: ${activeSources.slice(0, 3).map(s => `${s.name} (₹${s.monthlyValue}/mo)`).join(', ')}

🤝 **Pending Brand Requests:** ${pendingRequests.length}
${pendingRequests.map(r => `- ${r.brandName}: ₹${r.offerAmount}/mo (expires in ${r.expiresInDays} days)`).join('\n')}

💡 **Potential Revenue from Pending Deals:** ₹${pendingRequests.reduce((s, r) => s + r.offerAmount, 0)}/mo
`;
}
