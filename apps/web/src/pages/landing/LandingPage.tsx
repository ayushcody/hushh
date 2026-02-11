import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
    Shield,
    Wallet,
    Eye,
    Lock,
    Sparkles,
    Users,
    FileText,
    ArrowDown,
    ChevronRight,
    Bot,
    BadgeCheck,
    CreditCard,
    Zap,
    Globe,
    TrendingUp
} from 'lucide-react';
import './LandingPage.css';

// Animation Variants
const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const fadeInScale = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.15, delayChildren: 0.2 }
    }
};

const slideInLeft = {
    hidden: { opacity: 0, x: -100 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const slideInRight = {
    hidden: { opacity: 0, x: 100 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } }
};

// Animated Section Component
function AnimatedSection({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <motion.section
            ref={ref}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            variants={{
                hidden: { opacity: 0, y: 80 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.9, delay, ease: [0.25, 0.46, 0.45, 0.94] } }
            }}
            className={className}
        >
            {children}
        </motion.section>
    );
}

export default function LandingPage() {
    const { scrollYProgress } = useScroll();
    const heroRef = useRef(null);

    // Parallax transforms
    const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
    const backgroundOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);

    const features = [
        {
            icon: <Shield className="w-8 h-8" />,
            title: "Your Data, Your Rules",
            description: "Every piece of your data stays encrypted in your personal vault. You decide who sees what, when, and for how long.",
            color: "from-emerald-500 to-teal-500",
            glow: "emerald"
        },
        {
            icon: <Wallet className="w-8 h-8" />,
            title: "Get Paid for Your Data",
            description: "Brands want to understand you. Instead of giving your data away for free, earn real money when you choose to share insights.",
            color: "from-purple-500 to-violet-500",
            glow: "purple"
        },
        {
            icon: <Eye className="w-8 h-8" />,
            title: "Full Transparency",
            description: "See exactly who accessed your data, when they accessed it, and what they used it for. Every action is logged and auditable.",
            color: "from-blue-500 to-cyan-500",
            glow: "blue"
        },
        {
            icon: <Lock className="w-8 h-8" />,
            title: "AI That Asks Permission",
            description: "Our AI agent never acts without your explicit consent. Every transaction, every data share — you're always in control.",
            color: "from-amber-500 to-orange-500",
            glow: "amber"
        }
    ];

    const agents = [
        {
            name: "Kai",
            role: "Your Personal CFO",
            description: "Manages your budget, approves payments, and keeps you financially healthy with AI-powered insights.",
            color: "from-emerald-500 to-teal-500",
            icon: <img src="/kai-logo.png" alt="Kai" className="w-16 h-16 object-contain" />,
            stats: ["Budget Tracking", "Spend Limits", "Savings Goals"],
            link: "/finance"
        },
        {
            name: "Nav",
            role: "Your Lifestyle Assistant",
            description: "Books hotels, flights, restaurants — anything you want, with Kai's approval and full verification.",
            color: "from-purple-500 to-violet-500",
            icon: <img src="/nav-logo.png" alt="Nav" className="w-16 h-16 object-contain" />,
            stats: ["Smart Booking", "Best Deals", "Instant Execution"],
            link: "/creator"
        }
    ];

    const steps = [
        { number: "01", title: "Tell Nav What You Want", desc: "Just say 'book hotel for ₹5000' — Nav understands natural language.", icon: <Bot className="w-6 h-6" /> },
        { number: "02", title: "Kai Checks Your Budget", desc: "Your CFO agent verifies you can afford it and approves the expense.", icon: <TrendingUp className="w-6 h-6" /> },
        { number: "03", title: "You Confirm (HITL)", desc: "See the payment preview and click 'Confirm' — no surprises.", icon: <Shield className="w-6 h-6" /> },
        { number: "04", title: "VDC Proof Created", desc: "Cryptographically signed receipt — verifiable forever.", icon: <BadgeCheck className="w-6 h-6" /> }
    ];

    const stats = [
        { label: "Transactions", value: "10K+", icon: <Zap className="w-5 h-5" /> },
        { label: "VDC Signed", value: "100%", icon: <Shield className="w-5 h-5" /> },
        { label: "Avg Time", value: "3sec", icon: <Globe className="w-5 h-5" /> },
        { label: "User Control", value: "100%", icon: <Lock className="w-5 h-5" /> }
    ];

    return (
        <div className="landing-page-v2">
            {/* Animated Background Orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
                <motion.div
                    className="orb orb-1"
                    style={{ y: backgroundY }}
                    animate={{
                        x: [0, 100, 0],
                        y: [0, 50, 0],
                        scale: [1, 1.2, 1]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="orb orb-2"
                    animate={{
                        x: [0, -80, 0],
                        y: [0, 100, 0],
                        scale: [1, 1.3, 1]
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="orb orb-3"
                    animate={{
                        x: [0, 60, 0],
                        y: [0, -80, 0],
                        scale: [1, 1.1, 1]
                    }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="grid-overlay" />
            </div>

            {/* Hero Section */}
            <section className="hero-v2" ref={heroRef}>
                <motion.div
                    className="hero-content"
                    initial="hidden"
                    animate="visible"
                    variants={staggerContainer}
                >
                    {/* Badge */}
                    <motion.div className="hero-badge-v2" variants={fadeInUp}>
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                        <span>Autonomous Agent Payments with VDC Proof</span>
                        <BadgeCheck className="w-4 h-4 text-emerald-400" />
                    </motion.div>

                    {/* Main Title with character animation */}
                    <motion.h1 className="hero-title-v2" variants={fadeInUp}>
                        <span className="title-line">AI Agents That Handle</span>
                        <motion.span
                            className="title-gradient"
                            animate={{ backgroundPosition: ['0% center', '200% center'] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        >
                            Your Money
                        </motion.span>
                        <span className="title-line">With Your Approval</span>
                    </motion.h1>

                    {/* Subtitle */}
                    <motion.p className="hero-subtitle-v2" variants={fadeInUp}>
                        Meet <span className="highlight-kai">Kai</span> (your CFO) and <span className="highlight-nav">Nav</span> (your lifestyle assistant).
                        <br />
                        They work together to book, pay, and verify — all in under 3 seconds.
                    </motion.p>

                    {/* CTA Buttons */}
                    <motion.div className="hero-cta-v2" variants={fadeInUp}>
                        <Link to="/agent">
                            <motion.button
                                className="cta-primary-v2"
                                whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(139, 92, 246, 0.4)" }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <Bot className="w-5 h-5" />
                                Start Chatting
                                <Sparkles className="w-4 h-4" />
                            </motion.button>
                        </Link>
                        <Link to="/vault">
                            <motion.button
                                className="cta-secondary-v2"
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Explore Your Vault
                                <ChevronRight className="w-4 h-4" />
                            </motion.button>
                        </Link>
                    </motion.div>

                    {/* Stats Bar */}
                    <motion.div className="stats-bar-v2" variants={fadeInUp}>
                        {stats.map((stat, idx) => (
                            <motion.div
                                key={idx}
                                className="stat-item-v2"
                                whileHover={{ scale: 1.05, y: -5 }}
                            >
                                <div className="stat-icon">{stat.icon}</div>
                                <span className="stat-value-v2">{stat.value}</span>
                                <span className="stat-label-v2">{stat.label}</span>
                            </motion.div>
                        ))}
                    </motion.div>
                </motion.div>

                {/* Floating Agent Cards */}
                <motion.div
                    className="floating-card floating-card-left"
                    initial={{ opacity: 0, x: -100, rotate: -10 }}
                    animate={{ opacity: 1, x: 0, rotate: -3 }}
                    transition={{ duration: 1, delay: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                    <div className="floating-card-inner kai">
                        <img src="/kai-logo.png" alt="Kai" className="floating-avatar" />
                        <div className="floating-info">
                            <h4>Kai</h4>
                            <span>Your CFO</span>
                        </div>
                        <div className="floating-status">
                            <span className="status-dot-live" />
                            Online
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    className="floating-card floating-card-right"
                    initial={{ opacity: 0, x: 100, rotate: 10 }}
                    animate={{ opacity: 1, x: 0, rotate: 3 }}
                    transition={{ duration: 1, delay: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                    <div className="floating-card-inner nav">
                        <img src="/nav-logo.png" alt="Nav" className="floating-avatar" />
                        <div className="floating-info">
                            <h4>Nav</h4>
                            <span>Assistant</span>
                        </div>
                        <div className="floating-status">
                            <span className="status-dot-live" />
                            Online
                        </div>
                    </div>
                </motion.div>

                {/* Scroll Indicator */}
                <motion.div
                    className="scroll-indicator-v2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5, duration: 0.8 }}
                >
                    <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <ArrowDown className="w-6 h-6" />
                    </motion.div>
                    <span>Scroll to explore</span>
                </motion.div>
            </section>

            {/* Live Demo Section */}
            <AnimatedSection className="demo-section-v2">
                <div className="demo-container-v2">
                    <motion.div
                        className="demo-header-v2"
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                    >
                        <motion.span className="section-tag" variants={fadeInUp}>Live Demo</motion.span>
                        <motion.h2 variants={fadeInUp}>See It In Action</motion.h2>
                        <motion.p variants={fadeInUp}>Watch how Nav and Kai work together seamlessly</motion.p>
                    </motion.div>

                    <motion.div
                        className="demo-chat-v2"
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                    >
                        <div className="chat-window">
                            <div className="chat-header">
                                <div className="chat-dots">
                                    <span /><span /><span />
                                </div>
                                <span className="chat-title">HPA Chat</span>
                            </div>
                            <div className="chat-messages">
                                <motion.div
                                    className="chat-msg user"
                                    initial={{ opacity: 0, x: 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.5 }}
                                >
                                    book hotel for ₹5000
                                </motion.div>
                                <motion.div
                                    className="chat-msg agent nav-msg"
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.8 }}
                                >
                                    <span className="agent-badge nav-badge">Nav</span>
                                    Preparing payment preview... checking with Kai.
                                </motion.div>
                                <motion.div
                                    className="chat-msg agent kai-msg"
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 1.1 }}
                                >
                                    <span className="agent-badge kai-badge">Kai</span>
                                    ✓ Approved! Budget: ₹45,000 remaining.
                                </motion.div>
                                <motion.div
                                    className="payment-card-v2"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 1.4 }}
                                >
                                    <CreditCard className="w-6 h-6 text-purple-400" />
                                    <div className="payment-details">
                                        <span className="payment-amount">₹5,000</span>
                                        <span className="payment-desc">Hotel Booking</span>
                                    </div>
                                    <div className="vdc-badge">
                                        <Shield className="w-4 h-4" />
                                        VDC Verified
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.5 }}
                    >
                        <Link to="/agent">
                            <motion.button
                                className="demo-cta-v2"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Try It Yourself
                                <Sparkles className="w-5 h-5" />
                            </motion.button>
                        </Link>
                    </motion.div>
                </div>
            </AnimatedSection>

            {/* Meet Your Agents Section */}
            <AnimatedSection className="agents-section-v2">
                <div className="section-header">
                    <span className="section-tag">Your AI Team</span>
                    <h2>Meet Your AI Agents</h2>
                    <p>Specialized AI that works for you — transparently and securely.</p>
                </div>

                <motion.div
                    className="agents-grid-v2"
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                >
                    {agents.map((agent, idx) => (
                        <motion.div
                            key={agent.name}
                            className={`agent-card-v2 ${agent.name.toLowerCase()}`}
                            variants={idx === 0 ? slideInLeft : slideInRight}
                            whileHover={{ y: -10, transition: { duration: 0.3 } }}
                        >
                            <div className="agent-card-glow-v2" />
                            <div className={`agent-avatar-v2 bg-gradient-to-br ${agent.color}`}>
                                {agent.icon}
                            </div>
                            <h3>{agent.name}</h3>
                            <span className="agent-role-v2">{agent.role}</span>
                            <p>{agent.description}</p>
                            <div className="agent-tags-v2">
                                {agent.stats.map((stat, i) => (
                                    <span key={i} className="agent-tag-pill">{stat}</span>
                                ))}
                            </div>
                            <Link to={agent.link}>
                                <motion.button
                                    className="agent-cta-v2"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    Chat with {agent.name}
                                    <ChevronRight className="w-4 h-4" />
                                </motion.button>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            </AnimatedSection>

            {/* How It Works */}
            <AnimatedSection className="how-section-v2">
                <div className="section-header">
                    <span className="section-tag">Simple Process</span>
                    <h2>How It Works</h2>
                    <p>From request to verified payment in 4 simple steps.</p>
                </div>

                <motion.div
                    className="steps-grid-v2"
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-50px" }}
                >
                    {steps.map((step, idx) => (
                        <motion.div
                            key={idx}
                            className="step-card-v2"
                            variants={fadeInScale}
                            whileHover={{ y: -8, transition: { duration: 0.3 } }}
                        >
                            <div className="step-number-v2">{step.number}</div>
                            <div className="step-icon-v2">{step.icon}</div>
                            <h3>{step.title}</h3>
                            <p>{step.desc}</p>
                            {idx < steps.length - 1 && <div className="step-connector-v2" />}
                        </motion.div>
                    ))}
                </motion.div>
            </AnimatedSection>

            {/* Features Grid */}
            <AnimatedSection className="features-section-v2">
                <div className="section-header">
                    <span className="section-tag">Why Hushh?</span>
                    <h2>Built for Privacy & Control</h2>
                    <p>Your data, your money, your rules — always.</p>
                </div>

                <motion.div
                    className="features-grid-v2"
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                >
                    {features.map((feature, idx) => (
                        <motion.div
                            key={idx}
                            className={`feature-card-v2 ${feature.glow}`}
                            variants={fadeInUp}
                            whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.3 } }}
                        >
                            <div className={`feature-icon-v2 bg-gradient-to-br ${feature.color}`}>
                                {feature.icon}
                            </div>
                            <h3>{feature.title}</h3>
                            <p>{feature.description}</p>
                        </motion.div>
                    ))}
                </motion.div>
            </AnimatedSection>

            {/* Audience Section */}
            <AnimatedSection className="audience-section-v2">
                <div className="section-header">
                    <span className="section-tag">For Everyone</span>
                    <h2>Who Is This For?</h2>
                </div>

                <motion.div
                    className="audience-grid-v2"
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                >
                    <motion.div className="audience-card-v2 purple" variants={fadeInUp} whileHover={{ scale: 1.03 }}>
                        <Users className="w-12 h-12" />
                        <h3>Creators</h3>
                        <p>Monetize your audience insights without compromising their privacy.</p>
                    </motion.div>
                    <motion.div className="audience-card-v2 emerald" variants={fadeInUp} whileHover={{ scale: 1.03 }}>
                        <Wallet className="w-12 h-12" />
                        <h3>Everyday Users</h3>
                        <p>Finally get value from the data Big Tech has been profiting from.</p>
                    </motion.div>
                    <motion.div className="audience-card-v2 blue" variants={fadeInUp} whileHover={{ scale: 1.03 }}>
                        <FileText className="w-12 h-12" />
                        <h3>Privacy Advocates</h3>
                        <p>Take a stand for data rights with complete transparency.</p>
                    </motion.div>
                </motion.div>
            </AnimatedSection>

            {/* Final CTA */}
            <AnimatedSection className="final-cta-section-v2">
                <motion.div
                    className="cta-card-v2"
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <div className="cta-glow-v2" />
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                    >
                        Ready to Experience Autonomous Payments?
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                    >
                        Join the future of AI-powered finance. Secure, transparent, and always in your control.
                    </motion.p>
                    <motion.div
                        className="cta-buttons-v2"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.4 }}
                    >
                        <Link to="/agent">
                            <motion.button
                                className="cta-primary-v2 large"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Get Started Free
                            </motion.button>
                        </Link>
                        <Link to="/vault">
                            <motion.button
                                className="cta-secondary-v2 large"
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Explore Your Vault
                            </motion.button>
                        </Link>
                    </motion.div>
                </motion.div>
            </AnimatedSection>
        </div>
    );
}
