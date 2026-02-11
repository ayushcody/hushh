import type { ConsentRecord as PrismaConsentRecord } from '@prisma/client';
import { prisma } from './db.service';
import { logAuditEvent } from '../audit/AuditLogger';
import {
    ConsentCategoryId,
    ConsentState,
    ConsentRecord,
    ConsentAuditEntry,
    UserConsents,
    getDefaultConsents
} from '../../../../packages/contracts/consent.schema';

type ConsentOptions = {
    source?: 'user' | 'system' | 'agent';
    reason?: string;
    grantedTo?: string[];
    limitedUntil?: string;
};

const DEFAULT_CONSENT_SOURCE = 'user';

function mapDbRecord(record: PrismaConsentRecord): ConsentRecord {
    const grantedTo = Array.isArray(record.grantedTo) ? record.grantedTo : [];
    return {
        categoryId: record.category,
        state: record.state,
        lastUpdated: record.lastUpdated.toISOString(),
        grantedTo,
        limitedUntil: record.limitedUntil?.toISOString(),
        purpose: record.purpose ?? undefined
    };
}

async function ensureConsentRecords(userId: string) {
    const existing = await prisma.consentRecord.findMany({
        where: { userId }
    });

    const missingCategories = Object.keys(getDefaultConsents(userId).consents).filter(
        category => !existing.some(record => record.category === category)
    ) as ConsentCategoryId[];

    if (missingCategories.length === 0) return;

    const defaults = getDefaultConsents(userId).consents;

    await prisma.consentRecord.createMany({
        data: missingCategories.map(category => ({
            userId,
            category,
            state: defaults[category].state,
            grantedTo: defaults[category].grantedTo,
            limitedUntil: defaults[category].limitedUntil
                ? new Date(defaults[category].limitedUntil)
                : undefined,
            purpose: defaults[category].purpose
        }))
    });
}

function aggregateTimestamps(records: PrismaConsentRecord[]) {
    if (!records.length) {
        const now = new Date().toISOString();
        return { createdAt: now, updatedAt: now };
    }

    const createdAt = records.reduce((min, record) => {
        return record.createdAt < min ? record.createdAt : min;
    }, records[0].createdAt);

    const updatedAt = records.reduce((max, record) => {
        return record.lastUpdated > max ? record.lastUpdated : max;
    }, records[0].lastUpdated);

    return {
        createdAt: createdAt.toISOString(),
        updatedAt: updatedAt.toISOString()
    };
}

export async function getUserConsents(userId: string): Promise<UserConsents> {
    await ensureConsentRecords(userId);

    const records = await prisma.consentRecord.findMany({
        where: { userId }
    });

    const consents: Record<ConsentCategoryId, ConsentRecord> = records.reduce(
        (acc, record) => {
            acc[record.category] = mapDbRecord(record);
            return acc;
        },
        {} as Record<ConsentCategoryId, ConsentRecord>
    );

    const timestamps = aggregateTimestamps(records);

    return {
        userId,
        consents,
        createdAt: timestamps.createdAt,
        updatedAt: timestamps.updatedAt
    };
}

async function createAuditEntry(
    userId: string,
    categoryId: ConsentCategoryId,
    previousState: ConsentState,
    newState: ConsentState,
    options: ConsentOptions
) {
    await prisma.consentAuditEntry.create({
        data: {
            userId,
            category: categoryId,
            previousState,
            newState,
            source: options.source || DEFAULT_CONSENT_SOURCE,
            reason: options.reason
        }
    });

    logAuditEvent({
        userId,
        agentId: 'consent-manager',
        type: 'CONSENT_CHANGE',
        data: { categoryId, previousState, newState, source: options.source || DEFAULT_CONSENT_SOURCE }
    });
}

