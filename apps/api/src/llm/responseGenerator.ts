import { gemini } from "./gemini";
import { PromptTemplate } from "@langchain/core/prompts";

const responsePrompt = new PromptTemplate({
    template: `
You are a helpful financial assistant.

Facts (do not change these):
{facts}

User intent:
{intent}

Explain the result clearly and safely.
Do not invent numbers.
Keep response under 3 sentences.
`,
    inputVariables: ["facts", "intent"],
});

export async function generateResponse(
    intent: any,
    facts: any
): Promise<string> {
    console.log('[RESPOND] Generating natural language response...');
    const chain = responsePrompt.pipe(gemini);
    const result = await chain.invoke({
        facts: JSON.stringify(facts, null, 2),
        intent: JSON.stringify(intent),
    });

    const response = result.content as string;
    console.log('[RESPOND] Generated response:', response);
    return response;
}
