export function buildPromptEnvelope(params: {
    systemPrompt: string;
    pinnedFacts: any;
    rollingSummary: string;
    recentTurns: Array<{ role: string; content: string }>;
    retrievedSnippets: string[];
    marketplaceItems?: Array<{ id: string; label: string; itemType: string }>;
    userMessage: string;
    outputSchema: string;
}) {
    const {
        systemPrompt,
        pinnedFacts,
        rollingSummary,
        recentTurns,
        retrievedSnippets,
        marketplaceItems,
        userMessage,
        outputSchema
    } = params;

    const recent = recentTurns.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
    const marketplace = marketplaceItems && marketplaceItems.length > 0
        ? JSON.stringify(marketplaceItems, null, 2)
        : '[]';

    return `SYSTEM:
${systemPrompt}

CONTEXT:
PinnedFacts: ${JSON.stringify(pinnedFacts, null, 2)}
RollingSummary: ${rollingSummary || ''}
RecentTurns:
${recent}
Retrieved: ${retrievedSnippets.join('\n---\n')}
Marketplace: ${marketplace}

TASK:
${userMessage}

OUTPUT_SCHEMA:
${outputSchema}
`;
}
