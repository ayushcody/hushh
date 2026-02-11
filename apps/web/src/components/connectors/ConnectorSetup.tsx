import { useState } from 'react';
import { ChevronDown, ChevronUp, Check, ExternalLink, Key, AlertCircle } from 'lucide-react';
import { useDataMode, OAUTH_CONFIG } from '../../context/DataModeContext';

interface Credentials {
    clientId: string;
    clientSecret: string;
}

export default function ConnectorSetup() {
    const { connectors, connectService, disconnectService, mode } = useDataMode();
    const [expandedService, setExpandedService] = useState<string | null>(null);
    const [credentials, setCredentials] = useState<Record<string, Credentials>>(() => {
        const saved = localStorage.getItem('hushh_credentials');
        return saved ? JSON.parse(saved) : {};
    });
    const [saving, setSaving] = useState<string | null>(null);

    const handleToggleExpand = (serviceId: string) => {
        setExpandedService(expandedService === serviceId ? null : serviceId);
    };

    const handleCredentialChange = (serviceId: string, field: keyof Credentials, value: string) => {
        setCredentials(prev => ({
            ...prev,
            [serviceId]: {
                ...prev[serviceId],
                [field]: value
            }
        }));
    };

    const handleSaveCredentials = async (serviceId: string) => {
        setSaving(serviceId);

        // Save to localStorage
        const updated = {
            ...credentials,
            [serviceId]: credentials[serviceId]
        };
        localStorage.setItem('hushh_credentials', JSON.stringify(updated));

        // Simulate connection
        await new Promise(resolve => setTimeout(resolve, 800));
        await connectService(serviceId);

        setSaving(null);
        setExpandedService(null);
    };

    const handleDisconnect = (serviceId: string) => {
        disconnectService(serviceId);
        // Clear credentials
        const updated = { ...credentials };
        delete updated[serviceId];
        setCredentials(updated);
        localStorage.setItem('hushh_credentials', JSON.stringify(updated));
    };

    const isConnected = (serviceId: string) => {
        return connectors[serviceId]?.connected || false;
    };

    const getRequiredFields = (serviceId: string): { label: string; key: keyof Credentials; placeholder: string }[] => {
        switch (serviceId) {
            case 'plaid':
                return [
                    { label: 'Client ID', key: 'clientId', placeholder: 'Enter your Plaid Client ID' },
                    { label: 'Secret', key: 'clientSecret', placeholder: 'Enter your Plaid Secret (sandbox/development/production)' }
                ];
            case 'google':
                return [
                    { label: 'Client ID', key: 'clientId', placeholder: 'Enter your Google OAuth Client ID' },
                    { label: 'Client Secret', key: 'clientSecret', placeholder: 'Enter your Google OAuth Client Secret' }
                ];
            case 'spotify':
                return [
                    { label: 'Client ID', key: 'clientId', placeholder: 'Enter your Spotify App Client ID' },
                    { label: 'Client Secret', key: 'clientSecret', placeholder: 'Enter your Spotify App Client Secret' }
                ];
            default:
                return [
                    { label: 'Client ID', key: 'clientId', placeholder: `Enter your ${OAUTH_CONFIG[serviceId]?.name || 'API'} Client ID` },
                    { label: 'Client Secret', key: 'clientSecret', placeholder: `Enter your ${OAUTH_CONFIG[serviceId]?.name || 'API'} Client Secret` }
                ];
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                        <Key className="w-5 h-5 text-purple-400" />
                        Connect Your Data Sources
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                        Add your API credentials to connect services and sync your data.
                    </p>
                </div>
                {mode === 'demo' && (
                    <span className="px-3 py-1 text-xs font-medium text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-full">
                        Demo Mode
                    </span>
                )}
            </div>

            {mode === 'demo' && (
                <div className="flex items-start gap-3 p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl mb-6">
                    <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-orange-400 text-sm font-medium">Demo Mode Active</p>
                        <p className="text-slate-400 text-sm mt-1">
                            In Demo Mode, connections are simulated. Switch to "Real" mode in the header to use actual API credentials.
                        </p>
                    </div>
                </div>
            )}

            <div className="space-y-3">
                {Object.entries(OAUTH_CONFIG).map(([serviceId, config]) => {
                    const connected = isConnected(serviceId);
                    const isExpanded = expandedService === serviceId;
                    const fields = getRequiredFields(serviceId);
                    const creds = credentials[serviceId] || { clientId: '', clientSecret: '' };
                    const isSaving = saving === serviceId;

                    return (
                        <div
                            key={serviceId}
                            className={`
                                bg-[#1a1a1a] border rounded-xl overflow-hidden transition-all duration-300
                                ${connected ? 'border-emerald-500/30' : isExpanded ? 'border-purple-500/30' : 'border-slate-800'}
                            `}
                        >
                            {/* Header Row */}
                            <div
                                className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition"
                                onClick={() => !connected && handleToggleExpand(serviceId)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="text-2xl">{config.icon}</div>
                                    <div>
                                        <p className="text-text-primary font-medium">{config.name}</p>
                                        <p className="text-xs text-slate-500">
                                            {config.scopes.join(', ')}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    {connected ? (
                                        <>
                                            <span className="flex items-center gap-1.5 text-emerald-400 text-sm">
                                                <Check className="w-4 h-4" />
                                                Connected
                                            </span>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDisconnect(serviceId);
                                                }}
                                                className="text-xs text-slate-500 hover:text-red-400 transition"
                                            >
                                                Disconnect
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <span className="text-slate-500 text-sm">Not connected</span>
                                            {isExpanded ? (
                                                <ChevronUp className="w-5 h-5 text-slate-400" />
                                            ) : (
                                                <ChevronDown className="w-5 h-5 text-slate-400" />
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Expandable Credentials Form */}
                            {isExpanded && !connected && (
                                <div className="px-4 pb-4 pt-2 border-t border-slate-800/50 animate-fade-in">
                                    <div className="space-y-4">
                                        {fields.map((field) => (
                                            <div key={field.key}>
                                                <label className="block text-sm text-slate-400 mb-2">
                                                    {field.label}
                                                </label>
                                                <input
                                                    type={field.key === 'clientSecret' ? 'password' : 'text'}
                                                    value={creds[field.key]}
                                                    onChange={(e) => handleCredentialChange(serviceId, field.key, e.target.value)}
                                                    placeholder={field.placeholder}
                                                    className="w-full bg-slate-900/80 border border-slate-700 rounded-lg px-4 py-3 text-text-primary placeholder-slate-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/25 transition"
                                                />
                                            </div>
                                        ))}

                                        <div className="flex items-center justify-between pt-2">
                                            <a
                                                href={config.docsUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-1.5 text-sm text-purple-400 hover:text-purple-300 transition"
                                            >
                                                <ExternalLink className="w-4 h-4" />
                                                Get credentials
                                            </a>

                                            <button
                                                onClick={() => handleSaveCredentials(serviceId)}
                                                disabled={!creds.clientId || !creds.clientSecret || isSaving}
                                                className={`
                                                    px-6 py-2 rounded-lg font-medium transition
                                                    ${creds.clientId && creds.clientSecret
                                                        ? 'bg-purple-500 hover:bg-purple-600 text-white'
                                                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                                    }
                                                `}
                                            >
                                                {isSaving ? (
                                                    <span className="flex items-center gap-2">
                                                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                        Connecting...
                                                    </span>
                                                ) : (
                                                    'Connect'
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
