import { Link, useLocation } from 'react-router-dom';
import { useLayoutEffect, useRef } from 'react';
import { ShoppingCart, UserCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useDataMode } from '../context/DataModeContext';
import { useUser } from '../context/UserContext';
import LiquidGlassButton from './ui/LiquidGlassButton';
import { ThemeToggle } from './ui/ThemeToggle';

interface AppLayoutProps {
    children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
    const location = useLocation();
    const { getItemCount } = useCart();
    const { mode, setMode } = useDataMode();
    const { user } = useUser();
    const itemCount = getItemCount();

    const navLinks = [
        { path: '/marketplace', label: 'Marketplace' },
        { path: '/finance', label: 'Finance' },
        { path: '/creator', label: 'Creator' },
        // Consent moved to Profile
        { path: '/vault', label: 'Vault' },
        { path: '/trust', label: 'Trust' },
        { path: '/agent', label: 'Agent' },
        { path: '/audit', label: 'Audit' },
    ];

    // Use wider layout for marketplace, cart, creator, and vault pages
    const isWideLayout = location.pathname.startsWith('/marketplace') ||
        location.pathname === '/cart' ||
        location.pathname === '/checkout' ||
        location.pathname === '/creator' ||
        location.pathname === '/finance' ||
        location.pathname === '/vault';

    const isFullWidth = location.pathname.startsWith('/agent') || location.pathname === '/';

    const headerRef = useRef<HTMLElement | null>(null);

    useLayoutEffect(() => {
        const headerEl = headerRef.current;
        if (!headerEl) return;

        const setHeaderHeight = () => {
            const height = headerEl.offsetHeight;
            document.documentElement.style.setProperty('--app-header-height', `${height}px`);
        };

        setHeaderHeight();
        const observer = new ResizeObserver(setHeaderHeight);
        observer.observe(headerEl);

        return () => observer.disconnect();
    }, []);

    return (
        <div className="min-h-screen bg-background text-text-primary cloudy-grid transition-colors duration-300">
            {/* Header - FIXED at top (Standard Sticky Glass) */}
            <header ref={headerRef} className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/10 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
                    {/* Left: Logo + Demo/Real Toggle */}
                    <div className="flex items-center gap-6">
                        <Link
                            to="/"
                            className="font-semibold text-lg hover:opacity-80 transition flex items-center"
                        >
                            {/* Light Mode Logo - use invert filter to make it visible */}
                            <img
                                src="/hushh-logo.svg"
                                alt="Hushh"
                                className="h-8 w-auto dark:hidden filter invert brightness-0 hover:opacity-80 transition-opacity"
                            />
                            {/* Dark Mode Logo */}
                            <img
                                src="/hushh_dark.svg"
                                alt="Hushh"
                                className="hidden dark:block h-8 w-auto opacity-90 hover:opacity-100 transition-opacity"
                            />
                        </Link>

                        {/* Demo/Real Mode Toggle - macOS Liquid Glass Style (Pill Container) */}
                        <div className="flex gap-2 bg-surface/50 backdrop-blur-md border border-white/10 p-1 rounded-full shadow-inner">
                            <LiquidGlassButton
                                isActive={mode === 'demo'}
                                onClick={() => setMode('demo')}
                                className={mode === 'demo' ? 'text-orange-400 shadow-sm py-1 px-3 text-sm' : 'shadow-none bg-transparent hover:bg-white/5 border-transparent py-1 px-3 text-sm'}
                            >
                                Demo
                            </LiquidGlassButton>

                            <LiquidGlassButton
                                isActive={mode === 'real'}
                                onClick={() => setMode('real')}
                                variant="dark"
                                className={mode === 'real' ? 'text-emerald-400 shadow-sm py-1 px-3 text-sm' : 'shadow-none bg-transparent hover:bg-white/5 border-transparent py-1 px-3 text-sm'}
                            >
                                Real
                            </LiquidGlassButton>
                        </div>
                    </div>

                    {/* Right: Navigation */}
                    <nav className="flex gap-4 items-center">
                        <ThemeToggle />
                        {navLinks.map((link) => {
                            const isActive = location.pathname === link.path || (link.path === '/marketplace' && location.pathname.startsWith('/marketplace'));
                            return (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    className={`
                                    text-sm font-medium px-3 py-1.5 rounded-lg
                                    transition-all duration-200 ease-out
                                    ${isActive
                                            ? 'text-text-primary bg-surface border border-border shadow-sm'
                                            : 'text-text-secondary hover:text-text-primary hover:bg-surface/50'
                                        }
                                `}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}

                        {/* Cart Icon */}
                        <Link
                            to="/cart"
                            className={`relative flex items-center gap-1 px-3 py-1.5 rounded-lg transition ${location.pathname === '/cart' || location.pathname === '/checkout'
                                ? 'bg-blue-500/20 text-blue-500'
                                : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                                }`}
                        >
                            <ShoppingCart className="w-5 h-5" />
                            {itemCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-background">
                                    {itemCount > 9 ? '9+' : itemCount}
                                </span>
                            )}
                        </Link>

                        {/* Profile Icon */}
                        <Link
                            to="/profile"
                            className={`
                            flex items-center gap-2 p-1 rounded-full
                            transition-all duration-200 ease-out
                            ${location.pathname.startsWith('/profile')
                                    ? 'ring-2 ring-purple-500/40'
                                    : 'hover:bg-white/5'
                                }
                        `}
                        >
                            <div className="w-9 h-9 rounded-full bg-[var(--color-interactive)] flex items-center justify-center text-white shadow-lg shadow-[var(--color-interactive)]/25">
                                {user?.avatar || <UserCircle className="w-5 h-5" />}
                            </div>
                        </Link>
                    </nav>
                </div>
            </header>

            {/* Main Content - add top padding for fixed header (64px header + 24px gap = pt-24) */}
            <main
                className={`${isFullWidth ? 'w-full p-0' : `mx-auto px-6 py-8 ${isWideLayout ? 'max-w-7xl' : 'max-w-5xl'}`}`}
                style={{ paddingTop: isFullWidth ? '64px' : 'calc(64px + 2rem)' }}
            >
                <div key={location.pathname} className="animate-fade-in w-full h-full">
                    {children}
                </div>
            </main>
        </div>
    );
}
