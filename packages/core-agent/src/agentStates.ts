export const AGENT_STATES = [
  'IDLE',
  'UNDERSTAND',
  'DECIDE',
  'EXECUTE',
  'VERIFY',
  'RESPOND'
] as const;

export type AgentState = typeof AGENT_STATES[number];
