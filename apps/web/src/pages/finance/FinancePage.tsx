import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { useDataMode } from '../../context/DataModeContext';
import { AgentChatInterface } from '../../components/AgentChatInterface';
import { createConversation, getOrCreateUserId, listConversations } from '../../services/chatService';
import PortfolioDashboard from '../../components/finance/PortfolioDashboard';
import { apiUrl } from '../../config/api';
import {
    TrendingUp,
    Wallet,
    Target,
    Lightbulb,
    RefreshCw,
    ChevronRight,
    AlertTriangle,
    CheckCircle,
    Info,
    Minus,
    Zap,
    ArrowUpRight
} from 'lucide-react';
import './FinancePage.css';

interface Insight {
    type: 'warning' | 'success' | 'info' | 'opportunity';
    message: string;
}

interface Goal {
    name: string;
    target: number;
    current: number;
    deadline?: string;
}

// Animation Variants
const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08, delayChildren: 0.1 }
    }
};

export default function FinancePage() {
    const { mode } = useDataMode();
    const [userId] = useState(() => getOrCreateUserId());
    const [activeTab, setActiveTab] = useState<'dashboard' | 'goals'>('dashboard');
    const [insights, setInsights] = useState<Insight[]>([]);
    const [goals, setGoals] = useState<Goal[]>([]);
    const [loading, setLoading] = useState(true);
    const [threads, setThreads] = useState<Array<{ id: string; title: string; updated_at?: string }>>([]);
    const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
    const [consents, setConsents] = useState<Record<string, boolean>>({});
    const [isKaiOpen, setIsKaiOpen] = useState(false);
    const [isKaiMinimizing, setIsKaiMinimizing] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [buttonRect, setButtonRect] = useState({ x: 0, y: 0, width: 0, height: 0 });
    const heroRef = useRef(null);
    const isHeroInView = useInView(heroRef, { once: true });

    // Genie animation config
    const genieTransition = {
        duration: 0.45,
        ease: [0.4, 0.0, 0.2, 1] as const,
    };

    useEffect(() => {
        loadFinanceData();
    }, [mode]);

    useEffect(() => {
        loadThreads();
        loadConsents();
    }, []);

    const loadFinanceData = async () => {
        setLoading(true);
        try {
            const insightsRes = await fetch(apiUrl(`/api/cfo/insights?mode=${mode}`));
            const insightsData = await insightsRes.json();
            setInsights(parseInsights(insightsData.insights));

            const goalsRes = await fetch(apiUrl(`/api/cfo/goals?mode=${mode}`));
            const goalsData = await goalsRes.json();
            setGoals(goalsData.goals || []);
        } catch (error) {
            console.error('Failed to load finance data:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadThreads = async () => {
        const list = await listConversations(userId);
        const financeThreads = list.filter(t => t.owner_agent === 'Kai' || t.section === 'finance');
        setThreads(financeThreads.map(t => ({ id: t.id, title: t.title, updated_at: t.updated_at })));
        if (financeThreads.length > 0) {
            setActiveThreadId(financeThreads[0].id);
        }
    };

    const handleNewThread = async () => {
        const created = await createConversation(userId, 'Finance Thread', { section: 'finance', ownerAgent: 'Kai' });
        if (created) {
            setThreads(prev => [{ id: created.id, title: created.title, updated_at: created.updated_at }, ...prev]);
            setActiveThreadId(created.id);
        }
    };

    const loadConsents = async () => {
        try {
            const res = await fetch(apiUrl('/api/consents'));
            const data = await res.json();
            const consentMap: Record<string, boolean> = {};
            data.consents?.forEach((c: { brand_name: string; status: string }) => {
                consentMap[c.brand_name] = c.status === 'approved';
            });
            setConsents(consentMap);
        } catch (error) {
            console.error('Failed to load consents:', error);
        }
    };

    const handleSendMessage = async (message: string) => {
        let threadId = activeThreadId;
        if (!threadId) {
            const created = await createConversation(userId, 'Finance Chat', { section: 'finance', ownerAgent: 'Kai' });
            if (created) {
                threadId = created.id;
                setActiveThreadId(created.id);
                setThreads(prev => [{ id: created.id, title: created.title, updated_at: created.updated_at }, ...prev]);
            } else {
                console.error('Failed to create conversation');
                return;
            }
        }
    };

    const openKaiWorkspace = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setButtonRect({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                width: rect.width,
                height: rect.height,
            });
        }
        setIsKaiOpen(true);
    };

    const minimizeKaiWorkspace = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setButtonRect({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                width: rect.width,
                height: rect.height,
            });
        }
        setIsKaiMinimizing(true);
    };

    const handleAnimationComplete = () => {
        if (isKaiMinimizing) {
            setIsKaiOpen(false);
        }
    };

    const parseInsights = (rawInsights: string[]): Insight[] => {
        return (rawInsights || []).map(msg => {
            let type: Insight['type'] = 'info';
            if (msg.toLowerCase().includes('warning') || msg.toLowerCase().includes('alert') || msg.toLowerCase().includes('overspend')) {
                type = 'warning';
            } else if (msg.toLowerCase().includes('saved') || msg.toLowerCase().includes('success') || msg.toLowerCase().includes('great')) {
                type = 'success';
            } else if (msg.toLowerCase().includes('opportunity') || msg.toLowerCase().includes('consider') || msg.toLowerCase().includes('could')) {
                type = 'opportunity';
            }
            return { type, message: msg };
        });
    };

    const getInsightIcon = (type: Insight['type']) => {
        switch (type) {
            case 'warning': return <AlertTriangle className="w-4 h-4" />;
            case 'success': return <CheckCircle className="w-4 h-4" />;
            case 'opportunity': return <Zap className="w-4 h-4" />;
            default: return <Info className="w-4 h-4" />;
        }
    };

    const quickActions = [
        { label: 'Can I afford this purchase?', query: 'Can I afford a ₹500 purchase right now?' },
        { label: 'Best time to buy?', query: 'Should I buy this now or wait for a sale?' },
        { label: 'Sell my old device', query: 'Help me sell my old iPhone to fund a new purchase' },
        { label: 'Negotiate a better deal', query: 'Give me negotiation tips for this purchase' },
        { label: 'Subscription audit', query: 'Which subscriptions should I cancel?' },
    ];

    return (
        <div className="finance-page">
            {/* Animated Background */}
            <div className="finance-bg">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="grid-overlay" />
            </div>

            {/* Hero Section */}
            <motion.section
                className="finance-hero"
                ref={heroRef}
                initial="hidden"
                animate={isHeroInView ? "visible" : "hidden"}
                variants={staggerContainer}
            >
                <motion.div className="hero-header" variants={fadeInUp}>
                    <div className="hero-title-block">
                        <div className="hero-avatar">
                            <img src="/kai-logo.png" alt="Kai" />
                        </div>
                        <div className="hero-text">
                            <h1>
                                <span className="gradient-text">Kai</span>: Your Optimization Agent
                            </h1>
                            <p>Hustler energy • Buy/Sell/Negotiate • Best outcomes, least risk</p>
                        </div>
                        <span className="mode-badge">
                            <span className={`w-2 h-2 rounded-full ${mode === 'demo' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                            {mode === 'demo' ? 'Demo Data' : 'Live Data'}
                        </span>
                    </div>
                    <motion.button
                        onClick={loadFinanceData}
                        className={`refresh-btn ${loading ? 'loading' : ''}`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <RefreshCw className="w-5 h-5" />
                    </motion.button>
                </motion.div>
            </motion.section>

            {/* Tabs */}
            <motion.section
                className="finance-tabs"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <div className="tabs-container">
                    {[
                        { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
                        { id: 'goals', label: 'Goals', icon: Target },
                    ].map(tab => (
                        <motion.button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <tab.icon className="w-4 h-4" />
                            {tab.label}
                        </motion.button>
                    ))}
                </div>
            </motion.section>

            {/* Main Content */}
            <section className="finance-content">
                <div className="content-grid">
                    {/* Left Column */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <AnimatePresence mode="wait">
                            {activeTab === 'dashboard' && (
                                <motion.div
                                    key="dashboard"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <PortfolioDashboard mode={mode} />
                                </motion.div>
                            )}

                            {activeTab === 'goals' && (
                                <motion.div
                                    key="goals"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                    className="glass-card"
                                >
                                    <div className="card-header">
                                        <div className="icon emerald">
                                            <Target className="w-5 h-5" />
                                        </div>
                                        <h3>Financial Goals</h3>
                                    </div>

                                    {goals.length === 0 ? (
                                        <div className="empty-state">
                                            No goals set yet. Ask Kai to help you create financial goals!
                                        </div>
                                    ) : (
                                        <motion.div
                                            className="goals-list"
                                            variants={staggerContainer}
                                            initial="hidden"
                                            animate="visible"
                                        >
                                            {goals.map((goal, idx) => (
                                                <motion.div
                                                    key={idx}
                                                    className="goal-card"
                                                    variants={fadeInUp}
                                                >
                                                    <div className="goal-header">
                                                        <span className="goal-name">{goal.name}</span>
                                                        {goal.deadline && (
                                                            <span className="goal-deadline">
                                                                Target: {goal.deadline}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="goal-progress-bar">
                                                        <motion.div
                                                            className="goal-progress-fill"
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${Math.min(100, (goal.current / goal.target) * 100)}%` }}
                                                            transition={{ duration: 0.8, delay: idx * 0.1 }}
                                                        />
                                                    </div>
                                                    <div className="goal-stats">
                                                        <span className="goal-amount">
                                                            ₹{goal.current.toLocaleString('en-IN')} / ₹{goal.target.toLocaleString('en-IN')}
                                                        </span>
                                                        <span className="goal-percentage">
                                                            {Math.round((goal.current / goal.target) * 100)}%
                                                        </span>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </motion.div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    {/* Right Column - Insights & Quick Actions */}
                    <motion.div
                        className="space-y-6"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        {/* Insights Card */}
                        <div className="glass-card">
                            <div className="card-header">
                                <div className="icon amber">
                                    <Lightbulb className="w-5 h-5" />
                                </div>
                                <h3>Insights</h3>
                            </div>

                            {loading ? (
                                <div className="space-y-3">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="skeleton h-16" />
                                    ))}
                                </div>
                            ) : insights.length === 0 ? (
                                <div className="empty-state">
                                    No insights available. Connect your accounts to get personalized insights.
                                </div>
                            ) : (
                                <motion.div
                                    className="insights-list"
                                    variants={staggerContainer}
                                    initial="hidden"
                                    animate="visible"
                                >
                                    {insights.map((insight, idx) => (
                                        <motion.div
                                            key={idx}
                                            className={`insight-card ${insight.type}`}
                                            variants={fadeInUp}
                                            whileHover={{ x: 4 }}
                                        >
                                            <div className="insight-icon">
                                                {getInsightIcon(insight.type)}
                                            </div>
                                            <p className="insight-message">{insight.message}</p>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </div>

                        {/* Quick Actions Card */}
                        <div className="glass-card">
                            <div className="card-header">
                                <div className="icon blue">
                                    <Zap className="w-5 h-5" />
                                </div>
                                <h3>Quick Actions</h3>
                            </div>
                            <div className="quick-actions">
                                {quickActions.map((action, idx) => (
                                    <motion.button
                                        key={idx}
                                        onClick={() => {
                                            setActiveTab('dashboard');
                                            openKaiWorkspace();
                                        }}
                                        className="quick-action-btn"
                                        whileHover={{ x: 4 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        {action.label}
                                        <ChevronRight className="w-4 h-4" />
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Kai Ribbon Button */}
            <motion.button
                ref={buttonRef}
                onClick={openKaiWorkspace}
                className="kai-ribbon-btn"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
            >
                <img src="/kai-logo.png" alt="Kai" />
                <span>Chat with Kai</span>
            </motion.button>

            {/* Kai Workspace Modal */}
            <AnimatePresence onExitComplete={() => setIsKaiMinimizing(false)}>
                {isKaiOpen && (
                    <div className="kai-modal-overlay">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="kai-modal-backdrop"
                            onClick={minimizeKaiWorkspace}
                        />
                        <motion.div
                            initial={{
                                x: buttonRect.x - window.innerWidth / 2,
                                y: buttonRect.y - window.innerHeight / 2,
                                scaleX: 0.1,
                                scaleY: 0.05,
                                opacity: 0,
                                borderRadius: 50,
                            }}
                            animate={isKaiMinimizing ? {
                                x: buttonRect.x - window.innerWidth / 2,
                                y: buttonRect.y - window.innerHeight / 2,
                                scaleX: 0.1,
                                scaleY: 0.05,
                                opacity: 0,
                                borderRadius: 50,
                            } : {
                                x: 0,
                                y: 0,
                                scaleX: 1,
                                scaleY: 1,
                                opacity: 1,
                                borderRadius: 28,
                            }}
                            transition={genieTransition}
                            onAnimationComplete={handleAnimationComplete}
                            style={{ transformOrigin: 'bottom right' }}
                            className="kai-modal-content"
                        >
                            <div className="kai-modal-header">
                                <div className="kai-modal-title">
                                    <img src="/kai-logo.png" alt="Kai" />
                                    <div>
                                        <h3>Kai Workspace</h3>
                                        <p>Verified finance context • Approvals</p>
                                    </div>
                                </div>
                                <button
                                    onClick={minimizeKaiWorkspace}
                                    className="kai-modal-close"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="kai-modal-body">
                                <AgentChatInterface
                                    agent="kai"
                                    threadId={activeThreadId || undefined}
                                    onSendMessage={handleSendMessage}
                                />
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
