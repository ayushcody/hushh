import { ChatGoogleGenerativeAI } from '@langchain/google-genai';

/**
 * Shared Gemini LLM instance for all agents and services.
 * Uses gemini-1.5-flash for fast, cost-effective responses.
 *
 * Requires GOOGLE_API_KEY environment variable to be set.
 */
export const gemini = new ChatGoogleGenerativeAI({
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    temperature: 0,
    apiKey: process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
});

if (!process.env.GOOGLE_API_KEY && !process.env.GEMINI_API_KEY) {
    console.error('[LLM] ⚠️ Neither GOOGLE_API_KEY nor GEMINI_API_KEY is set! Agents will fail.');
}
