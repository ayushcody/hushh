import { AgentCard } from "../types";

export function selectBestAgent(
    agents: AgentCard[],
    capability: string
): AgentCard {
    // PoC logic: first match
    const agent = agents.find(a =>
        a.capabilities.some(c => c.name === capability)
    );

    if (!agent) {
        throw new Error(`No agent found for capability: ${capability}`);
    }

    console.log('[A2A Selector] Selected agent:', agent.agentId);
    return agent;
}
