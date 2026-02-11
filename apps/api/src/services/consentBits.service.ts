import { prisma } from './db.service';
import { logAuditEvent } from '../audit/AuditLogger';

export async function getConsentBit(userId: string, scope: string, field: string) {
    return prisma.consentBit.findFirst({
        where: { userId, scope, field }
    });
}

export async function setConsentBit(userId: string, scope: string, field: string, state: 'granted' | 'revoked' | 'limited') {
    const existing = await getConsentBit(userId, scope, field);
    if (existing) {
        const updated = await prisma.consentBit.update({
            where: { id: existing.id },
            data: { state }
        });
        logAuditEvent({
            userId,
            agentId: 'consent-manager',
            type: 'CONSENT_CHANGE',
            data: { scope, field, newState: state }
        });
        return updated;
    }
    const created = await prisma.consentBit.create({
        data: { userId, scope, field, state }
    });
    logAuditEvent({
        userId,
        agentId: 'consent-manager',
        type: 'CONSENT_CHANGE',
        data: { scope, field, newState: state }
    });
    return created;
}

export async function hasConsentForScope(userId: string, scope: string) {
    const record = await prisma.consentBit.findFirst({
        where: { userId, scope, state: 'granted' }
    });
    return !!record;
}
