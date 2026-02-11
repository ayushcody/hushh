import { AuditEvent, AuditEventType } from '../../../packages/contracts/auditEvents';
import { v4 as uuid } from 'uuid';
import { createHash } from 'crypto';
import { prisma } from '../services/db.service';

export async function logAuditEvent(input: {
    userId: string;
    agentId: string;
    type: AuditEventType;
    data?: Record<string, any>;
}) {
    const event: AuditEvent = {
        eventId: uuid(),
        userId: input.userId,
        agentId: input.agentId,
        type: input.type,
        timestamp: new Date().toISOString(),
        data: input.data,
    };

    console.log('[AUDIT]', event.type, event.data);

    const payloadHash = createHash('sha256')
        .update(JSON.stringify(input.data || {}))
        .digest('hex');

    try {
        await prisma.auditLog.create({
            data: {
                userId: input.userId,
                actor: input.agentId,
                actionType: input.type,
                tool: undefined,
                payloadHash,
                metadata: input.data ? JSON.stringify(input.data) : undefined,
                outcome: 'logged'
            }
        });
    } catch (error) {
        console.error('[AUDIT] Failed to persist log:', error);
        // Fallback: Could write to file or retry queue
    }

    return event;
}

export async function getAuditEvents(userId: string): Promise<AuditEvent[]> {
    try {
        const logs = await prisma.auditLog.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 50 // Limit to recent 50 for performance
        });

        return logs.map(log => ({
            eventId: log.id,
            userId: log.userId,
            agentId: log.actor,
            type: log.actionType as AuditEventType,
            timestamp: log.createdAt.toISOString(),
            data: log.metadata ? JSON.parse(log.metadata) : undefined
        }));
    } catch (error) {
        console.error('[AUDIT] Failed to fetch logs:', error);
        return [];
    }
}

export async function getAllAuditEvents(): Promise<AuditEvent[]> {
    try {
        const logs = await prisma.auditLog.findMany({
            orderBy: { createdAt: 'desc' },
            take: 100
        });

        return logs.map(log => ({
            eventId: log.id,
            userId: log.userId,
            agentId: log.actor,
            type: log.actionType as AuditEventType,
            timestamp: log.createdAt.toISOString(),
            data: log.metadata ? JSON.parse(log.metadata) : { hash: log.payloadHash }
        }));
    } catch (error) {
        console.error('[AUDIT] Failed to fetch all logs:', error);
        return [];
    }
}
