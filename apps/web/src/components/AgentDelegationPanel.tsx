import { StateCard } from './ui';

export function AgentDelegationPanel({ delegation, meta }: any) {
    if (!delegation) return null;

    return (
        <StateCard title="External Agent Involved">
            <ul className="space-y-2 text-sm">
                <li>
                    <span className="text-slate-500">Merchant Agent:</span>{' '}
                    <code className="bg-slate-800 px-1 rounded text-xs">{delegation.invokedAgent}</code>
                </li>
                <li>
                    <span className="text-slate-500">Communication Protocol:</span>{' '}
                    <span className="bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded text-xs font-semibold">
                        {delegation.protocol}
                    </span>
                </li>
                <li>
                    <span className="text-slate-500">Requested Capability:</span>{' '}
                    <code className="bg-slate-800 px-1 rounded text-xs">{delegation.capability}</code>
                </li>
                {meta?.discoveredAgents && (
                    <li className="text-xs text-slate-500 pt-2">
                        Discovered via A2A ({meta.discoveredAgents} candidate{meta.discoveredAgents > 1 ? 's' : ''})
                    </li>
                )}
            </ul>
        </StateCard>
    );
}
