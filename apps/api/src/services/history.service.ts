import { prisma } from './db.service';
import { v4 as uuidv4 } from 'uuid';

export class HistoryService {
    /**
     * Get or create a conversation for the user
     */
    async getOrCreateConversation(userId: string) {
        // For MVP, we'll just grab the most recent active conversation or create one
        // In a real app, the frontend would pass a conversationId
        let conversation = await prisma.conversation.findFirst({
            where: { userId },
            orderBy: { updatedAt: 'desc' }
        });

        if (!conversation) {
            // Check if user exists first
            let user = await prisma.user.findUnique({ where: { id: userId } });
            if (!user) {
                // Create user if not exists (Lazy user creation for MVP)
                // In real app, this should be handled by auth registration
                try {
                    user = await prisma.user.create({
                        data: { id: userId, email: `${userId}@demo.com` } // Mock email
                    });
                } catch (e) {
                    // Fallback if user creation fails (e.g. race condition)
                    user = await prisma.user.findUnique({ where: { id: userId } });
                }
            }

            conversation = await prisma.conversation.create({
                data: {
                    userId,
                    title: 'New Conversation'
                }
            });
        }

        return conversation;
    }

    /**
     * Add a message to the conversation
     */
    async addMessage(userId: string, role: string, content: string, metadata?: any) {
        const conversation = await getOrCreateConversation(userId);

        return prisma.message.create({
            data: {
                conversationId: conversation.id,
                role,
                content,
                metadata: metadata ? JSON.stringify(metadata) : undefined
            }
        });
    }

    /**
     * Get recent chat history for a user
     */
    async getHistory(userId: string, limit: number = 50) {
        const conversation = await prisma.conversation.findFirst({
            where: { userId },
            orderBy: { updatedAt: 'desc' }
        });

        if (!conversation) return [];

        const messages = await prisma.message.findMany({
            where: { conversationId: conversation.id },
            orderBy: { createdAt: 'asc' },
            take: -limit // Take last N messages
        });

        return messages;
    }

    /**
     * List all conversations for a user
     */
    async getConversations(userId: string) {
        return prisma.conversation.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' }
        });
    }

    /**
     * Get formatted context for LLM
     */
    async getContextString(userId: string, limit: number = 10): Promise<string> {
        const history = await this.getHistory(userId, limit);
        return history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    }
}

// Helper for standalone usage logic (avoiding circular dependency issues if any)
async function getOrCreateConversation(userId: string) {
    // Re-implement or reuse logic? Reusing class instance logic is better but static is easier for imports
    let conversation = await prisma.conversation.findFirst({
        where: { userId },
        orderBy: { updatedAt: 'desc' }
    });

    if (!conversation) {
        // Ensure user exists
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            await prisma.user.create({ data: { id: userId } });
        }

        conversation = await prisma.conversation.create({
            data: { userId, title: 'New Conversation' }
        });
    }
    return conversation;
}

export const historyService = new HistoryService();
