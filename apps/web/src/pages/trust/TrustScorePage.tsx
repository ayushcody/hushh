import { useState } from 'react';
import { Link } from 'react-router-dom';

interface TrustFactor {
    id: string;
    name: string;
    icon: string;
    points: number;
    maxPoints: number;
    status: 'complete' | 'partial' | 'incomplete';
    description: string;
}

const trustFactors: TrustFactor[] = [
    {
        id: 'email',
        name: 'Email Verified',
        icon: '📧',
        points: 50,
        maxPoints: 50,
        status: 'complete',
        description: 'Your email address is verified'
    },
    {
        id: '2fa',
        name: '2FA Enabled',
        icon: '🔐',
        points: 100,
        maxPoints: 100,
        status: 'complete',
        description: 'Two-factor authentication active'
    },
    {
        id: 'encryption',
        name: 'Data Encrypted',
        icon: '🛡️',
        points: 200,
        maxPoints: 200,
        status: 'complete',
        description: 'All vault data is AES-256 encrypted'
    },
    {
        id: 'consent',
        name: 'Consent Audit',
        icon: '✅',
        points: 150,
        maxPoints: 150,
        status: 'complete',
        description: 'All data shares are consent-logged'
    },
    {
        id: 'breaches',
        name: 'No Breaches',
        icon: '🚫',
        points: 100,
        maxPoints: 100,
        status: 'complete',
        description: 'No data breaches detected'
    },
    {
        id: 'shares',
        name: 'Active Shares',
        icon: '📤',
        points: 75,
        maxPoints: 100,
        status: 'partial',
        description: '3 active data shares (-25 pts)'
    },
    {
        id: 'profile',
        name: 'Profile Complete',
        icon: '👤',
        points: 80,
        maxPoints: 100,
        status: 'partial',
        description: '80% profile completion'
    },
    {
        id: 'recovery',
        name: 'Recovery Setup',
        icon: '🔄',
        points: 0,
        maxPoints: 100,
        status: 'incomplete',
        description: 'Set up account recovery'
    }
];

const levels = [
    { name: 'Bronze', minScore: 0, maxScore: 300, color: '#CD7F32', icon: '🥉' },
    { name: 'Silver', minScore: 300, maxScore: 500, color: '#C0C0C0', icon: '🥈' },
    { name: 'Gold', minScore: 500, maxScore: 700, color: '#FFD700', icon: '🥇' },
    { name: 'Platinum', minScore: 700, maxScore: 850, color: '#E5E4E2', icon: '💎' },
    { name: 'Diamond', minScore: 850, maxScore: 1000, color: '#B9F2FF', icon: '👑' }
];

