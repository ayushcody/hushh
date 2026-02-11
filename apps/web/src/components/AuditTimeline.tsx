import React from 'react';

export function AuditTimeline({ events }: { events: any[] }) {
    if (!events || events.length === 0) {
        return <div className="text-gray-500 italic">No audit events found.</div>;
    }

    // Sort events by timestamp descending (newest first)
    const sortedEvents = [...events].sort((a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return (
        <div className="space-y-4">
            {sortedEvents.map(e => (
                <div
                    key={e.eventId}
                    className="relative border-l-2 border-gray-200 pl-4 py-1"
                >
                    <div className="absolute -left-[9px] top-2 h-4 w-4 rounded-full bg-blue-100 border-2 border-blue-500"></div>

                    <div className="flex justify-between items-start mb-1">
                        <div className="font-semibold text-gray-800 text-sm">
                            {e.type}
                        </div>
                        <div className="text-xs text-gray-500 font-mono">
                            {new Date(e.timestamp).toLocaleTimeString()}
                        </div>
                    </div>

                    <div className="text-xs text-gray-600 mb-1">
                        Agent: <code className="bg-gray-100 px-1 rounded">{e.agentId}</code>
                    </div>

                    {e.data && (
                        <div className="mt-1 bg-gray-50 p-2 rounded border border-gray-200 overflow-x-auto">
                            <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                                {JSON.stringify(e.data, null, 2)}
                            </pre>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
