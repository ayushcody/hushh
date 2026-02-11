import { useEffect, useState } from 'react';
import { fetchAuditTimeline } from '../../api/auditClient';

interface AuditEvent {
    eventId: string;
    type: string;
    timestamp: string;
    agentId: string;
    data?: any;
}

// Map internal event types to UX labels
const eventLabels: Record<string, string> = {
    'INTENT_PARSED': 'Request Interpreted',
    'PERMISSION_CHECKED': 'Permission Verified',
    'A2A_DELEGATION': 'Merchant Agent Contacted',
    'CART_CREATED': 'Cart Prepared',
    'MANDATE_CREATED': 'User Authorization Created',
    'EXECUTION_BLOCKED': 'Action Blocked',
    'RESPONSE_SENT': 'Summary Delivered',
    'AGENT_STARTED': 'Agent Session Started',
    'TOOL_CALLED': 'Tool Invoked',
    'SEARCH_EXECUTED': 'Search Executed',
};

function getEventLabel(type: string): string {
    return eventLabels[type] || type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function getEventColorClass(type: string): string {
    const upperType = type.toUpperCase();
    if (upperType.includes('BLOCK') || upperType.includes('DENIED')) {
        return 'border-red-500';
    }
    if (upperType.includes('RISK') || upperType.includes('WARNING')) {
        return 'border-amber-500';
    }
    if (upperType.includes('APPROVED') || upperType.includes('MANDATE') || upperType.includes('SUCCESS')) {
        return 'border-green-500';
    }
    return 'border-slate-700';
}

function getDotColorClass(type: string): string {
    const upperType = type.toUpperCase();
    if (upperType.includes('BLOCK') || upperType.includes('DENIED')) {
        return 'bg-red-500';
    }
    if (upperType.includes('RISK') || upperType.includes('WARNING')) {
        return 'bg-amber-500';
    }
    if (upperType.includes('APPROVED') || upperType.includes('MANDATE') || upperType.includes('SUCCESS')) {
        return 'bg-green-500';
    }
    return 'bg-blue-500';
}

export default function AuditPage() {
    const [events, setEvents] = useState<AuditEvent[]>([]);

    useEffect(() => {
        fetchAuditTimeline('user_demo').then(setEvents);

        const interval = setInterval(() => {
            fetchAuditTimeline('user_demo').then(setEvents);
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    const sortedEvents = [...events].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return (
        <div className="max-w-3xl">
            <h2 className="text-xl font-semibold mb-2">
                Verifiable Activity Log
            </h2>
            <p className="text-slate-400 mb-6">
                Every decision and action is recorded in an append-only audit log.
            </p>

            {sortedEvents.length === 0 ? (
                <div className="text-center text-slate-500 italic py-12">
                    No recorded events yet. Use the agent workspace to create activity.
                </div>
            ) : (
                <div className="space-y-1">
                    {sortedEvents.map((event) => (
                        <div
                            key={event.eventId}
                            className={`relative pl-6 pb-4 border-l-2 ${getEventColorClass(event.type)} animate-fade-in`}
                        >
                            {/* Timeline Dot */}
                            <div className={`absolute -left-[7px] top-1 w-3 h-3 rounded-full ${getDotColorClass(event.type)} border-2 border-[#0B0F14]`} />

                            {/* Event Header */}
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-semibold text-sm text-slate-200">
                                    {getEventLabel(event.type)}
                                </span>
                                <span className="font-mono text-xs text-slate-500">
                                    Recorded at: {new Date(event.timestamp).toLocaleTimeString()}
                                </span>
                            </div>

                            {/* Agent ID */}
                            <div className="text-xs text-slate-400 mb-2">
                                Agent: <code className="bg-slate-800 px-1 rounded text-xs">{event.agentId}</code>
                            </div>

                            {/* Event Data */}
                            {event.data && (
                                <div className="bg-[#111827] border border-slate-800 rounded-lg p-3 overflow-x-auto">
                                    <pre className="text-xs font-mono text-slate-400 whitespace-pre-wrap">
                                        {JSON.stringify(event.data, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