export default function TrustScorePage() {
    const [factors] = useState(trustFactors);

    const totalScore = factors.reduce((sum, f) => sum + f.points, 0);
    const maxScore = factors.reduce((sum, f) => sum + f.maxPoints, 0);
    const scorePercent = Math.round((totalScore / maxScore) * 100);

    const currentLevel = levels.find(l => totalScore >= l.minScore && totalScore < l.maxScore) || levels[levels.length - 1];
    const nextLevel = levels[levels.indexOf(currentLevel) + 1];
    const pointsToNext = nextLevel ? nextLevel.minScore - totalScore : 0;

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-3xl font-bold text-text-primary">⭐ Your Trust Score</h1>
                <p className="text-text-secondary mt-2">
                    Your data health and security rating
                </p>
            </div>

            {/* Main Score Card */}
            <div className="bg-surface border border-border rounded-3xl p-8 text-center relative overflow-hidden">
                {/* Background accent */}
                <div className="absolute inset-0 bg-[var(--color-interactive-muted)]/30" />

                <div className="relative">
                    {/* Level Badge */}
                    <div className="inline-flex items-center gap-2 bg-surface border border-slate-700 px-4 py-2 rounded-full mb-6">
                        <span className="text-2xl">{currentLevel.icon}</span>
                        <span className="font-semibold" style={{ color: currentLevel.color }}>
                            {currentLevel.name} Level
                        </span>
                    </div>

                    {/* Score */}
                    <div className="mb-6">
                        <p className="text-7xl font-bold text-text-primary mb-2">{totalScore}</p>
                        <p className="text-text-secondary">of {maxScore} possible points</p>
                    </div>

                    {/* Progress Ring */}
                    <div className="relative w-48 h-48 mx-auto mb-6">
                        <svg className="w-48 h-48 transform -rotate-90">
                            <circle
                                cx="96"
                                cy="96"
                                r="88"
                                fill="none"
                                stroke="#1E293B"
                                strokeWidth="12"
                            />
                            <circle
                                cx="96"
                                cy="96"
                                r="88"
                                fill="none"
                                stroke="url(#scoreGradient)"
                                strokeWidth="12"
                                strokeLinecap="round"
                                strokeDasharray={`${scorePercent * 5.53} 553`}
                            />
                            <defs>
                                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#10B981" />
                                    <stop offset="100%" stopColor="#8B5CF6" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-4xl font-bold text-text-primary">{scorePercent}%</span>
                        </div>
                    </div>

                    {/* Next Level */}
                    {nextLevel && (
                        <div className="bg-surface/50 rounded-xl p-4 inline-block">
                            <p className="text-sm text-text-secondary">
                                <span className="text-emerald-400 font-semibold">{pointsToNext} points</span> to {nextLevel.icon} {nextLevel.name}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Level Progress */}
            <div className="bg-[#0F172A] border border-border rounded-xl p-6">
                <h2 className="text-lg font-semibold text-text-primary mb-4">Level Progress</h2>
                <div className="flex items-center gap-2">
                    {levels.map((level, idx) => {
                        const isActive = level.name === currentLevel.name;
                        const isPast = levels.indexOf(level) < levels.indexOf(currentLevel);
                        return (
                            <div key={level.name} className="flex-1 flex items-center">
                                <div className={`flex-1 h-2 rounded-full transition ${isPast ? 'bg-emerald-500' :
                                    isActive ? 'bg-emerald-500/50' :
                                        'bg-surface'
                                    }`} />
                                {idx < levels.length - 1 && (
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg mx-1 ${isPast || isActive ? 'bg-emerald-500/20' : 'bg-surface'
                                        }`}>
                                        {level.icon}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-lg bg-surface">
                        👑
                    </div>
                </div>
                <div className="flex justify-between mt-2">
                    {levels.map(level => (
                        <span key={level.name} className="text-xs text-text-secondary">{level.name}</span>
                    ))}
                </div>
            </div>

            {/* Trust Factors */}
            <div className="bg-[#0F172A] border border-border rounded-xl p-6">
                <h2 className="text-lg font-semibold text-text-primary mb-4">Trust Factors</h2>
                <div className="space-y-3">
                    {factors.map(factor => (
                        <div
                            key={factor.id}
                            className={`flex items-center justify-between p-4 rounded-xl border transition ${factor.status === 'complete' ? 'bg-emerald-500/5 border-emerald-500/20' :
                                factor.status === 'partial' ? 'bg-amber-500/5 border-amber-500/20' :
                                    'bg-card border-border'
                                }`}
                        >
                            <div className="flex items-center gap-4">
                                <span className="text-2xl">{factor.icon}</span>
                                <div>
                                    <p className="font-medium text-text-primary">{factor.name}</p>
                                    <p className="text-xs text-text-secondary">{factor.description}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className={`font-bold ${factor.status === 'complete' ? 'text-emerald-400' :
                                    factor.status === 'partial' ? 'text-amber-400' :
                                        'text-text-secondary'
                                    }`}>
                                    +{factor.points}
                                </p>
                                <p className="text-xs text-slate-600">/{factor.maxPoints} pts</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Improve Score CTA */}
            <div className="bg-[var(--color-interactive-muted)]/30 border border-[var(--color-interactive)]/20 rounded-xl p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="text-4xl">🚀</span>
                        <div>
                            <p className="text-text-primary font-semibold">Improve Your Score</p>
                            <p className="text-sm text-text-secondary">
                                Complete recovery setup to earn +100 points
                            </p>
                        </div>
                    </div>
                    <button className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-lg font-medium transition">
                        Set Up Now
                    </button>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-center gap-4">
                <Link to="/creator" className="text-blue-400 hover:text-blue-300 text-sm">
                    ← Back to Creator Dashboard
                </Link>
                <Link to="/vault" className="text-purple-400 hover:text-purple-300 text-sm">
                    View Data Vault →
                </Link>
            </div>
        </div>
    );
}
