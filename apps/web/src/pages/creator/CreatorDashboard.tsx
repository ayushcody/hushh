import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    dataSources as initialDataSources,
    brandRequests as initialRequests,
    earningsHistory,
    getTotalEarnings,
    getCurrentMonthEarnings,
    getPreviousMonthEarnings,
    type DataSource,
    type BrandRequest
} from '../../data/creatorData';
import Toggle from '../../components/ui/Toggle';
import {
    LayoutDashboard,
    Key,
    FileText,
    Database,
    Handshake,
    TrendingUp,
    Sparkles,
    UploadCloud,
    CheckCircle,
    Minus
} from 'lucide-react';
import { AgentChatInterface } from '../../components/AgentChatInterface';
import { useUser } from '../../context/UserContext';
import { useToast } from '../../context/ToastContext';
import { createConversation, getOrCreateUserId, listConversations } from '../../services/chatService';
import { TransactionHistory } from '../../components/TransactionHistory';
import { apiUrl } from '../../config/api';
import './CreatorDashboard.css';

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

export default function CreatorDashboard() {
    const [dataSources, setDataSources] = useState(initialDataSources);
    const [requests, setRequests] = useState(initialRequests);
    const [acceptedRequest, setAcceptedRequest] = useState<string | null>(null);
    const [counterModal, setCounterModal] = useState<BrandRequest | null>(null);
    const [counterAmount, setCounterAmount] = useState(0);
    const [counterSent, setCounterSent] = useState<string | null>(null);

    // Chat Context
    const { user } = useUser();
    const toast = useToast();
    const [userId] = useState(() => getOrCreateUserId());
    const [threads, setThreads] = useState<Array<{ id: string; title: string; updated_at?: string }>>([]);
    const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
    const [consents, setConsents] = useState<Record<string, boolean>>({});
    const [isNavOpen, setIsNavOpen] = useState(false);
    const [isNavMinimizing, setIsNavMinimizing] = useState(false);
    const [navTab, setNavTab] = useState<'chat' | 'history'>('chat');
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
        loadThreads();
        loadConsents();
    }, []);

    const handleSendMessage = async (message: string) => {
        let threadId = activeThreadId;
        if (!threadId) {
            const created = await createConversation(userId, 'Creator Thread', { section: 'creator', ownerAgent: 'Nav' });
            if (created) {
                setThreads(prev => [{ id: created.id, title: created.title, updated_at: created.updated_at }, ...prev]);
                setActiveThreadId(created.id);
                threadId = created.id;
            }
        }
        try {
            const res = await fetch(apiUrl('/api/hpa/chat'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user?.id || userId || 'demo_user',
                    threadId,
                    section: 'creator',
                    consents,
                    messages: [{ role: 'user', content: message }]
                })
            });

            const data = await res.json();

            if (data.type === 'payment_preview') {
                toast.info('Payment preview ready', 'Click confirm to complete the transaction');
                return {
                    type: 'payment_preview',
                    message: data.response || data.message || "Here is your payment preview.",
                    preview: data.preview
                };
            }

            return data;
        } catch (error) {
            toast.error('Failed to send message');
            throw error;
        }
    };

    const handleConfirmPayment = async (previewId: string) => {
        const toastId = toast.loading('Processing payment...');
        try {
            const res = await fetch(apiUrl(`/api/lifestyle/confirm/${previewId}`), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user?.id || 'demo_user',
                    confirmationMethod: 'web'
                })
            });

            const data = await res.json();
            toast.dismiss(toastId);

            if (data.success) {
                toast.success('Payment confirmed!', `Transaction ID: ${data.transaction.id}`);
            } else {
                toast.error('Payment failed', data.error);
            }
        } catch (error) {
            toast.dismiss(toastId);
            toast.error('Payment confirmation failed');
        }
    };

    const loadThreads = async () => {
        const list = await listConversations(userId);
        const creatorThreads = list.filter(t => t.owner_agent === 'Nav' || t.section === 'creator');
        setThreads(creatorThreads.map(t => ({ id: t.id, title: t.title, updated_at: t.updated_at })));
        if (creatorThreads.length > 0) {
            setActiveThreadId(creatorThreads[0].id);
        }
    };

    const handleNewThread = async () => {
        const created = await createConversation(userId, 'Creator Thread', { section: 'creator', ownerAgent: 'Nav' });
        if (created) {
            setThreads(prev => [{ id: created.id, title: created.title, updated_at: created.updated_at }, ...prev]);
            setActiveThreadId(created.id);
        }
    };

    const loadConsents = async () => {
        try {
            const res = await fetch(apiUrl(`/api/consent?userId=${userId}`));
            const data = await res.json();
            if (data?.consents?.consents) {
                const map: Record<string, boolean> = {};
                Object.values(data.consents.consents).forEach((record: any) => {
                    map[record.categoryId] = record.state === 'granted';
                });
                setConsents(map);
            }
        } catch (error) {
            console.warn('Failed to load consents, defaulting to empty');
        }
    };

    const navQuickActions = [
        { label: "💰 Price my brand deal", message: "Help me price a brand deal for a skincare reel + stories" },
        { label: "📊 Revenue this month", message: "Show me my revenue and payouts this month" },
        { label: "📧 Draft sponsor pitch", message: "Draft a pitch email for a potential sponsor" },
        { label: "🔄 Pipeline follow-ups", message: "What brand deals need follow-up this week?" }
    ];

    const openNavWorkspace = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setButtonRect({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                width: rect.width,
                height: rect.height
            });
        }
        setIsNavOpen(true);
        setIsNavMinimizing(false);
    };

    const minimizeNavWorkspace = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setButtonRect({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                width: rect.width,
                height: rect.height
            });
        }
        setIsNavMinimizing(true);
    };

    const handleAnimationComplete = () => {
        if (isNavMinimizing) {
            setIsNavOpen(false);
            setIsNavMinimizing(false);
        }
    };

    const activeSource = dataSources.filter(ds => ds.enabled);
    const pendingRequests = requests.filter(r => r.status === 'pending');
    const monthlyEarnings = activeSource.reduce((sum, ds) => sum + ds.monthlyValue, 0);

    const toggleDataSource = async (id: string) => {
        try {
            const res = await fetch(apiUrl('/api/lifestyle/data-source/toggle'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            const data = await res.json();
            if (data.success && data.source) {
                setDataSources(prev =>
                    prev.map(ds =>
                        ds.id === id ? { ...ds, enabled: data.source.enabled } : ds
                    )
                );
                toast.success(data.source.enabled ? 'Source Enabled' : 'Source Disabled');
            }
        } catch (error) {
            toast.error('Failed to toggle data source');
        }
    };

    const acceptRequest = async (id: string) => {
        try {
            const res = await fetch(apiUrl('/api/lifestyle/brand-request/update'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: 'accepted' })
            });
            const data = await res.json();
            if (data.success) {
                setRequests(prev =>
                    prev.map(r =>
                        r.id === id ? { ...r, status: 'accepted' as const } : r
                    )
                );
                setAcceptedRequest(id);
                setTimeout(() => setAcceptedRequest(null), 3000);
                toast.success('Brand deal accepted!');
            }
        } catch (error) {
            toast.error('Failed to accept offer');
        }
    };

    const declineRequest = async (id: string) => {
        try {
            const res = await fetch(apiUrl('/api/lifestyle/brand-request/update'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: 'declined' })
            });
            const data = await res.json();
            if (data.success) {
                setRequests(prev =>
                    prev.map(r =>
                        r.id === id ? { ...r, status: 'declined' as const } : r
                    )
                );
                toast.info('Brand deal declined');
            }
        } catch (error) {
            toast.error('Failed to decline offer');
        }
    };

    const openCounterModal = (request: BrandRequest) => {
        setCounterAmount(Math.round(request.offerAmount * 1.3));
        setCounterModal(request);
    };

    const sendCounter = async () => {
        if (!counterModal) return;
        try {
            const res = await fetch(apiUrl('/api/lifestyle/brand-request/update'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: counterModal.id, status: 'countered', counterAmount })
            });
            const data = await res.json();
            if (data.success) {
                setRequests(prev =>
                    prev.map(r =>
                        r.id === counterModal.id ? { ...r, status: 'countered' as const, offerAmount: counterAmount } : r
                    )
                );
                setCounterSent(counterModal.id);
                setCounterModal(null);
                setTimeout(() => setCounterSent(null), 3000);
                toast.success('Counter offer sent!');
            }
        } catch (error) {
            toast.error('Failed to send counter offer');
        }
    };

    const getMarketRate = (request: BrandRequest) => {
        const base = request.offerAmount;
        return { min: Math.round(base * 0.9), max: Math.round(base * 1.4) };
    };

    return (
        <div className="creator-page">
            {/* Animated Background */}
            <div className="creator-bg">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="grid-overlay" />
            </div>

            {/* Counter-Offer Modal */}
            <AnimatePresence>
                {counterModal && (
                    <motion.div
                        className="counter-modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="counter-modal"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                        >
                            <div className="counter-modal-header">
                                <div className="brand-logo">{counterModal.brandLogo}</div>
                                <div>
                                    <h3>Counter {counterModal.brandName}'s Offer</h3>
                                    <p>Their offer: ₹{counterModal.offerAmount}/mo</p>
                                </div>
                            </div>

                            <div className="counter-data-box">
                                <label>Data they want:</label>
                                <div className="brand-data-tags">
                                    {counterModal.dataRequested.map(id => {
                                        const source = initialDataSources.find(s => s.id === id);
                                        return source ? (
                                            <span key={id} className="data-tag">
                                                {source.icon} {source.name}
                                            </span>
                                        ) : null;
                                    })}
                                </div>
                            </div>

                            <div className="counter-data-box">
                                <label>Your Counter Offer (₹/month)</label>
                                <div className="counter-slider-row">
                                    <input
                                        type="range"
                                        min={counterModal.offerAmount}
                                        max={counterModal.offerAmount * 2}
                                        step={50}
                                        value={counterAmount}
                                        onChange={(e) => setCounterAmount(Number(e.target.value))}
                                        className="counter-slider"
                                    />
                                    <input
                                        type="number"
                                        value={counterAmount}
                                        onChange={(e) => setCounterAmount(Number(e.target.value))}
                                        className="counter-input"
                                    />
                                </div>
                            </div>

                            <div className="market-rate-box">
                                <p>📊 Market Rate: ₹{getMarketRate(counterModal).min} - ₹{getMarketRate(counterModal).max}/mo</p>
                                {counterAmount > getMarketRate(counterModal).max && (
                                    <p className="warning">⚠️ Your counter is above market rate. Brand may decline.</p>
                                )}
                            </div>

                            <div className="counter-modal-actions">
                                <button onClick={sendCounter} className="send-btn">
                                    Send Counter: ₹{counterAmount}/mo
                                </button>
                                <button onClick={() => setCounterModal(null)} className="cancel-btn">
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Hero Section */}
            <motion.section
                className="creator-hero"
                ref={heroRef}
                initial="hidden"
                animate={isHeroInView ? "visible" : "hidden"}
                variants={staggerContainer}
            >
                <motion.div className="hero-header" variants={fadeInUp}>
                    <div className="hero-title-block">
                        <div className="hero-avatar">
                            <img src="/nav-logo.png" alt="Nav" />
                        </div>
                        <div className="hero-text">
                            <h1>
                                <span className="gradient-text">Nav's</span> Creator Dashboard
                            </h1>
                            <p>Your data works for you. Control, monetize, and own your digital identity.</p>
                        </div>
                    </div>
                    <div className="hero-links">
                        <Link to="/vault" className="hero-link purple">
                            <Key className="w-4 h-4" /> Data Vault
                        </Link>
                        <Link to="/audit" className="hero-link blue">
                            <FileText className="w-4 h-4" /> Audit Log →
                        </Link>
                    </div>
                </motion.div>
            </motion.section>

            {/* Stats Grid */}
            <motion.div
                className="stats-grid"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <motion.div className="stat-card highlight" whileHover={{ y: -4 }}>
                    <p className="stat-label">Total Earnings</p>
                    <p className="stat-value emerald">₹{getTotalEarnings().toLocaleString('en-IN')}</p>
                    <p className="stat-change positive">All time</p>
                </motion.div>
                <motion.div className="stat-card" whileHover={{ y: -4 }}>
                    <p className="stat-label">This Month</p>
                    <p className="stat-value">₹{getCurrentMonthEarnings().toLocaleString('en-IN')}</p>
                    <p className={`stat-change ${getCurrentMonthEarnings() >= getPreviousMonthEarnings() ? 'positive' : 'negative'}`}>
                        {getCurrentMonthEarnings() >= getPreviousMonthEarnings() ? '+' : ''}₹{(getCurrentMonthEarnings() - getPreviousMonthEarnings()).toLocaleString('en-IN')} vs last month
                    </p>
                </motion.div>
                <motion.div className="stat-card" whileHover={{ y: -4 }}>
                    <p className="stat-label">Active Sources</p>
                    <p className="stat-value">{activeSource.length}<span>/{dataSources.length}</span></p>
                    <p className="stat-change blue">Data streams enabled</p>
                </motion.div>
                <motion.div className="stat-card" whileHover={{ y: -4 }}>
                    <p className="stat-label">Brand Requests</p>
                    <p className="stat-value">{pendingRequests.length}</p>
                    <p className="stat-change amber">Awaiting your decision</p>
                </motion.div>
            </motion.div>

            {/* Main Content */}
            <section className="creator-content">
                <div className="content-grid">
                    {/* Left: Data Sources */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <div className="section-header">
                            <div className="section-icon blue">
                                <Database className="w-5 h-5" />
                            </div>
                            <h2>Your Data Portfolio</h2>
                        </div>
                        <p className="section-header">Toggle which data sources brands can access. You earn when they use your data.</p>

                        <motion.div
                            className="data-sources-grid"
                            variants={staggerContainer}
                            initial="hidden"
                            animate="visible"
                        >
                            {dataSources.map((source, idx) => (
                                <motion.div
                                    key={source.id}
                                    variants={fadeInUp}
                                    custom={idx}
                                >
                                    <DataSourceCard
                                        source={source}
                                        onToggle={() => toggleDataSource(source.id)}
                                    />
                                </motion.div>
                            ))}
                        </motion.div>
                    </motion.div>

                    {/* Right: Brand Requests */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <div className="section-header">
                            <div className="section-icon emerald">
                                <Handshake className="w-5 h-5" />
                            </div>
                            <h2>Brand Requests</h2>
                        </div>
                        <p className="section-header">Brands want access to your data. Accept, decline, or negotiate.</p>

                        {pendingRequests.length === 0 ? (
                            <div className="empty-state">No pending requests</div>
                        ) : (
                            <motion.div
                                className="brand-requests-list"
                                variants={staggerContainer}
                                initial="hidden"
                                animate="visible"
                            >
                                {pendingRequests.map((request, idx) => (
                                    <motion.div key={request.id} variants={fadeInUp}>
                                        <BrandRequestCard
                                            request={request}
                                            onAccept={() => acceptRequest(request.id)}
                                            onDecline={() => declineRequest(request.id)}
                                            onCounter={() => openCounterModal(request)}
                                            justAccepted={acceptedRequest === request.id}
                                        />
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}

                        {counterSent && (
                            <motion.div
                                className="counter-sent-card"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                            >
                                <UploadCloud className="w-6 h-6 icon" />
                                <div>
                                    <h4>Counter Sent!</h4>
                                    <p>Waiting for brand response...</p>
                                </div>
                            </motion.div>
                        )}
                    </motion.div>
                </div>
            </section>

            {/* Earnings Chart */}
            <motion.section
                className="earnings-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                <div className="earnings-card">
                    <div className="section-header">
                        <div className="section-icon emerald">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <h2>Earnings History</h2>
                    </div>
                    <div className="earnings-chart-wrapper">
                        {/* Y-axis labels */}
                        <div className="chart-y-axis">
                            {(() => {
                                const maxAmount = Math.max(...earningsHistory.map(r => r.amount));
                                const ticks = [0, 0.25, 0.5, 0.75, 1];
                                return ticks.reverse().map((pct, i) => (
                                    <span key={i} className="y-axis-label">₹{((maxAmount * pct) / 1000).toFixed(0)}K</span>
                                ));
                            })()}
                        </div>
                        <div className="earnings-chart">
                            {/* Gridlines */}
                            <div className="chart-gridlines">
                                {[0, 25, 50, 75, 100].map(pct => (
                                    <div key={pct} className="gridline" style={{ bottom: `${pct}%` }} />
                                ))}
                            </div>
                            {earningsHistory.map((record, idx) => {
                                const maxAmount = Math.max(...earningsHistory.map(r => r.amount));
                                const height = (record.amount / maxAmount) * 100;
                                return (
                                    <motion.div
                                        key={idx}
                                        className="chart-bar-container"
                                        initial={{ opacity: 0, scaleY: 0 }}
                                        animate={{ opacity: 1, scaleY: 1 }}
                                        transition={{ delay: 0.6 + idx * 0.05 }}
                                        style={{ transformOrigin: 'bottom' }}
                                        title={record.breakdown.map(b => `${b.source}: ₹${b.amount.toLocaleString('en-IN')}`).join('\n')}
                                    >
                                        <div className="chart-bar" style={{ height: `${height}%` }} />
                                        <span className="chart-label">{record.month}</span>
                                        <span className="chart-value">₹{(record.amount / 1000).toFixed(1)}K</span>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </motion.section>

            {/* Philosophy Banner */}
            <motion.section
                className="philosophy-banner"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
            >
                <div className="philosophy-card">
                    <div className="philosophy-icon">
                        <Sparkles className="w-6 h-6" />
                    </div>
                    <div className="philosophy-text">
                        <h4>Your Data. Your Rules. Your Earnings.</h4>
                        <p>
                            Every data point you share is logged, consented, and compensated.
                            <Link to="/audit"> View full audit trail →</Link>
                        </p>
                    </div>
                </div>
            </motion.section>

            {/* Nav Ribbon Button */}
            <motion.button
                ref={buttonRef}
                onClick={openNavWorkspace}
                className="nav-ribbon-btn"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
            >
                <img src="/nav-logo.png" alt="Nav" />
                <span>Chat with Nav</span>
            </motion.button>

            {/* Nav Workspace Modal */}
            <AnimatePresence onExitComplete={() => setIsNavMinimizing(false)}>
                {isNavOpen && (
                    <div className="nav-modal-overlay">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="nav-modal-backdrop"
                            onClick={minimizeNavWorkspace}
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
                            animate={isNavMinimizing ? {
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
                            className="nav-modal-content"
                        >
                            <div className="nav-modal-header">
                                <div className="nav-modal-title">
                                    <img src="/nav-logo.png" alt="Nav" />
                                    <div>
                                        <h3>Nav Workspace</h3>
                                        <p>Creator ops • Monetization • Booking</p>
                                    </div>
                                </div>
                                <div className="nav-modal-tabs">
                                    <button
                                        onClick={() => setNavTab('chat')}
                                        className={`nav-tab-btn ${navTab === 'chat' ? 'active' : ''}`}
                                    >
                                        Chat
                                    </button>
                                    <button
                                        onClick={() => setNavTab('history')}
                                        className={`nav-tab-btn ${navTab === 'history' ? 'active' : ''}`}
                                    >
                                        History
                                    </button>
                                    <button onClick={minimizeNavWorkspace} className="nav-modal-close">
                                        <Minus className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="nav-modal-body">
                                {navTab === 'chat' ? (
                                    <AgentChatInterface
                                        agent="nav"
                                        threadId={activeThreadId || undefined}
                                        onSendMessage={handleSendMessage}
                                        onConfirmPayment={handleConfirmPayment}
                                        quickActions={navQuickActions}
                                    />
                                ) : (
                                    <div className="h-full overflow-y-auto p-6">
                                        <TransactionHistory limit={20} />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

// Data Source Card Component
function DataSourceCard({ source, onToggle }: { source: DataSource; onToggle: () => void }) {
    return (
        <motion.div
            className={`data-source-card ${source.enabled ? 'active' : ''}`}
            whileHover={{ y: -4 }}
        >
            <div className="data-source-header">
                <div className="data-source-info">
                    <span className="data-source-icon">{source.icon}</span>
                    <div>
                        <p className="data-source-name">{source.name}</p>
                        <p className="data-source-desc">{source.description}</p>
                    </div>
                </div>
                <Toggle checked={source.enabled} onChange={onToggle} />
            </div>

            {source.enabled && (
                <div className="data-source-stats">
                    <div className="usage-bar">
                        <div className="usage-bar-track">
                            <motion.div
                                className="usage-bar-fill"
                                initial={{ width: 0 }}
                                animate={{ width: `${source.usagePercent}%` }}
                                transition={{ duration: 0.8 }}
                            />
                        </div>
                        <span className="usage-percent">{source.usagePercent}%</span>
                    </div>
                    <div className="data-source-footer">
                        <span className="brands-count">
                            {source.accessingBrands.length} brand{source.accessingBrands.length !== 1 ? 's' : ''} using
                        </span>
                        <span className="monthly-value">₹{source.monthlyValue.toLocaleString('en-IN')}/mo</span>
                    </div>
                </div>
            )}

            {!source.enabled && (
                <p className="disabled-text">Enable to start earning</p>
            )}
        </motion.div>
    );
}

// Brand Request Card Component
function BrandRequestCard({
    request,
    onAccept,
    onDecline,
    onCounter,
    justAccepted
}: {
    request: BrandRequest;
    onAccept: () => void;
    onDecline: () => void;
    onCounter: () => void;
    justAccepted: boolean;
}) {
    const daysLeft = Math.ceil((request.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    if (justAccepted) {
        return (
            <motion.div
                className="success-card"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
            >
                <CheckCircle className="w-6 h-6 icon" />
                <div>
                    <h4>Deal Accepted!</h4>
                    <p>+₹{request.offerAmount}/mo added to earnings</p>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            className="brand-request-card"
            whileHover={{ x: 4 }}
        >
            <div className="brand-request-header">
                <span className="brand-logo">{request.brandLogo}</span>
                <div className="brand-info">
                    <p className="brand-name">{request.brandName}</p>
                    <span className="brand-expiry">{daysLeft} days left</span>
                </div>
                <span className="brand-offer">₹{request.offerAmount}/mo</span>
            </div>

            <p className="brand-message">{request.message}</p>

            <div className="brand-data-tags">
                <span className="data-tag">Wants:</span>
                {request.dataRequested.map(id => {
                    const source = initialDataSources.find(s => s.id === id);
                    return source ? (
                        <span key={id} className="data-tag">
                            {source.icon} {source.name}
                        </span>
                    ) : null;
                })}
            </div>

            <div className="brand-actions">
                <motion.button
                    onClick={onAccept}
                    className="action-btn accept"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    Accept
                </motion.button>
                <motion.button
                    onClick={onCounter}
                    className="action-btn counter"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    Counter
                </motion.button>
                <motion.button
                    onClick={onDecline}
                    className="action-btn decline"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    ✕
                </motion.button>
            </div>
        </motion.div>
    );
}
