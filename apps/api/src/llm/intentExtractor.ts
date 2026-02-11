import { z } from "zod";
import { gemini } from "./gemini";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";

// 1. Define schema (MUST match contracts)
const IntentSchema = z.discriminatedUnion("type", [
    z.object({
        type: z.literal("MARKETPLACE_SEARCH"),
        product: z.string(),
        maxPrice: z.number(),
    }),
    z.object({
        type: z.literal("AFFORDABILITY_CHECK"),
        product: z.string(),
        targetPrice: z.number().optional(),
    }),
    z.object({
        type: z.literal("UNKNOWN"),
        reason: z.string(),
    }),
]);

export type ParsedIntent = z.infer<typeof IntentSchema>;

// 2. Output parser
const parser = StructuredOutputParser.fromZodSchema(IntentSchema);

// 3. Prompt
const prompt = new PromptTemplate({
    template: `
You are a finance-safe AI assistant.

Your task is to extract EXACTLY ONE intent from the user message.

Rules:
- Use only the allowed intent types
- Do NOT invent prices
- If information is missing, choose UNKNOWN
- Output must match the JSON schema

{format_instructions}

User Context (from Memory):
{memory}

User message:
{input}
`,
    inputVariables: ["input", "memory"],
    partialVariables: {
        format_instructions: parser.getFormatInstructions(),
    },
});

// 4. Main function
export async function extractIntent(
    userInput: string,
    memoryContext: string = "No relevant memory found."
): Promise<ParsedIntent> {
    console.log('[UNDERSTAND] Extracting intent with structured output...');
    const chain = prompt.pipe(gemini).pipe(parser);
    const result = await chain.invoke({
        input: userInput,
        memory: memoryContext
    });
    console.log('[UNDERSTAND] Parsed intent:', result);
    return result;
}
