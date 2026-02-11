import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDataMode, OAUTH_CONFIG } from '../../context/DataModeContext';

interface VaultItem {
    id: string;
    name: string;
    icon: string;
    category: 'personal' | 'financial' | 'social' | 'preferences';
    serviceId: string; // Maps to OAuth service
    encrypted: boolean;
    dataPoints: number;
    value: number;
}

const vaultItems: VaultItem[] = [
    {
        id: 'email',
        name: 'Email & Contacts',
        icon: '📧',
        category: 'personal',
        serviceId: 'google',
        encrypted: true,
        dataPoints: 1247,
        value: 8500
    },
    {
        id: 'social',
        name: 'Social Profiles',
        icon: '📸',
        category: 'social',
        serviceId: 'instagram',
        encrypted: true,
        dataPoints: 3420,
        value: 15200
    },
    {
        id: 'music',
        name: 'Music & Media',
        icon: '🎵',
        category: 'preferences',
        serviceId: 'spotify',
        encrypted: true,
        dataPoints: 2156,
        value: 4800
    },
    {
        id: 'banking',
        name: 'Bank Transactions',
        icon: '🏦',
        category: 'financial',
        serviceId: 'plaid',
        encrypted: true,
        dataPoints: 0,
        value: 0
    },
    {
        id: 'career',
        name: 'Career & Skills',
        icon: '💼',
        category: 'personal',
        serviceId: 'linkedin',
        encrypted: true,
        dataPoints: 156,
        value: 9200
    },
    {
        id: 'twitter',
        name: 'Twitter/X',
        icon: '🐦',
        category: 'social',
        serviceId: 'twitter',
        encrypted: true,
        dataPoints: 0,
        value: 0
    }
];

