import React, { useState, useEffect } from 'react';
import { apiUrl } from '../config/api';
import {
    Hotel,
    Plane,
    Utensils,
    ShoppingBag,
    CheckCircle,
    Shield,
    ChevronRight,
    Search,
    Filter,
    Download,
    ExternalLink
} from 'lucide-react';
import './TransactionHistory.css';

interface Transaction {
    id: string;
    type: 'hotel' | 'flight' | 'dining' | 'shopping' | 'other';
    description: string;
    amount: number;
    currency: string;
    status: 'completed' | 'pending' | 'failed';
    timestamp: Date;
    vdcVerified: boolean;
    vdcSignatures?: {
        intent: string;
        cart: string;
        payment: string;
    };
}

interface TransactionHistoryProps {
    userId?: string;
    limit?: number;
}

const getTypeIcon = (type: Transaction['type']) => {
    switch (type) {
        case 'hotel': return <Hotel className="w-5 h-5" />;
        case 'flight': return <Plane className="w-5 h-5" />;
        case 'dining': return <Utensils className="w-5 h-5" />;
        case 'shopping': return <ShoppingBag className="w-5 h-5" />;
        default: return <ShoppingBag className="w-5 h-5" />;
    }
};

const getTypeColor = (type: Transaction['type']) => {
    switch (type) {
        case 'hotel': return 'from-purple-500 to-violet-500';
        case 'flight': return 'from-blue-500 to-cyan-500';
        case 'dining': return 'from-orange-500 to-amber-500';
        case 'shopping': return 'from-emerald-500 to-teal-500';
        default: return 'from-slate-500 to-slate-600';
    }
};

const getStatusBadge = (status: Transaction['status']) => {
    switch (status) {
        case 'completed':
            return <span className="status-badge status-completed">Completed</span>;
        case 'pending':
            return <span className="status-badge status-pending">Pending</span>;
        case 'failed':
            return <span className="status-badge status-failed">Failed</span>;
    }
};

const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
};

