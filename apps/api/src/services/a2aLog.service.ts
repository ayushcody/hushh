import { prisma } from './db.service';

export async function logA2AStep(params: {
    threadId: string;
    fromAgent: 'HPA' | 'Kai' | 'Nav';
    toAgent: 'HPA' | 'Kai' | 'Nav';
    status: 'queued' | 'running' | 'waiting' | 'needs-approval' | 'done' | 'failed';
    payloadPreview?: any;
}) {
    return prisma.a2AStep.create({
        data: {
            threadId: params.threadId,
            fromAgent: params.fromAgent,
            toAgent: params.toAgent,
            status: params.status,
            payloadPreview: params.payloadPreview
        }
    });
}

export async function updateA2AStep(stepId: string, status: string) {
    return prisma.a2AStep.update({
        where: { id: stepId },
        data: { status }
    });
}
