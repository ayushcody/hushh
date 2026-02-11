import React from 'react';
import { TrendingUp, TrendingDown, Wallet, Target, AlertTriangle } from 'lucide-react';
import './DashboardWidgets.css';

interface BudgetMeterProps {
    spent: number;
    limit: number;
    currency?: string;
}

export const BudgetMeter: React.FC<BudgetMeterProps> = ({ spent, limit, currency = '₹' }) => {
    const percentage = Math.min((spent / limit) * 100, 100);
    const remaining = limit - spent;
    const isWarning = percentage > 75;
    const isDanger = percentage > 90;

    const getColor = () => {
        if (isDanger) return '#ef4444';
        if (isWarning) return '#f59e0b';
        return '#10b981';
    };

    return (
        <div className="widget budget-meter">
            <div className="widget-header">
                <div className="widget-icon" style={{ background: `linear-gradient(135deg, ${getColor()}, ${getColor()}80)` }}>
                    <Target className="w-5 h-5" />
                </div>
                <h3>Budget Health</h3>
                {isWarning && <AlertTriangle className="w-4 h-4 text-amber-400" />}
            </div>

            <div className="budget-semi-circle">
                <svg viewBox="0 0 100 55" className="progress-gauge">
                    <path
                        className="gauge-bg"
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        strokeWidth="8"
                        strokeLinecap="round"
                    />
                    <path
                        className="gauge-fill"
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        strokeWidth="8"
                        strokeLinecap="round"
                        style={{
                            strokeDasharray: '125.6',
                            strokeDashoffset: 125.6 - (percentage / 100) * 125.6,
                            stroke: getColor()
                        }}
                    />
                </svg>
                <div className="gauge-content">
                    <span className="budget-percentage">{Math.round(percentage)}%</span>
                    <span className="budget-label">Spent</span>
                </div>
            </div>

            <div className="budget-details">
                <div className="budget-row">
                    <span>Spent</span>
                    <span className="budget-value">{currency}{spent.toLocaleString()}</span>
                </div>
                <div className="budget-row">
                    <span>Limit</span>
                    <span className="budget-value">{currency}{limit.toLocaleString()}</span>
                </div>
                <div className="budget-row remaining">
                    <span>Remaining</span>
                    <span className="budget-value" style={{ color: getColor() }}>
                        {currency}{remaining.toLocaleString()}
                    </span>
                </div>
            </div>
        </div>
    );
};

interface NetWorthCardProps {
    total: number;
    change: number;
    currency?: string;
}

export const NetWorthCard: React.FC<NetWorthCardProps> = ({ total, change, currency = '₹' }) => {
    const isPositive = change >= 0;

    return (
        <div className="widget net-worth-card">
            <div className="widget-header">
                <div className="widget-icon gradient-purple">
                    <Wallet className="w-5 h-5" />
                </div>
                <h3>Net Worth</h3>
            </div>

            <div className="net-worth-value">
                <span className="currency">{currency}</span>
                <span className="amount">{total.toLocaleString()}</span>
            </div>

            <div className={`net-worth-change ${isPositive ? 'positive' : 'negative'}`}>
                {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span>{isPositive ? '+' : ''}{change}% this month</span>
            </div>
        </div>
    );
};

interface SpendingCategory {
    name: string;
    amount: number;
    color: string;
    icon: string;
}

interface SpendingBreakdownProps {
    categories: SpendingCategory[];
    total: number;
    currency?: string;
}

export const SpendingBreakdown: React.FC<SpendingBreakdownProps> = ({ categories, total, currency = '₹' }) => {
    return (
        <div className="widget spending-breakdown">
            <div className="widget-header">
                <h3>Spending Breakdown</h3>
                <span className="widget-period">This Month</span>
            </div>

            <div className="spending-bar">
                {categories.map((cat, idx) => (
                    <div
                        key={idx}
                        className="spending-segment"
                        style={{
                            width: `${(cat.amount / total) * 100}%`,
                            background: cat.color
                        }}
                        title={`${cat.name}: ${currency}${cat.amount.toLocaleString()}`}
                    />
                ))}
            </div>

            <div className="spending-legend">
                {categories.map((cat, idx) => (
                    <div key={idx} className="spending-item">
                        <div className="spending-item-header">
                            <span className="spending-icon">{cat.icon}</span>
                            <span className="spending-name">{cat.name}</span>
                        </div>
                        <span className="spending-amount">{currency}{cat.amount.toLocaleString()}</span>
                    </div>
                ))}
            </div>

            <div className="spending-total">
                <span>Total</span>
                <span className="total-value">{currency}{total.toLocaleString()}</span>
            </div>
        </div>
    );
};

interface QuickStatsProps {
    stats: Array<{
        label: string;
        value: string;
        change?: number;
        icon: React.ReactNode;
        color: string;
    }>;
}

export const QuickStats: React.FC<QuickStatsProps> = ({ stats }) => {
    return (
        <div className="quick-stats-grid">
            {stats.map((stat, idx) => (
                <div key={idx} className="quick-stat-card">
                    <div className="stat-icon" style={{ background: stat.color }}>
                        {stat.icon}
                    </div>
                    <div className="stat-info">
                        <span className="stat-value">{stat.value}</span>
                        <span className="stat-label">{stat.label}</span>
                    </div>
                    {stat.change !== undefined && (
                        <span className={`stat-change ${stat.change >= 0 ? 'positive' : 'negative'}`}>
                            {stat.change >= 0 ? '+' : ''}{stat.change}%
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
};

interface RecentActivityItem {
    id: string;
    type: 'payment' | 'approval' | 'budget' | 'alert';
    title: string;
    description: string;
    time: string;
    amount?: number;
}

interface RecentActivityProps {
    items: RecentActivityItem[];
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ items }) => {
    const getTypeIcon = (type: RecentActivityItem['type']) => {
        switch (type) {
            case 'payment': return '💳';
            case 'approval': return '✅';
            case 'budget': return '📊';
            case 'alert': return '⚠️';
        }
    };

    const getTypeColor = (type: RecentActivityItem['type']) => {
        switch (type) {
            case 'payment': return 'rgba(139, 92, 246, 0.2)';
            case 'approval': return 'rgba(16, 185, 129, 0.2)';
            case 'budget': return 'rgba(59, 130, 246, 0.2)';
            case 'alert': return 'rgba(245, 158, 11, 0.2)';
        }
    };

    return (
        <div className="widget recent-activity">
            <div className="widget-header">
                <h3>Recent Activity</h3>
            </div>

            <div className="activity-list">
                {items.map((item) => (
                    <div key={item.id} className="activity-item">
                        <div
                            className="activity-icon"
                            style={{ background: getTypeColor(item.type) }}
                        >
                            {getTypeIcon(item.type)}
                        </div>
                        <div className="activity-content">
                            <span className="activity-title">{item.title}</span>
                            <span className="activity-desc">{item.description}</span>
                        </div>
                        <div className="activity-meta">
                            {item.amount && (
                                <span className="activity-amount">${item.amount.toLocaleString()}</span>
                            )}
                            <span className="activity-time">{item.time}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
