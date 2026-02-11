import { createLangChainAgent } from '../llm/createLangChainAgent';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';

/**
 * RESPOND state: Generate natural language response
 * Uses LangChain to create user-friendly output from tool results
 */
export async function respondWithLangChain(toolResults: any) {
    console.log('[RESPOND] Generating response with LangChain...');

    const { model } = await createLangChainAgent();

    const messages = [
        new SystemMessage(`You are a helpful shopping assistant.
Generate a natural, friendly response based on the tool results provided.
Be concise and helpful. Include:
- What products were found
- Price information
- Budget affordability if available

Keep the response conversational and under 3 sentences.`),
        new HumanMessage(`Tool results: ${JSON.stringify(toolResults, null, 2)}`),
    ];

    const response = await model.invoke(messages);

    console.log('[RESPOND] LangChain response:', response.content);

    return response.content;
}