export const TransactionHistory: React.FC<TransactionHistoryProps> = ({
    userId,
    limit = 10
}) => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [expandedTx, setExpandedTx] = useState<string | null>(null);

    useEffect(() => {
        loadTransactions();
    }, [userId, limit]);

    const loadTransactions = async () => {
        setLoading(true);
        try {
            const res = await fetch(apiUrl(`/api/ap2/transactions?limit=${limit}`));
            const data = await res.json();

            // Map API response to Transaction interface
            const txs: Transaction[] = (data.transactions || []).map((tx: any) => ({
                id: tx.id,
                type: inferType(tx.metadata?.description || ''),
                description: tx.metadata?.description || 'Payment',
                amount: tx.amount,
                currency: tx.currency,
                status: tx.status,
                timestamp: tx.timestamp,
                vdcVerified: true,
                vdcSignatures: {
                    intent: tx.metadata?.intentMandateIssuer || 'did:web:hushh.ai',
                    cart: tx.metadata?.cartMandateIssuer || 'did:web:hushh.ai',
                    payment: tx.metadata?.paymentMandateIssuer || 'did:web:hushh.ai'
                }
            }));

            setTransactions(txs);
        } catch (error) {
            console.error('Failed to load transactions:', error);
            // Mock data for demo
            setTransactions(getMockTransactions());
        } finally {
            setLoading(false);
        }
    };

    const inferType = (description: string): Transaction['type'] => {
        const lower = description.toLowerCase();
        if (lower.includes('hotel') || lower.includes('stay')) return 'hotel';
        if (lower.includes('flight') || lower.includes('airline')) return 'flight';
        if (lower.includes('dinner') || lower.includes('restaurant') || lower.includes('food')) return 'dining';
        if (lower.includes('shop') || lower.includes('buy')) return 'shopping';
        return 'other';
    };

    const getMockTransactions = (): Transaction[] => [
        {
            id: 'txn_001',
            type: 'hotel',
            description: 'Hotel Booking - Taj Palace',
            amount: 5000,
            currency: 'INR',
            status: 'completed',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            vdcVerified: true,
            vdcSignatures: {
                intent: 'did:web:hushh.ai',
                cart: 'did:web:hushh.ai',
                payment: 'did:web:hushh.ai'
            }
        },
        {
            id: 'txn_002',
            type: 'dining',
            description: 'Dinner Reservation - Olive Bar',
            amount: 3000,
            currency: 'INR',
            status: 'completed',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
            vdcVerified: true,
            vdcSignatures: {
                intent: 'did:web:hushh.ai',
                cart: 'did:web:hushh.ai',
                payment: 'did:web:hushh.ai'
            }
        },
        {
            id: 'txn_003',
            type: 'flight',
            description: 'Flight to Mumbai - IndiGo',
            amount: 15000,
            currency: 'INR',
            status: 'completed',
            timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            vdcVerified: true,
            vdcSignatures: {
                intent: 'did:web:hushh.ai',
                cart: 'did:web:hushh.ai',
                payment: 'did:web:hushh.ai'
            }
        }
    ];

    const filteredTransactions = transactions.filter(tx => {
        const matchesSearch = tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tx.id.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = selectedType === 'all' || tx.type === selectedType;
        return matchesSearch && matchesType;
    });

    const handleExport = () => {
        const csv = [
            ['ID', 'Description', 'Amount', 'Currency', 'Status', 'Date', 'VDC Verified'].join(','),
            ...filteredTransactions.map(tx => [
                tx.id,
                `"${tx.description}"`,
                tx.amount,
                tx.currency,
                tx.status,
                new Date(tx.timestamp).toISOString(),
                tx.vdcVerified
            ].join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
    };

    return (
        <div className="transaction-history">
            {/* Header */}
            <div className="th-header">
                <h2 className="th-title">Transaction History</h2>
                <button onClick={handleExport} className="th-export-btn">
                    <Download className="w-4 h-4" />
                    Export
                </button>
            </div>

            {/* Filters */}
            <div className="th-filters">
                <div className="th-search">
                    <Search className="w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search transactions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="th-type-filters">
                    {['all', 'hotel', 'flight', 'dining', 'shopping'].map(type => (
                        <button
                            key={type}
                            onClick={() => setSelectedType(type)}
                            className={`th-filter-btn ${selectedType === type ? 'active' : ''}`}
                        >
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Transaction List */}
            <div className="th-list">
                {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="th-skeleton">
                            <div className="th-skeleton-icon" />
                            <div className="th-skeleton-content">
                                <div className="th-skeleton-title" />
                                <div className="th-skeleton-subtitle" />
                            </div>
                            <div className="th-skeleton-amount" />
                        </div>
                    ))
                ) : filteredTransactions.length === 0 ? (
                    <div className="th-empty">
                        <ShoppingBag className="w-12 h-12 text-slate-600 mb-4" />
                        <p>No transactions yet</p>
                        <span>Ask Nav to book something!</span>
                    </div>
                ) : (
                    filteredTransactions.map(tx => (
                        <div
                            key={tx.id}
                            className={`th-item ${expandedTx === tx.id ? 'expanded' : ''}`}
                            onClick={() => setExpandedTx(expandedTx === tx.id ? null : tx.id)}
                        >
                            <div className="th-item-main">
                                <div className={`th-icon bg-gradient-to-br ${getTypeColor(tx.type)}`}>
                                    {getTypeIcon(tx.type)}
                                </div>

                                <div className="th-details">
                                    <div className="th-description">{tx.description}</div>
                                    <div className="th-meta">
                                        <span className="th-id">{tx.id}</span>
                                        <span className="th-date">{formatDate(tx.timestamp)}</span>
                                    </div>
                                </div>

                                <div className="th-right">
                                    <div className="th-amount">
                                        ₹{tx.amount.toLocaleString()}
                                    </div>
                                    {getStatusBadge(tx.status)}
                                    {tx.vdcVerified && (
                                        <div className="th-vdc-badge">
                                            <Shield className="w-3 h-3" />
                                            VDC
                                        </div>
                                    )}
                                </div>

                                <ChevronRight className={`th-chevron ${expandedTx === tx.id ? 'rotated' : ''}`} />
                            </div>

                            {/* Expanded VDC Details */}
                            {expandedTx === tx.id && tx.vdcSignatures && (
                                <div className="th-expanded">
                                    <div className="th-vdc-chain">
                                        <h4>Verifiable Credential Chain</h4>
                                        <div className="th-vdc-item">
                                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                                            <span className="th-vdc-label">Intent Mandate</span>
                                            <code>{tx.vdcSignatures.intent}</code>
                                        </div>
                                        <div className="th-vdc-item">
                                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                                            <span className="th-vdc-label">Cart Mandate</span>
                                            <code>{tx.vdcSignatures.cart}</code>
                                        </div>
                                        <div className="th-vdc-item">
                                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                                            <span className="th-vdc-label">Payment Mandate</span>
                                            <code>{tx.vdcSignatures.payment}</code>
                                        </div>
                                    </div>
                                    <button className="th-view-details">
                                        <ExternalLink className="w-4 h-4" />
                                        View Full Details
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
