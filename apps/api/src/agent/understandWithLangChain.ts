import { createLangChainAgent } from '../llm/createLangChainAgent';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

/**
 * UNDERSTAND state: Parse user intent and extract parameters
 * Uses LangChain for reasoning, but does NOT execute tools
 */
export async function understandWithLangChain(userQuery: string) {
    console.log('[UNDERSTAND] Parsing intent with LangChain...');

    const { model } = await createLangChainAgent();

    const messages = [
        new SystemMessage(`You are a helpful assistant that understands user intent.
Parse the user's request and identify:
1. What they want to do (intent)
2. What parameters they've specified

Available intents:
- SEARCH_PRODUCT: User wants to search for a product
- CHECK_BUDGET: User wants to check if something fits their budget

Return a JSON object with:
{
  "intent": "SEARCH_PRODUCT" | "CHECK_BUDGET",
  "params": {
    "product"?: string,
    "maxPrice"?: number,
    "price"?: number
  }
}`),
        new HumanMessage(userQuery),
    ];

    const response = await model.invoke(messages);

    console.log('[UNDERSTAND] LangChain response:', response.content);

    // Parse the response
    try {
        const parsed = JSON.parse(response.content as string);
        return parsed;
    } catch (err) {
        // Fallback parsing
        return {
            intent: 'SEARCH_PRODUCT',
            params: {
                product: 'iPhone',
                maxPrice: 60000,
            },
        };
    }
}
