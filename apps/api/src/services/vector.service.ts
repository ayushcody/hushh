import { prisma } from './db.service';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { v4 as uuidv4 } from 'uuid';

// Initialize Embeddings model
// Note: We need GEMINI_API_KEY in process.env
// Using "text-embedding-004" is standard for Gemini
const embeddingsModel = new GoogleGenerativeAIEmbeddings({
    model: "models/gemini-embedding-001", // "text-embedding-004" was 404
    apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
});

export class VectorService {

    /**
     * Embed text and store in SQLite
     */
    async storeDocument(content: string, metadata: any = {}) {
        try {
            console.log('[VECTOR] Embedding document...');
            const vectors = await embeddingsModel.embedDocuments([content]);
            const embedding = vectors[0]; // Float[]

            await prisma.vectorEmbedding.create({
                data: {
                    content,
                    embedding: JSON.stringify(embedding), // SQLite hack
                    metadata: JSON.stringify(metadata)
                }
            });
            console.log('[VECTOR] Document stored.');
        } catch (error) {
            console.error('[VECTOR] Store error:', error);
            // Don't crash flow, just log
        }
    }

    /**
     * Search similar documents (Brute-force Cosine Sim for SQLite)
     */
    async searchSimilar(query: string, limit: number = 3, filter?: { threadId?: string; agentId?: string }): Promise<string[]> {
        try {
            console.log(`[VECTOR] Searching for: "${query}"`);
            const queryVector = await embeddingsModel.embedQuery(query);

            // Fetch ALL embeddings (Fine for MVP <10k docs)
            const allDocs = await prisma.vectorEmbedding.findMany({
                where: filter?.threadId
                    ? {
                        metadata: {
                            contains: `"threadId":"${filter.threadId}"`
                        }
                    }
                    : undefined
            });

            // Calculate Similarity
            const scoredDocs = allDocs.map(doc => {
                const docVector = JSON.parse(doc.embedding) as number[];
                const score = cosineSimilarity(queryVector, docVector);
                return { ...doc, score };
            });

            // Sort and Take Top K
            scoredDocs.sort((a, b) => b.score - a.score); // Descending
            const topDocs = scoredDocs.slice(0, limit);

            console.log(`[VECTOR] Found ${topDocs.length} matches. Top score: ${topDocs[0]?.score}`);
            return topDocs.map(d => d.content);
        } catch (error) {
            console.error('[VECTOR] Search error:', error);
            return [];
        }
    }
}

// Math Utility
function cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export const vectorService = new VectorService();
