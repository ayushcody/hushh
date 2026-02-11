import { AgentState } from './agentStates';
import { STATE_TRANSITIONS } from './transitions';

export class StateMachine {
    private currentState: AgentState = 'IDLE';

    getState(): AgentState {
        return this.currentState;
    }

    transition(nextState: AgentState): void {
        const allowed = STATE_TRANSITIONS[this.currentState];
        if (!allowed.includes(nextState)) {
            throw new Error(`Invalid transition: ${this.currentState} → ${nextState}`);
        }
        this.currentState = nextState;
    }
}
