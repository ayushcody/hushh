import { gemini } from '../llm/gemini';
import { createFinanceContext, ensureVerifiedFinanceContext, FinanceInput } from '../services/financeContext.service';
import { calculateAffordability, calculateMonthlyNet, calculateEmergencyFundCoverage } from '../services/financeCalculator';

type KaiIntent =
    | { type: 'UPDATE_CONTEXT'; inputs: FinanceInput[]; currency: string; assumptions: string[] }
    | { type: 'AFFORDABILITY_CHECK'; targetAmount: number }
    | { type: 'SUMMARY' }
    | { type: 'UNKNOWN' };

export async function handleKaiRequest(params: {
    userId: string;
    threadId: string;
    message: string;
}): Promise<{ message: string }> {
    const intent = await extractKaiIntent(params.message);

    if (intent.type === 'UPDATE_CONTEXT') {
        await createFinanceContext({
            threadId: params.threadId,
            currency: intent.currency,
            inputs: intent.inputs,
            assumptions: intent.assumptions
        });
    }

    const contextResult = await ensureVerifiedFinanceContext(params.threadId);
    if (!contextResult.ok) {
        const reason = contextResult.reason === 'stale' ? 'stale' : 'missing';
        const msg = reason === 'stale'
            ? 'Your finance numbers are stale. Please confirm your latest income, expenses, cash, and debt.'
            : 'I need your finance numbers to proceed. Please provide income, expenses, cash, and debt.';
        return { message: `🔒 **Verified Finance Context Required**\n\n${msg}` };
    }

    const ctx = contextResult.context!;
    const inputs = normalizeInputs(ctx.inputs);

    if (intent.type === 'AFFORDABILITY_CHECK') {
        const result = calculateAffordability(inputs, intent.targetAmount);
        if (!result) {
            return { message: `I need both income and expenses to compute affordability.` };
        }
        return {
            message: formatKaiResponse({
                title: 'Affordability Check',
                inputsUsed: inputs,
                calculations: [
                    `Monthly Net = Income (${inputs.income}) - Expenses (${inputs.expenses}) = ${calculateMonthlyNet(inputs)}`
                ],
                result: `Affordable: ${result.affordable ? 'Yes' : 'No'}; Remaining: ${result.remaining}`,
                assumptions: ctx.assumptions as string[]
            })
        };
    }

    if (intent.type === 'SUMMARY') {
        const monthlyNet = calculateMonthlyNet(inputs);
        const emergencyMonths = calculateEmergencyFundCoverage(inputs);
        return {
            message: formatKaiResponse({
                title: 'Finance Summary',
                inputsUsed: inputs,
                calculations: [
                    monthlyNet != null ? `Monthly Net = ${monthlyNet}` : 'Monthly Net: Missing income/expenses',
                    emergencyMonths != null ? `Emergency Fund Coverage (months) = ${emergencyMonths.toFixed(1)}` : 'Emergency Fund Coverage: Missing cash/expenses'
                ],
                result: 'Summary generated from verified inputs.',
                assumptions: ctx.assumptions as string[]
            })
        };
    }

    return { message: 'I can help with affordability checks, budget summaries, or updating your finance numbers.' };
}

async function extractKaiIntent(message: string): Promise<KaiIntent> {
    const prompt = `Extract finance intent and numbers from the message. Return JSON only.
Schema:
{
  "type": "UPDATE_CONTEXT" | "AFFORDABILITY_CHECK" | "SUMMARY" | "UNKNOWN",
  "currency": "string?",
  "inputs": [{"key":"income|expenses|cash|debt","value":number}],
  "assumptions": ["string"],
  "targetAmount": number?
}

Rules:
- If user provides numbers, return UPDATE_CONTEXT with inputs.
- If user asks if they can afford a number, return AFFORDABILITY_CHECK with targetAmount.
- If user asks for summary/overview, return SUMMARY.

Message: ${message}
`;

    const response = await gemini.invoke(prompt);
    const content = typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
    try {
        const match = content.match(/\{[\s\S]*\}/);
        if (match) {
            const parsed = JSON.parse(match[0]);
            if (parsed.type === 'UPDATE_CONTEXT') {
                const inputs = (parsed.inputs || []).map((i: any) => ({
                    key: i.key,
                    value: Number(i.value),
                    currency: parsed.currency || 'USD',
                    source: 'user',
                    timestamp: new Date().toISOString()
                }));
                return {
                    type: 'UPDATE_CONTEXT',
                    inputs,
                    currency: parsed.currency || 'USD',
                    assumptions: parsed.assumptions || []
                };
            }
            if (parsed.type === 'AFFORDABILITY_CHECK') {
                return { type: 'AFFORDABILITY_CHECK', targetAmount: Number(parsed.targetAmount || 0) };
            }
            if (parsed.type === 'SUMMARY') {
                return { type: 'SUMMARY' };
            }
        }
    } catch {
        return { type: 'UNKNOWN' };
    }
    return { type: 'UNKNOWN' };
}

function normalizeInputs(inputs: any) {
    if (Array.isArray(inputs)) {
        const map: Record<string, number> = {};
        for (const input of inputs) {
            map[input.key] = input.value;
        }
        return {
            income: map.income,
            expenses: map.expenses,
            cash: map.cash,
            debt: map.debt
        };
    }

    // Handle PortfolioData object structure
    return {
        income: inputs.monthlyIncome,
        expenses: inputs.monthlyExpenses,
        cash: inputs.cash,
        debt: inputs.debt || 0
    };
}

function formatKaiResponse(params: {
    title: string;
    inputsUsed: { income?: number; expenses?: number; cash?: number; debt?: number };
    calculations: string[];
    result: string;
    assumptions: string[];
}) {
    const inputs = [
        params.inputsUsed.income != null ? `Income: ${params.inputsUsed.income}` : 'Income: missing',
        params.inputsUsed.expenses != null ? `Expenses: ${params.inputsUsed.expenses}` : 'Expenses: missing',
        params.inputsUsed.cash != null ? `Cash: ${params.inputsUsed.cash}` : 'Cash: missing',
        params.inputsUsed.debt != null ? `Debt: ${params.inputsUsed.debt}` : 'Debt: missing'
    ];

    return [
        `**${params.title}**`,
        `\n**Inputs Used**\n- ${inputs.join('\n- ')}`,
        `\n**Step-by-step**\n- ${params.calculations.join('\n- ')}`,
        `\n**Sanity Check**\n- ${params.result}`,
        `\n**Assumptions**\n- ${params.assumptions.length ? params.assumptions.join('\n- ') : 'None'}`
    ].join('\n');
}
