/**
 * Chat Service - Conversation and Message Persistence
 * Uses Supabase when configured, falls back to localStorage
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { API_BASE_URL } from '../config/api';

// Types
export interface Conversation {
    id: string;
    user_id: string;
    title: string;
    created_at: string;
    updated_at: string;
    section?: 'finance' | 'creator' | 'general';
    owner_agent?: 'HPA' | 'Kai' | 'Nav';
}

export interface ChatMessage {
    id: string;
    conversation_id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    metadata?: Record<string, any>;
    created_at: string;
}

// ============ USER IDENTIFICATION ============

/**
 * Get or create an anonymous user ID
 */
export function getOrCreateUserId(): string {
    const STORAGE_KEY = 'hushh_user_id';
    let userId = localStorage.getItem(STORAGE_KEY);

    if (!userId) {
        userId = `anon_${crypto.randomUUID()}`;
        localStorage.setItem(STORAGE_KEY, userId);
    }

    return userId;
}

// ============ LOCAL STORAGE FALLBACK ============

const LOCAL_CONVERSATIONS_KEY = 'hushh_conversations';
const LOCAL_MESSAGES_PREFIX = 'hushh_messages_';

function getLocalConversations(): Conversation[] {
    try {
        const stored = localStorage.getItem(LOCAL_CONVERSATIONS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

function saveLocalConversations(conversations: Conversation[]) {
    localStorage.setItem(LOCAL_CONVERSATIONS_KEY, JSON.stringify(conversations));
}

function getLocalMessages(conversationId: string): ChatMessage[] {
    try {
        const stored = localStorage.getItem(`${LOCAL_MESSAGES_PREFIX}${conversationId}`);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

function saveLocalMessages(conversationId: string, messages: ChatMessage[]) {
    localStorage.setItem(`${LOCAL_MESSAGES_PREFIX}${conversationId}`, JSON.stringify(messages));
}

// ============ CONVERSATION FUNCTIONS ============

/**
 * List all conversations for a user, ordered by most recent
 */
const API_URL = `${API_BASE_URL}/api/agent`;

export async function listConversations(userId: string): Promise<Conversation[]> {
    try {
        const response = await fetch(`${API_URL}/conversations`, {
            headers: { 'x-user-id': userId }
        });
        if (response.ok) {
            const data = await response.json();
            // Map Prisma model to Frontend model if needed (camelCase vs snake_case)
            // Backend: id, userId, title, createdAt, updatedAt
            // Frontend: id, user_id, title, created_at, updated_at
            return data.map((c: any) => ({
                id: c.id,
                user_id: c.userId,
                title: c.title,
                created_at: c.createdAt,
                updated_at: c.updatedAt,
                section: c.section,
                owner_agent: c.ownerAgent
            }));
        }
    } catch (e) {
        console.error('Failed to fetch conversations from API, falling back to local', e);
    }

    if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
            .from('conversations')
            .select('*')
            .eq('user_id', userId)
            .order('updated_at', { ascending: false });

        if (error) {
            console.error('[ChatService] Error fetching conversations:', error);
            return getLocalConversations().filter(c => c.user_id === userId);
        }
        return data || [];
    }

    // Fallback to localStorage
    return getLocalConversations()
        .filter(c => c.user_id === userId)
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}

/**
 * Create a new conversation
 */
export async function createConversation(
    userId: string,
    title = 'New Chat',
    options?: { section?: 'finance' | 'creator' | 'general'; ownerAgent?: 'HPA' | 'Kai' | 'Nav' }
): Promise<Conversation | null> {
    const now = new Date().toISOString();

    try {
        const response = await fetch(`${API_URL}/threads`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId,
                section: options?.section || 'general',
                ownerAgent: options?.ownerAgent || 'HPA',
                title
            })
        });
        if (response.ok) {
            const data = await response.json();
            return {
                id: data.id,
                user_id: data.userId,
                title: data.title,
                created_at: data.createdAt,
                updated_at: data.updatedAt,
                section: data.section,
                owner_agent: data.ownerAgent
            };
        }
    } catch (error) {
        console.warn('[ChatService] API create thread failed, falling back to local', error);
    }

    // Fallback to localStorage
    const conversation: Conversation = {
        id: crypto.randomUUID(),
        user_id: userId,
        title,
        created_at: now,
        updated_at: now
    };

    const conversations = getLocalConversations();
    conversations.unshift(conversation);
    saveLocalConversations(conversations);

    return conversation;
}

/**
 * Update conversation title
 */
export async function updateConversationTitle(conversationId: string, title: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
            .from('conversations')
            .update({ title, updated_at: new Date().toISOString() })
            .eq('id', conversationId);

        if (error) {
            console.error('[ChatService] Error updating conversation title:', error);
        }
        return;
    }

    // Fallback to localStorage
    const conversations = getLocalConversations();
    const conv = conversations.find(c => c.id === conversationId);
    if (conv) {
        conv.title = title;
        conv.updated_at = new Date().toISOString();
        saveLocalConversations(conversations);
    }
}

