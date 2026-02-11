import { AgentState } from './agentStates';

export const STATE_TRANSITIONS: Record<AgentState, AgentState[]> = {
    IDLE: ['UNDERSTAND'],
    UNDERSTAND: ['DECIDE'],
    DECIDE: ['EXECUTE', 'RESPOND'],
    EXECUTE: ['VERIFY'],
    VERIFY: ['RESPOND'],
    RESPOND: ['IDLE']
};