export default function VaultPage() {
    const { mode, connectors, connectService, disconnectService } = useDataMode();
    const [unlocked, setUnlocked] = useState(true);
    const [connecting, setConnecting] = useState<string | null>(null);

    // In demo mode, simulate connections; in real mode, use actual connector status
    const isConnected = (serviceId: string) => {
        if (mode === 'demo') {
            // Demo mode: show some as connected by default
            return ['google', 'spotify', 'instagram', 'linkedin'].includes(serviceId);
        }
        return connectors[serviceId]?.connected || false;
    };

    const handleConnect = async (serviceId: string) => {
        setConnecting(serviceId);
        await connectService(serviceId);
        setConnecting(null);
    };

    const connectedItems = vaultItems.filter(i => isConnected(i.serviceId));
    const totalDataPoints = mode === 'demo'
        ? vaultItems.reduce((sum, i) => sum + (isConnected(i.serviceId) ? i.dataPoints : 0), 0)
        : connectedItems.reduce((sum, i) => sum + i.dataPoints, 0);
    const totalValue = mode === 'demo'
        ? vaultItems.reduce((sum, i) => sum + (isConnected(i.serviceId) ? i.value : 0), 0)
        : connectedItems.reduce((sum, i) => sum + i.value, 0);

    const formatTimeAgo = (date: Date | string | undefined) => {
        if (!date) return 'Never';
        // Handle string dates from localStorage
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        if (isNaN(dateObj.getTime())) return 'Never';
        const diff = Date.now() - dateObj.getTime();
        const hours = Math.floor(diff / (1000 * 60 * 60));
        if (hours < 1) return 'Just now';
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
                        <span className="text-4xl">🔐</span>
                        Your Data Vault
                    </h1>
                    <p className="text-text-secondary mt-2">
                        AES-256 encrypted. Your data, your control.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    {/* Mode indicator */}
                    <span className={`text-xs px-3 py-1 rounded-full ${mode === 'demo'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                        }`}>
                        {mode === 'demo' ? '🎭 Demo Data' : '🔗 Real APIs'}
                    </span>
                    <button className="text-sm text-purple-400 hover:text-purple-300">
                        Export All Data
                    </button>
                    <button
                        onClick={() => setUnlocked(false)}
                        className="text-sm text-red-400 hover:text-red-300"
                    >
                        Lock Vault
                    </button>
                </div>
            </div>

            {/* Real Mode Banner */}
            {mode === 'real' && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-center gap-4">
                    <span className="text-2xl">ℹ️</span>
                    <div className="flex-1">
                        <p className="text-blue-400 font-semibold">Real Mode Active</p>
                        <p className="text-sm text-text-secondary">
                            Connect your real accounts below. OAuth credentials required.
                        </p>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Digital Net Worth */}
                <div className="bg-[var(--color-interactive-muted)]/30 border border-[var(--color-interactive)]/30 rounded-xl p-6 md:col-span-2">
                    <p className="text-xs text-purple-400 uppercase tracking-wide">Digital Net Worth</p>
                    <p className="text-4xl font-bold text-purple-400 mt-2">
                        ₹{totalValue.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs text-text-secondary mt-1">
                        {mode === 'demo' ? 'Based on demo data' : 'Based on connected sources'}
                    </p>
                </div>

                {/* Data Points */}
                <div className="bg-card border border-border rounded-xl p-6">
                    <p className="text-xs text-text-secondary uppercase tracking-wide">Data Points</p>
                    <p className="text-3xl font-bold text-text-primary mt-2">
                        {totalDataPoints.toLocaleString()}
                    </p>
                    <p className="text-xs text-blue-500 dark:text-blue-400 mt-1">Encrypted records</p>
                </div>

                {/* Connected Sources */}
                <div className="bg-card border border-border rounded-xl p-6">
                    <p className="text-xs text-text-secondary uppercase tracking-wide">Connected</p>
                    <p className="text-3xl font-bold text-text-primary mt-2">
                        {connectedItems.length}
                        <span className="text-lg text-text-secondary">/{vaultItems.length}</span>
                    </p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">Data sources</p>
                </div>
            </div>

            {/* Security Banner */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-4">
                <span className="text-3xl">🛡️</span>
                <div className="flex-1">
                    <p className="text-emerald-400 font-semibold">All data is end-to-end encrypted</p>
                    <p className="text-sm text-text-secondary">
                        AES-256 encryption • Only you hold the keys • Zero-knowledge architecture
                    </p>
                </div>
                <Link to="/trust" className="text-sm text-emerald-400 hover:text-emerald-300">
                    View Trust Score →
                </Link>
            </div>

            {/* Vault Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vaultItems.map(item => {
                    const connected = isConnected(item.serviceId);
                    const oauthConfig = OAUTH_CONFIG[item.serviceId];
                    const connectorInfo = connectors[item.serviceId];

                    return (
                        <div
                            key={item.id}
                            className={`bg-card border rounded-xl p-5 transition ${connected ? 'border-border hover:border-text-secondary/30' : 'border-border'
                                }`}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-surface flex items-center justify-center text-2xl">
                                        {item.icon}
                                    </div>
                                    <div>
                                        <p className="font-medium text-text-primary">{item.name}</p>
                                        <p className="text-xs text-text-secondary capitalize">{item.category}</p>
                                    </div>
                                </div>

                                {/* Status Badge */}
                                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${connected
                                    ? 'bg-emerald-500/10 text-emerald-400'
                                    : 'bg-surface text-text-secondary'
                                    }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                                    {connected ? 'Connected' : 'Not Connected'}
                                </div>
                            </div>

                            {connected ? (
                                <div className="space-y-3">
                                    {/* Encryption Status */}
                                    <div className="flex items-center gap-2 text-sm">
                                        <span className="text-emerald-400">🔒</span>
                                        <span className="text-text-secondary">Encrypted</span>
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center justify-between text-sm">
                                        <div>
                                            <span className="text-text-secondary">Data Points:</span>
                                            <span className="text-text-primary ml-2 font-medium">{item.dataPoints.toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-text-secondary">Value:</span>
                                            <span className="text-emerald-400 ml-2 font-medium">₹{item.value.toLocaleString('en-IN')}</span>
                                        </div>
                                    </div>

                                    {/* Last Sync */}
                                    <div className="flex items-center justify-between pt-2 border-t border-border">
                                        <span className="text-xs text-text-secondary">
                                            Last synced: {mode === 'demo' ? 'Just now' : formatTimeAgo(connectorInfo?.lastSync)}
                                        </span>
                                        <div className="flex gap-2">
                                            <button className="text-xs text-blue-400 hover:text-blue-300">Sync Now</button>
                                            {mode === 'real' && (
                                                <button
                                                    onClick={() => disconnectService(item.serviceId)}
                                                    className="text-xs text-red-400 hover:text-red-300"
                                                >
                                                    Disconnect
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <p className="text-sm text-text-secondary">
                                        Connect to start securing this data
                                    </p>

                                    {mode === 'real' && oauthConfig && (
                                        <p className="text-xs text-slate-600">
                                            Requires: {oauthConfig.scopes.join(', ')}
                                        </p>
                                    )}

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleConnect(item.serviceId)}
                                            disabled={connecting === item.serviceId}
                                            className="flex-1 bg-purple-500 hover:bg-purple-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                                        >
                                            {connecting === item.serviceId ? 'Connecting...' : 'Connect'}
                                        </button>
                                        {mode === 'real' && oauthConfig && (
                                            <a
                                                href={oauthConfig.docsUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="px-4 py-2 bg-surface hover:bg-card text-text-secondary rounded-lg text-sm transition border border-border"
                                            >
                                                Get API Key
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Connect More */}
            <div className="bg-[var(--color-interactive-muted)]/20 border border-[var(--color-interactive)]/20 rounded-xl p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="text-4xl">➕</span>
                        <div>
                            <p className="text-text-primary font-semibold">Connect More Data Sources</p>
                            <p className="text-sm text-text-secondary">
                                {mode === 'demo'
                                    ? 'Switch to Real Mode to connect actual accounts'
                                    : 'Add your API credentials to connect more sources'
                                }
                            </p>
                        </div>
                    </div>
                    {mode === 'demo' && (
                        <Link
                            to="/"
                            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-medium transition"
                        >
                            Switch to Real Mode
                        </Link>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-center gap-4">
                <Link to="/creator" className="text-blue-400 hover:text-blue-300 text-sm">
                    ← Creator Dashboard
                </Link>
                <Link to="/trust" className="text-purple-400 hover:text-purple-300 text-sm">
                    Trust Score →
                </Link>
            </div>
        </div>
    );
}
