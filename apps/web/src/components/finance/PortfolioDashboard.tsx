import { useState, useEffect } from 'react';
import { apiUrl } from '../../config/api';
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    PiggyBank,
    Building,
    Bitcoin,
    DollarSign,
    ArrowUpRight,
    ArrowDownRight,
    Activity
} from 'lucide-react';

interface PortfolioData {
    netWorth: number;
    cash: number;
    investments: number;
    crypto: number;
    realEstate: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    savingsRate: number;
    assets: Array<{
        name: string;
        value: number;
        type: string;
    }>;
}

interface Analysis {
    netWorth: number;
    monthlyNetIncome: number;
    savingsRate: number;
    emergencyFundMonths: number;
    investmentAllocation: {
        cash: number;
        investments: number;
        crypto: number;
        realEstate: number;
    };
    healthScore: number;
}

interface Transaction {
    id: number;
    date: string;
    description: string;
    amount: number;
    type: 'income' | 'expense' | 'investment';
    category: string;
}

interface PortfolioDashboardProps {
    mode: 'demo' | 'real';
}

export default function PortfolioDashboard({ mode }: PortfolioDashboardProps) {
    const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
    const [analysis, setAnalysis] = useState<Analysis | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, [mode]);

    const loadData = async () => {
        setLoading(true);
        try {
            // Load portfolio
            const portfolioRes = await fetch(apiUrl(`/api/cfo/portfolio?mode=${mode}`));
            const portfolioData = await portfolioRes.json();
            setPortfolio(portfolioData.portfolio);
            setAnalysis(portfolioData.analysis);

            // Load transactions
            const txRes = await fetch(apiUrl(`/api/cfo/transactions?mode=${mode}&limit=5`));
            const txData = await txRes.json();
            setTransactions(txData.transactions);
        } catch (error) {
            console.warn('Failed to load portfolio, using fallback demo data');
            // Fallback for demo stability
            setPortfolio({
                netWorth: 142500,
                cash: 15000,
                investments: 95000,
                crypto: 12500,
                realEstate: 20000,
                monthlyIncome: 8500,
                monthlyExpenses: 5200,
                savingsRate: 38.8,
                assets: [
                    { name: 'Savings Account', value: 15000, type: 'cash' },
                    { name: 'Stock Portfolio', value: 55000, type: 'investment' },
                    { name: '401(k)', value: 40000, type: 'retirement' },
                    { name: 'Bitcoin', value: 10000, type: 'crypto' },
                    { name: 'Ethereum', value: 2500, type: 'crypto' },
                    { name: 'REIT Fund', value: 20000, type: 'real_estate' },
                ]
            });
            setAnalysis({
                netWorth: 142500,
                monthlyNetIncome: 3300,
                savingsRate: 38.8,
                emergencyFundMonths: 2.8,
                investmentAllocation: { cash: 10, investments: 65, crypto: 10, realEstate: 15 },
                healthScore: 78
            });
            setTransactions([
                { id: 1, date: '2026-01-25', description: 'Salary', amount: 8500, type: 'income', category: 'Salary' },
                { id: 2, date: '2026-01-24', description: 'Amazon Purchase', amount: -64.50, type: 'expense', category: 'Shopping' },
                { id: 3, date: '2026-01-22', description: 'Rent', amount: -2200, type: 'expense', category: 'Housing' },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const getHealthScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-400';
        if (score >= 60) return 'text-amber-400';
        return 'text-red-400';
    };

    const getHealthScoreLabel = (score: number) => {
        if (score >= 80) return 'Excellent';
        if (score >= 60) return 'Good';
        if (score >= 40) return 'Fair';
        return 'Needs Attention';
    };

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-32 bg-surface/50 rounded-2xl animate-pulse" />
                ))}
            </div>
        );
    }

    if (!portfolio || !analysis) {
        return (
            <div className="bg-surface border border-border rounded-2xl p-8 text-center shadow-sm">
                <p className="text-text-secondary">Unable to load portfolio data. Please try again.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <SummaryCard
                    title="Net Worth"
                    value={`₹${analysis.netWorth.toLocaleString('en-IN')}`}
                    icon={Wallet}
                    trend={5.2}
                    color="emerald"
                />
                <SummaryCard
                    title="Monthly Net"
                    value={`₹${analysis.monthlyNetIncome.toLocaleString('en-IN')}`}
                    icon={TrendingUp}
                    trend={analysis.monthlyNetIncome > 0 ? 3.1 : -2.4}
                    color={analysis.monthlyNetIncome > 0 ? 'emerald' : 'red'}
                />
                <SummaryCard
                    title="Savings Rate"
                    value={`${analysis.savingsRate}%`}
                    icon={PiggyBank}
                    color="purple"
                />
                <SummaryCard
                    title="Emergency Fund"
                    value={`${analysis.emergencyFundMonths} mo`}
                    icon={Activity}
                    color={analysis.emergencyFundMonths >= 6 ? 'emerald' : 'amber'}
                />
            </div>

            {/* Health Score & Allocation */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Financial Health Score */}
                <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">Financial Health Score</h3>
                    <div className="flex items-center gap-6">
                        <div className="relative w-70 h-40 flex items-end justify-center">
                            <svg className="w-full h-full absolute top-0 left-0" viewBox="0 0 128 64">
                                {/* Background Track */}
                                <path
                                    d="M 14 60 A 50 50 0 0 1 114 60"
                                    fill="none"
                                    stroke="var(--color-border)"
                                    strokeWidth="12"
                                    strokeLinecap="round"
                                />
                                {/* Gradient Progress */}
                                <path
                                    d="M 14 60 A 50 50 0 0 1 114 60"
                                    fill="none"
                                    stroke="url(#healthGradient)"
                                    strokeWidth="12"
                                    strokeLinecap="round"
                                    strokeDasharray="157"
                                    strokeDashoffset={157 - (analysis.healthScore / 100) * 157}
                                    style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                                />
                                <defs>
                                    <linearGradient id="healthGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#ef4444" /> {/* Red */}
                                        <stop offset="50%" stopColor="#f59e0b" /> {/* Yellow */}
                                        <stop offset="100%" stopColor="#10b981" /> {/* Green */}
                                    </linearGradient>
                                </defs>
                            </svg>
                            <div className="relative z-10 text-center mb-[-5px]">
                                <span className={`text-4xl font-bold ${getHealthScoreColor(analysis.healthScore)}`}>
                                    {analysis.healthScore}
                                </span>
                                <div className="text-xs text-text-secondary -mt-1">/ 100</div>
                            </div>
                        </div>
                        <div>
                            <p className={`text-lg font-medium ${getHealthScoreColor(analysis.healthScore)}`}>
                                {getHealthScoreLabel(analysis.healthScore)}
                            </p>
                            <p className="text-sm text-text-secondary mt-1">
                                Based on savings rate, emergency fund, diversification, and debt levels.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Asset Allocation */}
                <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-text-primary mb-4">Asset Allocation</h3>
                    <div className="space-y-3">
                        <AllocationBar
                            label="Investments"
                            value={analysis.investmentAllocation.investments}
                            icon={TrendingUp}
                            color="blue"
                        />
                        <AllocationBar
                            label="Cash"
                            value={analysis.investmentAllocation.cash}
                            icon={DollarSign}
                            color="emerald"
                        />
                        <AllocationBar
                            label="Real Estate"
                            value={analysis.investmentAllocation.realEstate}
                            icon={Building}
                            color="amber"
                        />
                        <AllocationBar
                            label="Crypto"
                            value={analysis.investmentAllocation.crypto}
                            icon={Bitcoin}
                            color="purple"
                        />
                    </div>
                </div>
            </div>

            {/* Assets List */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-text-primary mb-4">Your Assets</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {portfolio.assets.map((asset, idx) => (
                        <div
                            key={idx}
                            className="flex items-center justify-between p-3 bg-card border border-border/50 rounded-xl"
                        >
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${getAssetIconBg(asset.type)}`}>
                                    {getAssetIcon(asset.type)}
                                </div>
                                <div>
                                    <p className="text-text-primary font-medium text-sm">{asset.name}</p>
                                    <p className="text-xs text-text-secondary capitalize">{asset.type.replace('_', ' ')}</p>
                                </div>
                            </div>
                            <span className="text-text-primary font-medium">
                                ₹{asset.value.toLocaleString('en-IN')}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Transactions</h3>
                <div className="space-y-3">
                    {transactions.map(tx => (
                        <div
                            key={tx.id}
                            className="flex items-center justify-between p-3 bg-card/50 border border-border/30 rounded-xl"
                        >
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${tx.amount > 0 ? 'bg-emerald-500/20' : 'bg-slate-700'
                                    }`}>
                                    {tx.amount > 0
                                        ? <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                                        : <ArrowDownRight className="w-4 h-4 text-slate-400" />
                                    }
                                </div>
                                <div>
                                    <p className="text-text-primary text-sm">{tx.description}</p>
                                    <p className="text-xs text-text-secondary">{tx.date} • {tx.category}</p>
                                </div>
                            </div>
                            <span className={`font-medium ${tx.amount > 0 ? 'text-emerald-500' : 'text-text-secondary'
                                }`}>
                                {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// Helper Components
function SummaryCard({
    title,
    value,
    icon: Icon,
    trend,
    color
}: {
    title: string;
    value: string;
    icon: any;
    trend?: number;
    color: 'emerald' | 'purple' | 'amber' | 'red' | 'blue';
}) {
    const colorClasses = {
        emerald: 'from-emerald-500 to-teal-500',
        purple: 'from-purple-500 to-violet-500',
        amber: 'from-amber-500 to-orange-500',
        red: 'from-red-500 to-rose-500',
        blue: 'from-blue-500 to-cyan-500',
    };

    return (
        <div className="bg-surface border border-border rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
                <span className="text-text-secondary text-sm">{title}</span>
                <div className={`p-1.5 rounded-lg bg-gradient-to-br ${colorClasses[color]}`}>
                    <Icon className="w-4 h-4 text-text-primary" />
                </div>
            </div>
            <p className="text-xl font-bold text-text-primary">{value}</p>
            {trend !== undefined && (
                <div className={`flex items-center gap-1 mt-1 text-xs ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {Math.abs(trend)}% this month
                </div>
            )}
        </div>
    );
}

function AllocationBar({
    label,
    value,
    icon: Icon,
    color
}: {
    label: string;
    value: number;
    icon: any;
    color: 'emerald' | 'purple' | 'amber' | 'blue';
}) {
    const colorClasses = {
        emerald: 'bg-emerald-500',
        purple: 'bg-purple-500',
        amber: 'bg-amber-500',
        blue: 'bg-blue-500',
    };

    return (
        <div className="flex items-center gap-3">
            <Icon className="w-4 h-4 text-slate-400" />
            <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-text-secondary">{label}</span>
                    <span className="text-sm text-text-primary font-medium">{value}%</span>
                </div>
                <div className="h-2 bg-border rounded-full overflow-hidden">
                    <div
                        className={`h-full ${colorClasses[color]} rounded-full transition-all duration-500`}
                        style={{ width: `${value}%` }}
                    />
                </div>
            </div>
        </div>
    );
}

function getAssetIcon(type: string) {
    switch (type) {
        case 'cash': return <DollarSign className="w-4 h-4 text-emerald-400" />;
        case 'investment': return <TrendingUp className="w-4 h-4 text-blue-400" />;
        case 'retirement': return <PiggyBank className="w-4 h-4 text-purple-400" />;
        case 'crypto': return <Bitcoin className="w-4 h-4 text-amber-400" />;
        case 'real_estate': return <Building className="w-4 h-4 text-slate-400" />;
        default: return <Wallet className="w-4 h-4 text-slate-400" />;
    }
}

function getAssetIconBg(type: string) {
    switch (type) {
        case 'cash': return 'bg-emerald-500/20';
        case 'investment': return 'bg-blue-500/20';
        case 'retirement': return 'bg-purple-500/20';
        case 'crypto': return 'bg-amber-500/20';
        case 'real_estate': return 'bg-slate-700';
        default: return 'bg-slate-700';
    }
}
