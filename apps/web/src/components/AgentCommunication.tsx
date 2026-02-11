/**
 * Agent Communication Animation Component
 * Shows beautiful UI when agents are communicating with each other
 */

import React from 'react';
import './AgentCommunication.css';

interface Agent {
    id: 'hpa' | 'kai' | 'nav';
    name: string;
    emoji: string;
    color: string;
}

export const AGENTS = {
    hpa: { id: 'hpa', name: 'Hushh Personal Agent', emoji: '', logo: '/hpa-icon.png', color: '#10b981' },
    kai: { id: 'kai', name: 'Kai', emoji: '', logo: '/kai-logo.png', color: '#6366f1' },
    nav: { id: 'nav', name: 'Nav', emoji: '', logo: '/nav-logo.png', color: '#a855f7' }
};

interface AgentCommunicationProps {
    fromAgent: 'hpa' | 'kai' | 'nav';
    toAgent: 'hpa' | 'kai' | 'nav';
    message?: string;
    isActive: boolean;
}

export const AgentCommunication: React.FC<AgentCommunicationProps> = ({
    fromAgent,
    toAgent,
    message,
    isActive
}) => {
    if (!isActive) return null;

    const from = AGENTS[fromAgent];
    const to = AGENTS[toAgent];

    return (
        <div className="agent-communication">
            <div className="agent-comm-container">
                {/* From Agent */}
                <div className="agent-node agent-node-from" style={{ '--agent-color': from.color } as React.CSSProperties}>
                    <div className="agent-avatar pulse-ring">
                        <span className="agent-emoji">{from.emoji}</span>
                    </div>
                    <span className="agent-name">{from.name}</span>
                </div>

                {/* Connection Line with flowing animation */}
                <div className="connection-container">
                    <div className="connection-line">
                        <div className="data-flow">
                            <div className="flow-particle"></div>
                            <div className="flow-particle delay-1"></div>
                            <div className="flow-particle delay-2"></div>
                        </div>
                    </div>
                    {message && (
                        <div className="comm-message animate-fade-in">
                            <span className="message-text">{message}</span>
                        </div>
                    )}
                </div>

                {/* To Agent */}
                <div className="agent-node agent-node-to" style={{ '--agent-color': to.color } as React.CSSProperties}>
                    <div className="agent-avatar listening-pulse">
                        <span className="agent-emoji">{to.emoji}</span>
                    </div>
                    <span className="agent-name">{to.name}</span>
                </div>
            </div>
        </div>
    );
};

interface AgentThinkingBubbleProps {
    agent: 'hpa' | 'kai' | 'nav';
    consultingWith?: 'kai' | 'nav';
    message?: string;
}

export const AgentThinkingBubble: React.FC<AgentThinkingBubbleProps> = ({
    agent,
    consultingWith,
    message
}) => {
    const agentInfo = AGENTS[agent];
    const consultingAgent = consultingWith ? AGENTS[consultingWith] : null;

    return (
        <div className="thinking-bubble">
            <div className="thinking-header">
                <span className="thinking-emoji">{agentInfo.emoji}</span>
                <span className="thinking-name">{agentInfo.name}</span>
                {consultingAgent && (
                    <>
                        <span className="thinking-arrow">→</span>
                        <span className="consulting-text">Consulting</span>
                        <span className="thinking-emoji">{consultingAgent.emoji}</span>
                        <span className="thinking-name">{consultingAgent.name}</span>
                    </>
                )}
            </div>
            <div className="thinking-content">
                {message || (consultingAgent
                    ? `Getting insights from ${consultingAgent.name}...`
                    : 'Thinking...'
                )}
            </div>
            <div className="thinking-dots">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
            </div>
        </div>
    );
};

interface AgentHandoffMessageProps {
    fromAgent: 'hpa' | 'kai' | 'nav';
    toAgent: 'hpa' | 'kai' | 'nav';
    reason?: string;
}

export const AgentHandoffMessage: React.FC<AgentHandoffMessageProps> = ({
    fromAgent,
    toAgent,
    reason
}) => {
    const from = AGENTS[fromAgent];
    const to = AGENTS[toAgent];

    return (
        <div className="handoff-message">
            <div className="handoff-visual">
                <div className="handoff-agent">
                    {from.logo ? (
                        <img src={from.logo} alt={from.name} className="handoff-logo" />
                    ) : (
                        <span className="handoff-emoji">{from.emoji}</span>
                    )}
                </div>
                <div className="handoff-arrow">
                    <svg viewBox="0 0 24 24" className="arrow-svg">
                        <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <div className="handoff-agent">
                    {to.logo ? (
                        <img src={to.logo} alt={to.name} className="handoff-logo" />
                    ) : (
                        <span className="handoff-emoji">{to.emoji}</span>
                    )}
                </div>
            </div>
            <p className="handoff-text">
                <strong>{from.name}</strong> → Handing off to <strong>{to.name}</strong>
                {reason && <span className="handoff-reason"> • {reason}</span>}
            </p>
        </div>
    );
};

export default AgentCommunication;
