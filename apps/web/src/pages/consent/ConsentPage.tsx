import { useState, useEffect } from 'react';
import { apiUrl } from '../../config/api';
import {
    Shield,
    ShieldCheck,
    ShieldX,
    ShieldAlert,
    Clock,
    AlertTriangle,
    CheckCircle,
    XCircle,
    History,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

interface ConsentCategory {
    id: string;
    name: string;
    description: string;
    icon: string;
    examples: string[];
}

interface ConsentRecord {
    categoryId: string;
    state: 'granted' | 'revoked' | 'limited';
    lastUpdated: string;
    grantedTo: string[];
}

interface ConsentAuditEntry {
    id: string;
    categoryId: string;
    previousState: string;
    newState: string;
    timestamp: string;
    source: string;
    reason?: string;
}

export default function ConsentPage({ embedded = false }: { embedded?: boolean }) {
    const [categories, setCategories] = useState<ConsentCategory[]>([]);
    const [consents, setConsents] = useState<Record<string, ConsentRecord>>({});
    const [history, setHistory] = useState<ConsentAuditEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState<string | null>(null);
    const [showHistory, setShowHistory] = useState(false);
    const [showRevokeModal, setShowRevokeModal] = useState(false);
    const [showAllowModal, setShowAllowModal] = useState(false);

    useEffect(() => {
        loadConsents();
        loadHistory();
    }, []);

    const allowAll = async () => {
        setShowAllowModal(false);
        setLoading(true);

        try {
            // In a real implementation, this would be a single API call like /api/consent/allow-all
            // For now, we simulate granting all known categories
            const updates = categories.map(cat => ({
                id: cat.id,
                state: 'granted' as const
            }));

            // Optimistic update
            const newConsents = { ...consents };
            updates.forEach(u => {
                newConsents[u.id] = {
                    categoryId: u.id,
                    state: 'granted',
                    lastUpdated: new Date().toISOString(),
                    grantedTo: newConsents[u.id]?.grantedTo || ['HPA']
                };
            });
            setConsents(newConsents);

            // Simulate API delay
            await new Promise(r => setTimeout(r, 800));
            loadHistory();
        } catch (error) {
            console.error('Failed to allow all:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadConsents = async () => {
        try {
            const res = await fetch(apiUrl('/api/consent'));
            if (res.ok) {
                const data = await res.json();
                setCategories(data.categories);
                setConsents(data.consents.consents);
            } else {
                throw new Error('API failed');
            }
        } catch (error) {
            console.warn('Using fallback consent data');
            setCategories([
                { id: 'financial', name: 'Financial Data', description: 'Bank statements, transactions, investments', icon: '💰', examples: ['Chase', 'Robinhood'] },
                { id: 'health', name: 'Health & Wellness', description: 'Medical records, fitness stats', icon: '❤️', examples: ['Apple Health', 'Fitbit'] },
                { id: 'social', name: 'Social Connections', description: 'Social media activity, contacts', icon: '👥', examples: ['Twitter', 'LinkedIn'] },
                { id: 'location', name: 'Location Data', description: 'Travel, GPS, check-ins', icon: '📍', examples: ['Uber', 'Google Maps'] },
                { id: 'identity', name: 'Identity Information', description: 'Personal identifiers', icon: '🪪', examples: ['Email', 'Phone'] },
                { id: 'browsing', name: 'Browsing History', description: 'Web browsing, search queries', icon: '🌐', examples: ['Google', 'Safari'] },
                { id: 'purchase', name: 'Purchase History', description: 'Shopping behavior, orders', icon: '🛒', examples: ['Amazon', 'Shopify'] }
            ]);
            setConsents({
                'financial': { categoryId: 'financial', state: 'granted', lastUpdated: new Date().toISOString(), grantedTo: ['CFO Agent'] },
                'health': { categoryId: 'health', state: 'revoked', lastUpdated: new Date().toISOString(), grantedTo: [] },
                'social': { categoryId: 'social', state: 'limited', lastUpdated: new Date().toISOString(), grantedTo: ['Marketing Agent'] },
                'location': { categoryId: 'location', state: 'granted', lastUpdated: new Date().toISOString(), grantedTo: ['Lifestyle Agent'] },
                'identity': { categoryId: 'identity', state: 'revoked', lastUpdated: new Date().toISOString(), grantedTo: [] },
                'browsing': { categoryId: 'browsing', state: 'revoked', lastUpdated: new Date().toISOString(), grantedTo: [] },
                'purchase': { categoryId: 'purchase', state: 'granted', lastUpdated: new Date().toISOString(), grantedTo: ['HPA'] }
            });
        } finally {
            setLoading(false);
        }
    };

    const loadHistory = async () => {
        try {
            const res = await fetch(apiUrl('/api/consent/history'));
            if (res.ok) {
                const data = await res.json();
                setHistory(data.history);
            } else {
                throw new Error('API failed');
            }
        } catch (error) {
            setHistory([
                { id: '1', categoryId: 'financial', previousState: 'revoked', newState: 'granted', timestamp: new Date().toISOString(), source: 'User', reason: 'Enabled for CFO agent' }
            ]);
        }
    };

    const toggleConsent = async (categoryId: string) => {
        const current = consents[categoryId];
        const newState = current?.state === 'granted' ? 'revoked' : 'granted';

        setUpdating(categoryId);

        try {
            const res = await fetch(apiUrl(`/api/consent/${categoryId}`), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    state: newState,
                    reason: `User ${newState === 'granted' ? 'granted' : 'revoked'} consent`,
                }),
            });

            if (res.ok) {
                setConsents(prev => ({
                    ...prev,
                    [categoryId]: { ...prev[categoryId], state: newState, lastUpdated: new Date().toISOString() },
                }));
                loadHistory();
            } else {
                // Fallback for demo
                setConsents(prev => ({
                    ...prev,
                    [categoryId]: { ...prev[categoryId], state: newState, lastUpdated: new Date().toISOString() },
                }));
            }
        } catch (error) {
            // Fallback for demo
            setConsents(prev => ({
                ...prev,
                [categoryId]: { ...prev[categoryId], state: newState, lastUpdated: new Date().toISOString() },
            }));
        } finally {
            setUpdating(null);
        }
    };

    const revokeAll = async () => {
        setShowRevokeModal(false);
        setLoading(true);

        try {
            await fetch(apiUrl('/api/consent'), {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: 'Emergency revoke all' }),
            });
            // Reload to reflect changes (or mock it)
            loadConsents();
            loadHistory();
        } catch (error) {
            console.error('Failed to revoke all:', error);
            // Mock clear
            setConsents(prev => {
                const newConsents = { ...prev };
                Object.keys(newConsents).forEach(k => {
                    newConsents[k].state = 'revoked';
                });
                return newConsents;
            });
        } finally {
            setLoading(false);
        }
    };

    const getStateIcon = (state: string) => {
        switch (state) {
            case 'granted': return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
            case 'revoked': return <ShieldX className="w-5 h-5 text-red-400" />;
            case 'limited': return <ShieldAlert className="w-5 h-5 text-amber-400" />;
            default: return <Shield className="w-5 h-5 text-text-secondary" />;
        }
    };

    const getStateColor = (state: string) => {
        switch (state) {
            case 'granted': return 'bg-emerald-500/20 border-emerald-500/30';
            case 'revoked': return 'bg-red-500/10 border-red-500/20';
            case 'limited': return 'bg-amber-500/20 border-amber-500/30';
            default: return 'bg-surface border-slate-700';
        }
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleString();
    };

    const grantedCount = Object.values(consents).filter(c => c.state === 'granted').length;
    const revokedCount = Object.values(consents).filter(c => c.state === 'revoked').length;

    if (loading) {
        return (
            <div className="space-y-4 max-w-4xl mx-auto">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-24 bg-surface/50 rounded-2xl animate-pulse" />
                ))}
            </div>
        );
    }

    return (
        <div className={`space-y-6 ${embedded ? 'w-full' : 'max-w-4xl mx-auto'}`}>
            {/* Allow/Revoke All Buttons */}
            {!embedded && (
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-[var(--color-interactive)]">
                                <Shield className="w-6 h-6 text-text-primary" />
                            </div>
                            Consent Management
                        </h1>
                        <p className="text-text-secondary mt-1">
                            Control which data categories can be accessed by services and AI
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowAllowModal(true)}
                            className="px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30 transition flex items-center gap-2"
                        >
                            <ShieldCheck className="w-4 h-4" />
                            Allow All
                        </button>
                        <button
                            onClick={() => setShowRevokeModal(true)}
                            className="px-4 py-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition flex items-center gap-2"
                        >
                            <AlertTriangle className="w-4 h-4" />
                            Revoke All
                        </button>
                    </div>
                </div>
            )}

            {embedded && (
                <div className="flex justify-end gap-2">
                    <button
                        onClick={() => setShowAllowModal(true)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition flex items-center gap-2 text-sm"
                    >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Allow All
                    </button>
                    <button
                        onClick={() => setShowRevokeModal(true)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition flex items-center gap-2 text-sm"
                    >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Revoke All
                    </button>
                </div>
            )}

            {/* ... Summary Stats & Categories ... */}

            {/* Confirmation Modals */}
            <ConfirmModal
                isOpen={showRevokeModal}
                onCancel={() => setShowRevokeModal(false)}
                onConfirm={revokeAll}
                title="Revoke All Consents?"
                message="Are you sure you want to revoke ALL consents? This will prevent all services from accessing your data. You can grant consent again at any time."
                confirmLabel="Revoke All"
                variant="danger"
            />

            <ConfirmModal
                isOpen={showAllowModal}
                onCancel={() => setShowAllowModal(false)}
                onConfirm={allowAll}
                title="Allow All Consents?"
                message="Are you sure you want to grant ALL consents? This will allow agents to access your financial, health, social, and location data to provide personalized services."
                confirmLabel="Allow All"
                variant="primary"
            />
        </div>
    );
}
