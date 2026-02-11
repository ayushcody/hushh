import { prisma } from './db.service';
import { vectorService } from './vector.service';

export type ThreadSection = 'finance' | 'creator' | 'general';
export type AgentId = 'HPA' | 'Kai' | 'Nav';

type CreateThreadInput = {
    userId: string;
    section: ThreadSection;
    ownerAgent: AgentId;
    title?: string;
};

type AddMessageInput = {
    threadId: string;
    agentId: AgentId;
    role: 'user' | 'assistant' | 'system';
    content: string;
    attachments?: any;
    incognito?: boolean;
    embedForRetrieval?: boolean;
};

export async function listThreads(userId: string, section?: ThreadSection, agentId?: AgentId) {
    console.log('[DEBUG] listThreads called for user:', userId);
    return prisma.thread.findMany({
        where: {
            userId,
            ...(section ? { section } : {}),
            ...(agentId ? { ownerAgent: agentId } : {})
        },
        orderBy: { updatedAt: 'desc' }
    });
}

export async function createThread(input: CreateThreadInput) {
    return prisma.thread.create({
        data: {
            userId: input.userId,
            section: input.section,
            ownerAgent: input.ownerAgent,
            title: input.title || 'New Thread'
        }
    });
}

export async function touchThread(threadId: string) {
    return prisma.thread.update({
        where: { id: threadId },
        data: { updatedAt: new Date() }
    });
}

export async function updateThread(threadId: string, data: { section?: ThreadSection; ownerAgent?: AgentId; title?: string }) {
    return prisma.thread.update({
        where: { id: threadId },
        data
    });
}

export async function getThread(threadId: string) {
    return prisma.thread.findUnique({ where: { id: threadId } });
}

export async function getMessages(threadId: string, limit: number = 50, before?: Date) {
    const messages = await prisma.threadMessage.findMany({
        where: {
            threadId,
            ...(before ? { createdAt: { lt: before } } : {})
        },
        orderBy: { createdAt: 'desc' },
        take: limit
    });
    return messages.reverse();
}

export async function addMessage(input: AddMessageInput) {
    if (input.incognito) {
        return null;
    }

    const message = await prisma.threadMessage.create({
        data: {
            threadId: input.threadId,
            agentId: input.agentId,
            role: input.role,
            content: input.content,
            attachments: input.attachments
        }
    });

    await touchThread(input.threadId);

    if (input.embedForRetrieval) {
        await vectorService.storeDocument(input.content, {
            threadId: input.threadId,
            agentId: input.agentId,
            role: input.role,
            messageId: message.id
        });
    }

    return message;
}
