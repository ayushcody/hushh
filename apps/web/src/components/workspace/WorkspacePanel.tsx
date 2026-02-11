import { useState } from 'react';
import { ChevronDown, Plus, ShieldCheck, Layers, Clock, Paperclip, PauseCircle } from 'lucide-react';
import './WorkspacePanel.css';

type AgentType = 'kai' | 'nav' | 'hpa';

interface ThreadItem {
    id: string;
    title: string;
    updated_at?: string;
}

interface WorkspacePanelProps {
    agent: AgentType;
    title: string;
    subtitle?: string;
    threads?: ThreadItem[];
    activeThreadId?: string | null;
    onThreadSelect?: (id: string) => void;
    onNewThread?: () => void;
    children: React.ReactNode;
}

export function WorkspacePanel({
    agent,
    title,
    subtitle,
    threads = [],
    activeThreadId,
    onThreadSelect,
    onNewThread,
    children
}: WorkspacePanelProps) {
    const [showThreads, setShowThreads] = useState(true);

    const config = {
        kai: {
            label: 'Kai',
            accent: 'workspace-accent-emerald',
            badge: 'Finance'
        },
        nav: {
            label: 'Nav',
            accent: 'workspace-accent-amber',
            badge: 'Creator'
        },
        hpa: {
            label: 'HPA',
            accent: 'workspace-accent-ink',
            badge: 'Orchestrator'
        }
    };

    const agentConfig = config[agent];

    return (
        <aside className={`workspace-panel ${agentConfig.accent}`}>
            <header className="workspace-header">
                <div className="workspace-header-left">
                    <div className="workspace-agent">
                        <div className="workspace-agent-mark">{agentConfig.label}</div>
                        <div>
                            <div className="workspace-title">{title}</div>
                            {subtitle && <div className="workspace-subtitle">{subtitle}</div>}
                        </div>
                    </div>
                    <span className="workspace-badge">{agentConfig.badge}</span>
                </div>
                <div className="workspace-header-right">
                    <button className="workspace-icon-button" aria-label="Attachments">
                        <Paperclip className="w-4 h-4" />
                    </button>
                    <button className="workspace-icon-button" aria-label="Pause">
                        <PauseCircle className="w-4 h-4" />
                    </button>
                </div>
            </header>

            <div className="workspace-body">
                <section className="workspace-threads">
                    <div className="workspace-section-header">
                        <button
                            className="workspace-section-toggle"
                            onClick={() => setShowThreads(!showThreads)}
                        >
                            <Layers className="w-4 h-4" />
                            Threads
                            <ChevronDown className={`w-4 h-4 transition ${showThreads ? 'rotate-0' : '-rotate-90'}`} />
                        </button>
                        <button className="workspace-icon-button" onClick={onNewThread} aria-label="New thread">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                    {showThreads && (
                        <div className="workspace-thread-list">
                            {threads.length === 0 && (
                                <div className="workspace-empty">No threads yet.</div>
                            )}
                            {threads.map(thread => (
                                <button
                                    key={thread.id}
                                    onClick={() => onThreadSelect?.(thread.id)}
                                    className={`workspace-thread-item ${activeThreadId === thread.id ? 'active' : ''}`}
                                >
                                    <div className="workspace-thread-title">{thread.title}</div>
                                    {thread.updated_at && (
                                        <div className="workspace-thread-meta">
                                            <Clock className="w-3 h-3" />
                                            {new Date(thread.updated_at).toLocaleDateString()}
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="workspace-section">
                        <div className="workspace-section-label">
                            <ShieldCheck className="w-4 h-4" />
                            Verified Context
                        </div>
                        <div className="workspace-context-card">
                            <div className="workspace-context-title">Pinned Facts</div>
                            <p>Latest verified inputs and consent badges appear here.</p>
                        </div>
                    </div>
                </section>

                <section className="workspace-chat">
                    {children}
                </section>

                <section className="workspace-activity">
                    <div className="workspace-section-header">
                        <span className="workspace-section-label">
                            <Clock className="w-4 h-4" />
                            A2A Timeline
                        </span>
                    </div>
                    <div className="workspace-timeline">
                        <div className="workspace-timeline-step running">
                            <div className="workspace-step-dot" />
                            <div>
                                <div className="workspace-step-title">HPA → {agentConfig.label}</div>
                                <div className="workspace-step-meta">Payload ready • waiting approval</div>
                            </div>
                        </div>
                        <div className="workspace-timeline-step queued">
                            <div className="workspace-step-dot" />
                            <div>
                                <div className="workspace-step-title">{agentConfig.label} → Tool</div>
                                <div className="workspace-step-meta">Queued</div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </aside>
    );
}
