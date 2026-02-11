/**
 * Memory Tool
 * Exposes long-term memory access to the Agent via MCP.
 * Protected by 'MEMORY_READ' and 'MEMORY_WRITE' capabilities.
 */

import path from 'path';
import fs from 'fs/promises';
import { MCPToolResult } from '../types';

const DATA_DIR = path.join(process.cwd(), 'apps/api/data');
const MEMORY_FILE = path.join(DATA_DIR, 'memory.json');

interface MemoryEntry {
    userId: string;
    key: string;
    value: any;
    timestamp: number;
    agentId?: string; // Who wrote this?
}

// Ensure data dir exists
async function ensureDataDir() {
    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
    } catch (e) {
        // ignore if exists
    }
}

async function loadMemory(): Promise<MemoryEntry[]> {
    await ensureDataDir();
    try {
        const data = await fs.readFile(MEMORY_FILE, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
}

async function saveMemory(memory: MemoryEntry[]) {
    await ensureDataDir();
    await fs.writeFile(MEMORY_FILE, JSON.stringify(memory, null, 2));
}

export const memoryTools = {
    /**
     * Store a value in long-term memory
     */
    storeMemory: async (params: { userId: string, key: string, value: any, agentId?: string }): Promise<MCPToolResult> => {
        try {
            const { userId, key, value, agentId } = params;
            if (!userId || !key) {
                return { success: false, error: 'Missing required parameters: userId, key' };
            }

            const memory = await loadMemory();

            // Remove existing key for this user
            const filtered = memory.filter(m => !(m.userId === userId && m.key === key));

            filtered.push({
                userId,
                key,
                value,
                timestamp: Date.now(),
                agentId: agentId || 'unknown'
            });

            await saveMemory(filtered);

            return {
                success: true,
                data: { message: `Stored key '${key}' for user ${userId}` }
            };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    },

    /**
     * Retrieve a value from long-term memory
     */
    retrieveMemory: async (params: { userId: string, key: string }): Promise<MCPToolResult> => {
        try {
            const { userId, key } = params;
            if (!userId || !key) {
                return { success: false, error: 'Missing required parameters: userId, key' };
            }

            const memory = await loadMemory();
            const entry = memory.find(m => m.userId === userId && m.key === key);

            if (!entry) {
                return { success: true, data: { found: false } };
            }

            return {
                success: true,
                data: {
                    found: true,
                    value: entry.value,
                    timestamp: entry.timestamp
                }
            };
        } catch (error: any) {
            return { success: false, error: error.message };
        }
    }
};