/**
 * Touch conversation (update timestamp)
 */
export async function touchConversation(conversationId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
        await supabase
            .from('conversations')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', conversationId);
        return;
    }

    // Fallback to localStorage
    const conversations = getLocalConversations();
    const conv = conversations.find(c => c.id === conversationId);
    if (conv) {
        conv.updated_at = new Date().toISOString();
        // Move to top
        const index = conversations.indexOf(conv);
        conversations.splice(index, 1);
        conversations.unshift(conv);
        saveLocalConversations(conversations);
    }
}

/**
 * Delete a conversation and its messages
 */
export async function deleteConversation(conversationId: string): Promise<void> {
    if (isSupabaseConfigured && supabase) {
        await supabase.from('conversations').delete().eq('id', conversationId);
        return;
    }

    // Fallback to localStorage
    const conversations = getLocalConversations().filter(c => c.id !== conversationId);
    saveLocalConversations(conversations);
    localStorage.removeItem(`${LOCAL_MESSAGES_PREFIX}${conversationId}`);
}

// ============ MESSAGE FUNCTIONS ============

/**
 * Get all messages for a conversation
 */
export async function getMessages(conversationId: string): Promise<ChatMessage[]> {
    try {
        const response = await fetch(`${API_URL}/messages/${conversationId}`);
        if (response.ok) {
            const data = await response.json();
            return (data.messages || []).map((m: any) => ({
                id: m.id,
                conversation_id: m.threadId,
                role: m.role,
                content: m.content,
                metadata: m.attachments || {},
                created_at: m.createdAt
            }));
        }
    } catch (e) {
        console.error('Failed to fetch messages from API', e);
    }

    if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', conversationId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('[ChatService] Error fetching messages:', error);
            return getLocalMessages(conversationId);
        }
        return data || [];
    }

    // Fallback to localStorage
    return getLocalMessages(conversationId);
}

/**
 * Add a message to a conversation
 */
export async function addMessage(
    conversationId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    metadata?: Record<string, any>
): Promise<ChatMessage | null> {
    const now = new Date().toISOString();

    try {
        const response = await fetch(`${API_URL}/threads/${conversationId}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                agentId: role === 'user' ? 'HPA' : 'HPA',
                role,
                content,
                attachments: metadata
            })
        });
        if (response.ok) {
            const data = await response.json();
            if (data.message) {
                await touchConversation(conversationId);
                return {
                    id: data.message.id,
                    conversation_id: data.message.threadId,
                    role: data.message.role,
                    content: data.message.content,
                    metadata,
                    created_at: data.message.createdAt
                };
            }
        }
    } catch (error) {
        console.warn('[ChatService] API add message failed, falling back to local', error);
    }

    // Fallback to localStorage
    const message: ChatMessage = {
        id: crypto.randomUUID(),
        conversation_id: conversationId,
        role,
        content,
        metadata,
        created_at: now
    };

    const messages = getLocalMessages(conversationId);
    messages.push(message);
    saveLocalMessages(conversationId, messages);
    await touchConversation(conversationId);

    return message;
}

/**
 * Get recent messages for a conversation (for LLM context)
 */
export async function getRecentMessages(
    conversationId: string,
    limit: number = 30
): Promise<ChatMessage[]> {
    const messages = await getMessages(conversationId);
    return messages.slice(-limit);
}

/**
 * Generate a title from the first user message
 */
export function generateTitleFromMessage(content: string): string {
    // Take first 50 chars, trim at last word boundary
    let title = content.substring(0, 50);
    if (content.length > 50) {
        const lastSpace = title.lastIndexOf(' ');
        if (lastSpace > 20) {
            title = title.substring(0, lastSpace);
        }
        title += '...';
    }
    return title;
}
