export type AgentCapability = {
    name: string;
    description: string;
    inputSchema: Record<string, string>;
    outputSchema: Record<string, string>;
};

export type AgentCard = {
    agentId: string;
    name: string;
    description: string;
    version: string;
    capabilities: AgentCapability[];
    endpoints: {
        message: string;
        agentCard?: string;
        interactionEndpoint?: string;
    };
};