export async function updateConsent(
    userId: string,
    categoryId: ConsentCategoryId,
    newState: ConsentState,
    options: ConsentOptions = {}
): Promise<ConsentRecord> {
    await ensureConsentRecords(userId);

    const current = await prisma.consentRecord.findUnique({
        where: {
            userId_category: {
                userId,
                category: categoryId
            }
        }
    });

    if (!current) {
        throw new Error(`Consent record not found for ${userId}:${categoryId}`);
    }

    const previousState = current.state;
    const grantedTo = options.grantedTo ?? (Array.isArray(current.grantedTo) ? current.grantedTo : []);
    const limitedUntil = options.limitedUntil ? new Date(options.limitedUntil) : current.limitedUntil ?? null;
    const purpose = options.reason ?? current.purpose ?? undefined;

    const updated = await prisma.consentRecord.update({
        where: {
            userId_category: {
                userId,
                category: categoryId
            }
        },
        data: {
            state: newState,
            grantedTo,
            limitedUntil,
            purpose
        }
    });

    await createAuditEntry(userId, categoryId, previousState, newState, options);

    return mapDbRecord(updated);
}

export async function revokeAllConsents(userId: string, reason?: string): Promise<UserConsents> {
    await ensureConsentRecords(userId);
    const records = await prisma.consentRecord.findMany({
        where: { userId }
    });

    for (const record of records) {
        if (record.state !== 'revoked') {
            await updateConsent(userId, record.category, 'revoked', {
                source: 'user',
                reason: reason || 'Emergency revoke all'
            });
        }
    }

    logAuditEvent({
        userId,
        agentId: 'consent-manager',
        type: 'CONSENT_EMERGENCY_REVOKE',
        data: { reason, timestamp: new Date().toISOString() }
    });

    return getUserConsents(userId);
}

export async function grantConsentToService(
    userId: string,
    categoryId: ConsentCategoryId,
    serviceName: string,
    purpose?: string
): Promise<ConsentRecord> {
    await ensureConsentRecords(userId);

    const record = await prisma.consentRecord.findUnique({
        where: {
            userId_category: {
                userId,
                category: categoryId
            }
        }
    });

    if (!record) {
        throw new Error(`Consent record not found for ${userId}:${categoryId}`);
    }

    const currentGranted = Array.isArray(record.grantedTo) ? record.grantedTo : [];
    const grantedTo = Array.from(new Set([...currentGranted, serviceName]));

    return updateConsent(userId, categoryId, 'granted', {
        source: 'user',
        reason: purpose || `Granted to ${serviceName}`,
        grantedTo
    });
}

export async function revokeConsentFromService(
    userId: string,
    categoryId: ConsentCategoryId,
    serviceName: string
): Promise<ConsentRecord> {
    await ensureConsentRecords(userId);

    const record = await prisma.consentRecord.findUnique({
        where: {
            userId_category: {
                userId,
                category: categoryId
            }
        }
    });

    if (!record) {
        throw new Error(`Consent record not found for ${userId}:${categoryId}`);
    }

    const currentGranted = Array.isArray(record.grantedTo) ? record.grantedTo : [];
    const grantedTo = currentGranted.filter(name => name !== serviceName);
    const newState: ConsentState = grantedTo.length > 0 ? 'granted' : 'revoked';

    return updateConsent(userId, categoryId, newState, {
        source: 'user',
        reason: `Revoked from ${serviceName}`,
        grantedTo
    });
}

export async function getConsentHistory(userId: string): Promise<ConsentAuditEntry[]> {
    const entries = await prisma.consentAuditEntry.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' }
    });

    return entries.map(entry => ({
        id: entry.id,
        userId: entry.userId,
        categoryId: entry.category,
        previousState: entry.previousState,
        newState: entry.newState,
        timestamp: entry.timestamp.toISOString(),
        source: entry.source as ConsentAuditEntry['source'],
        reason: entry.reason,
        ipAddress: entry.ipAddress ?? undefined
    }));
}

export async function hasConsent(userId: string, categoryId: ConsentCategoryId): Promise<boolean> {
    await ensureConsentRecords(userId);
    const record = await prisma.consentRecord.findUnique({
        where: {
            userId_category: {
                userId,
                category: categoryId
            }
        }
    });

    return record?.state === 'granted';
}

export async function hasServiceConsent(
    userId: string,
    categoryId: ConsentCategoryId,
    serviceName: string
): Promise<boolean> {
    await ensureConsentRecords(userId);
    const record = await prisma.consentRecord.findUnique({
        where: {
            userId_category: {
                userId,
                category: categoryId
            }
        }
    });

    const grantedTo = Array.isArray(record?.grantedTo) ? record!.grantedTo : [];
    return record?.state === 'granted' && grantedTo.includes(serviceName);
}
