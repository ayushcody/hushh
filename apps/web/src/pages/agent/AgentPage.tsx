import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import {
    Mic, Send, Sparkles, User, Search, Star, ExternalLink,
    History, PanelLeftClose, PanelLeftOpen, Plus, MessageSquare, Trash2,
    Wallet, BarChart3, Shield, ShoppingCart, LayoutDashboard
} from 'lucide-react';
import { AgentHandoffMessage } from '../../components/AgentCommunication';
import { ProductSearchCard, Product } from '../../components/chat/ProductSearchCard';
import { CartPreviewCard, CartItem } from '../../components/chat/CartPreviewCard';
import {
    getOrCreateUserId,
    listConversations,
    createConversation,
    getMessages,
    addMessage,
    updateConversationTitle,
    getRecentMessages,
    generateTitleFromMessage,
    deleteConversation,
    Conversation
} from '../../services/chatService';
import { PaymentConfirmationModal } from '../../components/PaymentConfirmationModal';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { VoiceRecordingModal } from '../../components/ui/VoiceRecordingModal';
import { apiUrl } from '../../config/api';

// ============ TYPES ============

interface FormField {
    name: string;
    label: string;
    type: 'text' | 'date' | 'time' | 'number' | 'select';
    placeholder?: string;
    options?: { value: string; label: string }[];
    required?: boolean;
    defaultValue?: string | number;
}

interface BookingResult {
    id: string;
    name: string;
    provider: string;
    price: number;
    currency: string;
    rating?: number;
    image?: string;
    bookingUrl: string;
    details: Record<string, string>;
}

interface MarketplaceRef {
    id: string;
    label: string;
    itemType: string;
}

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    bookingForm?: {
        bookingType: string;
        schema: FormField[];
        prefilled: Record<string, any>;
    };
    searchResults?: {
        bookingType: string;
        results: BookingResult[];
    };
    products?: Product[];  // For marketplace product search
    marketplaceRefs?: MarketplaceRef[];
    delegatedTo?: {
        agent: 'kai' | 'nav';
        name: string;
        emoji: string;
        reason: string;
    };
}

// AP2 Demo Data
const DEMO_PAYMENT_PREVIEW = {
    previewId: 'prev_123456',
    intent: {
        amount: 2499,
        currency: 'INR',
        description: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones'
    },
    cfoApproval: {
        approved: true,
        reason: 'Within monthly discretionary tech budget (₹15,000 remaining)',
        remainingBudget: 12501
    },
    cartPreview: {
        items: [
            {
                itemId: 'item_1',
                name: 'Sony WH-1000XM5',
                price: 24990,
                quantity: 1
            }
        ],
        totalAmount: 24990,
        currency: 'INR'
    },
    vdcStatus: {
        intentMandate: 'signed' as const,
        cartMandate: 'ready' as const,
        paymentMandate: 'pending' as const
    },
    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString()
};

// ============ LAYOUT CONSTANTS ============
const HEADER_HEIGHT_VAR = 'var(--app-header-height)';
const SIDEBAR_WIDTH_EXPANDED = 280;
const SIDEBAR_WIDTH_COLLAPSED = 0;
const INPUT_BAR_HEIGHT = 80;
const SIDEBAR_STORAGE_KEY = 'hushh_sidebar_collapsed';

// ============ INTRO CARD COMPONENT ============
function IntroCard({ onSuggestionClick }: { onSuggestionClick: (text: string) => void }) {
    const suggestions = [
        { icon: Wallet, text: "Check my budget status", color: "text-emerald-500" },
        { icon: BarChart3, text: "Analyze my spending", color: "text-blue-500" },
        { icon: Shield, text: "Review data permissions", color: "text-purple-500" },
        { icon: MessageSquare, text: "Book a flight to Mumbai", color: "text-amber-500" }
    ];

    return (
        <div className="flex flex-col items-center justify-center py-12 px-6">
            {/* Logo */}
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-interactive-muted)] flex items-center justify-center overflow-hidden border border-border/50 mb-6">
                <img src="/hpa-icon.png" alt="HPA" className="w-full h-full object-cover" />
            </div>

            {/* Title */}
            <h2 className="text-xl font-semibold text-text-primary mb-2">
                How can I help you today?
            </h2>
            <p className="text-sm text-text-secondary text-center max-w-md mb-8">
                I'm your personal agent powered by Kai (CFO) and Nav (Creator).
                <br />
                <span className="text-xs text-emerald-500 font-medium">✨ Identity & Consent Verified</span>
            </p>

            {/* Suggestions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                {suggestions.map((suggestion, idx) => (
                    <button
                        key={idx}
                        onClick={() => onSuggestionClick(suggestion.text)}
                        className="flex items-center gap-3 p-4 bg-card hover:bg-border/50 border border-border rounded-xl text-left transition group"
                    >
                        <suggestion.icon className={`w-5 h-5 ${suggestion.color} shrink-0`} />
                        <span className="text-sm text-text-primary group-hover:text-[var(--color-interactive)]">
                            {suggestion.text}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}

// ============ MAIN COMPONENT ============

export default function AgentPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    // User and conversation state
    const [userId] = useState(() => getOrCreateUserId());
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);

    // UI state
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingConversations, setLoadingConversations] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false); // Mobile overlay
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
        // Initialize from localStorage
        if (typeof window !== 'undefined') {
            return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
        }
        return false;
    });
    const [textareaHeight, setTextareaHeight] = useState(40);
    const [paymentPreview, setPaymentPreview] = useState<any>(null);

    // Delete confirmation modal
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [conversationToDelete, setConversationToDelete] = useState<string | null>(null);

    // Consent state - track what the user has granted
    const [consents, setConsents] = useState<Record<string, boolean>>({});

    // Shopping cart state
    const [cart, setCart] = useState<CartItem[]>([]);
    const [cartTotal, setCartTotal] = useState(0);
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    // Voice state
    const {
        isRecording,
        isTranscribing,
        startRecording,
        stopRecording,
        cancelRecording,
        transcribeAudio,
        stream,
        transcript
    } = useVoiceInput((text) => setInput(text));
    const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

    // Theme state for logo removed as it is no longer needed

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // ============ SIDEBAR PERSISTENCE ============
    useEffect(() => {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isSidebarCollapsed));
    }, [isSidebarCollapsed]);

    // ============ INITIALIZATION ============

    useEffect(() => {
        async function init() {
            setLoadingConversations(true);
            const allConvos = await listConversations(userId);
            // Filter to show only HPA conversations (exclude Kai/Nav owned threads)
            const hpaConvos = allConvos.filter(c =>
                !c.owner_agent || c.owner_agent === 'HPA'
            );
            setConversations(hpaConvos);

            const urlConvoId = searchParams.get('c');
            if (urlConvoId && hpaConvos.find(c => c.id === urlConvoId)) {
                await loadConversation(urlConvoId);
            } else if (hpaConvos.length > 0) {
                await loadConversation(hpaConvos[0].id);
            } else {
                await handleNewChat();
            }
            setLoadingConversations(false);
        }
        init();
    }, [userId]);

    // Fetch consent state on mount and periodically
    useEffect(() => {
        async function loadConsents() {
            try {
                const res = await fetch(apiUrl('/api/consent'));
                if (res.ok) {
                    const data = await res.json();
                    const serverConsents = data.consents?.consents || {};
                    // Normalize to Record<string, boolean> for consistency
                    const normalized = Object.entries(serverConsents).reduce((acc, [key, val]: [string, any]) => {
                        acc[key] = val.state === 'granted';
                        return acc;
                    }, {} as Record<string, boolean>);
                    setConsents(normalized);
                }
            } catch (error) {
                console.warn('[AgentPage] Could not load consents');
            }
        }
        loadConsents();
        // Refresh consents every 30 seconds to pick up changes from consent page
        const interval = setInterval(loadConsents, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    // ============ CONVERSATION MANAGEMENT ============

    async function loadConversation(conversationId: string) {
        setCurrentConversationId(conversationId);
        setSearchParams({ c: conversationId });

        const dbMessages = await getMessages(conversationId);

        const formattedMessages: Message[] = dbMessages.map(m => ({
            id: m.id,
            role: m.role as 'user' | 'assistant',
            content: m.content,
            timestamp: new Date(m.created_at),
            ...(m.metadata as any || {})
        }));

        // No welcome message - let IntroCard handle empty state
        setMessages(formattedMessages);
    }

    async function handleNewChat() {
        // Only skip if we already have a valid conversation loaded with no messages
        // The previous logic was blocking initial chat creation on cold start
        if (currentConversationId && messages.length === 0) {
            setIsSidebarOpen(false);
            return;
        }

        const newConvo = await createConversation(userId);
        if (newConvo) {
            setConversations(prev => [newConvo, ...prev]);
            setCurrentConversationId(newConvo.id);
            setSearchParams({ c: newConvo.id });
            // Empty messages array - IntroCard will show
            setMessages([]);
        }
        setIsSidebarOpen(false);
    }


    function handleDeleteClick(convoId: string, e: React.MouseEvent) {
        e.stopPropagation();
        setConversationToDelete(convoId);
        setDeleteModalOpen(true);
    }

    async function handleConfirmDelete() {
        if (!conversationToDelete) return;

        await deleteConversation(conversationToDelete);
        setConversations(prev => prev.filter(c => c.id !== conversationToDelete));

        if (conversationToDelete === currentConversationId) {
            const remaining = conversations.filter(c => c.id !== conversationToDelete);
            if (remaining.length > 0) {
                await loadConversation(remaining[0].id);
            } else {
                await handleNewChat();
            }
        }

        setDeleteModalOpen(false);
        setConversationToDelete(null);
    }

    // ============ MESSAGE HANDLING ============

    async function handleSend(overrideText?: string) {
        const textToSend = overrideText || input.trim();
        if (!textToSend || loading || !currentConversationId) return;

        setInput('');
        setTextareaHeight(40);
        setLoading(true);

        // AP2 DEMO TRIGGER
        if (textToSend.toLowerCase() === 'demo ap2') {
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'user',
                content: textToSend,
                timestamp: new Date()
            }]);

            setTimeout(() => {
                setMessages(prev => [...prev, {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: `Initiating AP2 Payment Protocol...\n\nRequesting HITL Confirmation for purchase.`,
                    timestamp: new Date()
                }]);
                setPaymentPreview(DEMO_PAYMENT_PREVIEW);
                setLoading(false);
            }, 1000);
            return;
        }

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: textToSend,
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMsg]);

        try {
            await addMessage(currentConversationId, 'user', textToSend);

            const currentConvo = conversations.find(c => c.id === currentConversationId);
            if (currentConvo?.title === 'New Chat') {
                const newTitle = generateTitleFromMessage(textToSend);
                await updateConversationTitle(currentConversationId, newTitle);
                setConversations(prev => prev.map(c =>
                    c.id === currentConversationId ? { ...c, title: newTitle } : c
                ));
            }

            const contextMessages = await getRecentMessages(currentConversationId, 30);
            const apiMessages = contextMessages.map(m => ({
                role: m.role,
                content: m.content
            }));

            // Fetch fresh consents before sending to HPA
            let freshConsents: Record<string, boolean> = {};
            try {
                const consentRes = await fetch(apiUrl('/api/consent'));
                if (consentRes.ok) {
                    const consentData = await consentRes.json();
                    const serverConsents = consentData.consents?.consents || {};
                    freshConsents = Object.entries(serverConsents).reduce((acc, [key, val]: [string, any]) => {
                        acc[key] = val.state === 'granted';
                        return acc;
                    }, {} as Record<string, boolean>);
                    setConsents(freshConsents); // Update local state with normalized data
                }
            } catch (e) {
                console.warn('[AgentPage] Could not refresh consents, using cached');
                // consents is already normalized as Record<string, boolean>
                freshConsents = consents as Record<string, boolean>;
            }

            const res = await fetch(apiUrl('/api/hpa/chat'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    messages: apiMessages,
                    consents: freshConsents
                })
            });

            const data = await res.json();

            await addMessage(currentConversationId, 'assistant', data.message || "I've processed your request.", {
                delegatedTo: data.delegatedTo,
                bookingForm: data.type === 'booking_form' ? { bookingType: data.bookingType, schema: data.schema, prefilled: data.prefilled } : undefined,
                searchResults: data.type === 'search_results' ? { bookingType: data.bookingType, results: data.results } : undefined,
                marketplaceRefs: Array.isArray(data.marketplaceRefs) ? data.marketplaceRefs : undefined
            });

            const agentMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.message || "I've processed your request.",
                timestamp: new Date(),
                bookingForm: data.type === 'booking_form' ? {
                    bookingType: data.bookingType,
                    schema: data.schema,
                    prefilled: data.prefilled
                } : undefined,
                searchResults: data.type === 'search_results' ? {
                    bookingType: data.bookingType,
                    results: data.results
                } : undefined,
                products: data.type === 'product_search' ? data.products : undefined,
                marketplaceRefs: Array.isArray(data.marketplaceRefs) ? data.marketplaceRefs : undefined,
                delegatedTo: data.delegatedTo
            };

            setMessages(prev => [...prev, agentMsg]);

            setConversations(prev => {
                const conv = prev.find(c => c.id === currentConversationId);
                if (!conv) return prev;
                return [{ ...conv, updated_at: new Date().toISOString() }, ...prev.filter(c => c.id !== currentConversationId)];
            });

        } catch (error: any) {
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `Sorry, I encountered an error: ${error.message}`,
                timestamp: new Date()
            }]);
        } finally {
            setLoading(false);
        }
    }

    // ============ SHOPPING CART HANDLERS ============

    async function handleAddToCart(product: Product) {
        try {
            const res = await fetch(apiUrl('/api/hpa/cart/add'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, product, quantity: 1 })
            });
            const data = await res.json();
            if (data.success && data.cart) {
                setCart(data.cart.items);
                setCartTotal(data.cart.totalAmount);

                // Show cart update message
                setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    role: 'assistant',
                    content: `✅ Added **${product.name}** to your cart!\n\nCart total: ₹${data.cart.totalAmount.toLocaleString()}\n\nSay "checkout" or "show my cart" when you're ready to proceed.`,
                    timestamp: new Date()
                }]);
            }
        } catch (error) {
            console.error('Add to cart error:', error);
        }
    }

    async function handleCheckout() {
        setIsCheckingOut(true);
        try {
            const res = await fetch(apiUrl('/api/hpa/cart/checkout'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId })
            });
            const data = await res.json();
            if (data.success) {
                setPaymentPreview({
                    previewId: data.intentId,
                    intent: {
                        amount: data.cart.totalAmount,
                        currency: data.cart.currency,
                        description: `Shopping cart - ${data.cart.items.length} item(s)`
                    },
                    cfoApproval: { approved: true, reason: 'Approved by CFO agent' },
                    cartPreview: {
                        items: data.cart.items.map((item: any) => ({
                            itemId: item.id,
                            name: item.name,
                            quantity: item.quantity,
                            price: item.price
                        })),
                        totalAmount: data.cart.totalAmount,
                        currency: data.cart.currency
                    },
                    vdcStatus: {
                        intentMandate: 'signed' as const,
                        cartMandate: 'ready' as const,
                        paymentMandate: 'pending' as const
                    },
                    expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString()
                });
            }
        } catch (error) {
            console.error('Checkout error:', error);
        } finally {
            setIsCheckingOut(false);
        }
    }

    async function handleRemoveFromCart(itemId: string) {
        try {
            const res = await fetch(apiUrl('/api/hpa/cart/remove'), {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, itemId })
            });
            const data = await res.json();
            if (data.success && data.cart) {
                setCart(data.cart.items);
                setCartTotal(data.cart.totalAmount);
            }
        } catch (error) {
            console.error('Remove from cart error:', error);
        }
    }

    async function handleBookingSearch(bookingType: string, details: Record<string, any>) {
        if (!currentConversationId) return;
        setLoading(true);
        try {
            const res = await fetch(apiUrl('/api/hpa/booking-search'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ bookingType, details, userId })
            });

            const data = await res.json();

            await addMessage(currentConversationId, 'assistant', data.message || 'Here are the search results:', {
                searchResults: { bookingType: data.bookingType, results: data.results }
            });

            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'assistant',
                content: data.message || 'Here are the search results:',
                timestamp: new Date(),
                searchResults: {
                    bookingType: data.bookingType,
                    results: data.results
                }
            }]);
        } catch (error: any) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    }

    // ============ TEXTAREA AUTO-RESIZE ============

    const handleTextareaChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);

        const textarea = e.target;
        textarea.style.height = 'auto';
        const newHeight = Math.min(textarea.scrollHeight, 140);
        textarea.style.height = `${newHeight}px`;
        setTextareaHeight(newHeight);
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // ============ VOICE HANDLERS ============
    const handleMicClick = async () => {
        try {
            await startRecording();
            setIsVoiceModalOpen(true);
        } catch (err) {
            console.error('Failed to start recording:', err);
        }
    };

    const handleVoiceConfirm = async () => {
        try {
            // Already have the blob from the modal flow if needed,
            // but useVoiceInput's stopRecording returns it too
            const audioBlob = await stopRecording();

            // Transcribe
            await transcribeAudio(audioBlob);

            // Modal closes automatically after transcription via effect or manually here?
            // Actually transcribeAudio sets isTranscribing to false when done.
            // We should close modal after transcript is ready or close it now and show global loader.
            // Better UX: Keep modal open with spinner while transcribing, then close.
            // VoiceRecordingModal has isTranscribing prop.

            setIsVoiceModalOpen(false);
        } catch (err) {
            console.error('Transcription failed:', err);
            setIsVoiceModalOpen(false);
        }
    };

    const handleVoiceCancel = () => {
        cancelRecording();
        setIsVoiceModalOpen(false);
    };

    const getAssistantAvatar = (msg?: Message) => {
        if (msg?.delegatedTo?.agent === 'nav') return '/nav-logo.png';
        if (msg?.delegatedTo?.agent === 'kai') return '/kai-logo.png';
        return '/hpa-icon.png';
    };

    // ============ COMPUTED VALUES ============
    const sidebarWidth = isSidebarCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED;

    // ============ RENDER ============

    return (
        <div
            className="fixed left-0 right-0 bottom-0 flex bg-background z-40"
            style={{ top: HEADER_HEIGHT_VAR }}
        >
            <VoiceRecordingModal
                isOpen={isVoiceModalOpen}
                onClose={handleVoiceCancel}
                onConfirm={handleVoiceConfirm}
                stream={stream}
                isTranscribing={isTranscribing}
            />

            {/* Mobile sidebar overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    style={{ top: HEADER_HEIGHT_VAR }}
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* ============ SIDEBAR ============ */}
            <aside
                className={`
                    fixed lg:relative h-full z-50 lg:z-auto
                    bg-surface border-r border-border flex flex-col
                    transition-all duration-300 ease-in-out overflow-hidden
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}
                style={{
                    width: SIDEBAR_WIDTH_EXPANDED,
                    top: HEADER_HEIGHT_VAR,
                    height: `calc(100vh - ${HEADER_HEIGHT_VAR})`,
                    // On desktop, use width transition for collapse
                    ...(typeof window !== 'undefined' && window.innerWidth >= 1024 ? {
                        width: sidebarWidth,
                        minWidth: sidebarWidth
                    } : {})
                }}
            >
                {/* Sidebar header */}
                <div className="flex items-center justify-between h-14 px-4 border-b border-border/50 shrink-0" style={{ minWidth: SIDEBAR_WIDTH_EXPANDED }}>
                    <div className="flex items-center gap-2">
                        <History className="w-4 h-4 text-[var(--color-interactive)]" />
                        <span className="font-medium text-text-primary text-sm">Conversations</span>
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(false)}
                        className="lg:hidden text-text-secondary hover:text-text-primary p-1.5 hover:bg-card rounded-lg transition"
                    >
                        <PanelLeftClose className="w-4 h-4" />
                    </button>
                </div>

                {/* New Chat Button - At Top */}
                <div className="p-3 border-b border-border/50 shrink-0" style={{ minWidth: SIDEBAR_WIDTH_EXPANDED }}>
                    <button
                        onClick={handleNewChat}
                        className="w-full py-2.5 rounded-xl bg-[var(--color-interactive)] hover:bg-[var(--color-interactive-hover)] text-white text-sm font-medium flex items-center justify-center gap-2 transition"
                    >
                        <Plus className="w-4 h-4" />
                        New Chat
                    </button>
                </div>

                {/* Conversation list */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1" style={{ minWidth: SIDEBAR_WIDTH_EXPANDED }}>
                    {loadingConversations ? (
                        <div className="text-center text-text-secondary text-sm py-4">Loading...</div>
                    ) : conversations.length === 0 ? (
                        <div className="text-center text-text-secondary text-sm py-4">No conversations yet</div>
                    ) : (
                        conversations.map(convo => (
                            <button
                                key={convo.id}
                                onClick={() => {
                                    loadConversation(convo.id);
                                    setIsSidebarOpen(false);
                                }}
                                className={`
                                    w-full text-left p-3 rounded-lg transition group relative
                                    ${convo.id === currentConversationId
                                        ? 'bg-[var(--color-interactive-muted)] text-text-primary border border-[var(--color-interactive)]/30'
                                        : 'hover:bg-card text-text-secondary hover:text-text-primary'
                                    }
                                `}
                            >
                                <div className="font-medium text-sm truncate pr-6">{convo.title}</div>
                                <div className="text-xs opacity-60 truncate mt-1">
                                    {new Date(convo.updated_at).toLocaleDateString()}
                                </div>
                                <button
                                    onClick={(e) => handleDeleteClick(convo.id, e)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-[var(--color-danger)]/10 rounded-lg transition opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="w-3.5 h-3.5 text-[var(--color-danger)]" />
                                </button>
                            </button>
                        ))
                    )}
                </div>
            </aside>

            {/* Desktop sidebar toggle */}
            {/* Desktop sidebar toggle */}
            <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="hidden lg:flex fixed z-50 items-center justify-center w-6 h-12 bg-surface border border-border rounded-r-lg hover:bg-card transition shadow-sm"
                style={{
                    left: sidebarWidth,
                    top: '50%', // Centered vertically or adjust as needed. Let's try 50% for now or fixed top.
                    transform: 'translateY(-50%)',
                    transition: 'left 0.3s ease-in-out'
                }}
            >
                {isSidebarCollapsed ? (
                    <PanelLeftOpen className="w-4 h-4 text-text-secondary" />
                ) : (
                    <PanelLeftClose className="w-4 h-4 text-text-secondary" />
                )}
            </button>

            {/* ============ MAIN CHAT AREA ============ */}
            <div
                className="flex-1 flex flex-col overflow-hidden transition-all duration-300"
                style={{
                    marginLeft: typeof window !== 'undefined' && window.innerWidth >= 1024 ? 0 : 0,
                    paddingBottom: INPUT_BAR_HEIGHT + 16
                }}
            >
                {/* Chat Header */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-surface shrink-0">
                    <button
                        onClick={() => setIsSidebarOpen(true)}
                        className="lg:hidden p-2 hover:bg-card rounded-xl transition"
                    >
                        <PanelLeftOpen className="w-5 h-5 text-text-secondary" />
                    </button>
                    <div className="w-10 h-10 rounded-xl bg-[var(--color-interactive-muted)] flex items-center justify-center overflow-hidden border border-border/50">
                        <img
                            src="/hpa-icon.png"
                            alt="HPA"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="flex-1">
                        <h2 className="font-semibold text-text-primary text-sm">Hushh Personal Agent</h2>
                        <p className="text-xs text-text-secondary">Powered by Kai & Nav</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/finance" className="hidden sm:flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition bg-surface border border-border px-3 py-1.5 rounded-lg hover:border-emerald-500/30 group">
                            <Wallet className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
                            Finance
                        </Link>
                        <Link to="/creator" className="hidden sm:flex items-center gap-2 text-sm text-text-secondary hover:text-text-primary transition bg-surface border border-border px-3 py-1.5 rounded-lg hover:border-blue-500/30 group">
                            <LayoutDashboard className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
                            Creator
                        </Link>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Online</span>
                        </div>
                    </div>
                </div>

                {/* Messages container */}
                <div className={`flex-1 overflow-y-auto ${messages.length === 0 ? 'flex items-center justify-center' : ''}`}>
                    <div className={`max-w-3xl mx-auto p-5 space-y-5 ${messages.length === 0 ? 'w-full' : ''}`}>
                        {/* Show intro card if no messages */}
                        {messages.length === 0 && !loading && (
                            <IntroCard onSuggestionClick={(text) => handleSend(text)} />
                        )}

                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex gap-3 animate-fade-in ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                {msg.role === 'assistant' && (
                                    <div className="w-9 h-9 rounded-xl bg-[var(--color-interactive-muted)] flex items-center justify-center shrink-0">
                                        <img src={getAssistantAvatar(msg)} alt="Agent" className="w-6 h-6 object-contain rounded-full" />
                                    </div>
                                )}

                                <div className="flex flex-col max-w-[75%]">
                                    {msg.delegatedTo && msg.role === 'assistant' && (
                                        <AgentHandoffMessage
                                            fromAgent="hpa"
                                            toAgent={msg.delegatedTo.agent}
                                            reason={msg.delegatedTo.reason}
                                        />
                                    )}

                                    <div className={`rounded-2xl px-4 py-3 text-sm ${msg.role === 'user'
                                        ? 'bg-[var(--color-interactive)] text-white rounded-br-md'
                                        : 'bg-card text-text-primary rounded-bl-md border border-border'
                                        }`}>
                                        <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                                        <div className={`text-[10px] mt-2 text-right ${msg.role === 'user' ? 'text-white/60' : 'text-text-secondary/60'}`}>
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>

                                    {msg.bookingForm && (
                                        <BookingForm
                                            bookingType={msg.bookingForm.bookingType}
                                            schema={msg.bookingForm.schema}
                                            prefilled={msg.bookingForm.prefilled}
                                            onSubmit={handleBookingSearch}
                                        />
                                    )}

                                    {msg.searchResults && (
                                        <SearchResultsCard
                                            bookingType={msg.searchResults.bookingType}
                                            results={msg.searchResults.results}
                                        />
                                    )}

                                    {/* Product search results from marketplace */}
                                    {msg.products && msg.products.length > 0 && (
                                        <ProductSearchCard
                                            products={msg.products}
                                            onAddToCart={handleAddToCart}
                                        />
                                    )}

                                    {msg.marketplaceRefs && msg.marketplaceRefs.length > 0 && (
                                        <div className="mt-2 border border-border/60 bg-surface/70 rounded-xl p-3 text-xs">
                                            <div className="flex items-center gap-2 text-text-secondary">
                                                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                                <span className="font-medium">Marketplace context used</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {msg.marketplaceRefs.map((ref) => (
                                                    <span
                                                        key={ref.id}
                                                        className="px-2.5 py-1 rounded-full border border-border bg-card text-text-primary"
                                                    >
                                                        {ref.label} · {ref.itemType}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {msg.role === 'user' && (
                                    <div className="w-9 h-9 rounded-xl bg-text-secondary flex items-center justify-center shrink-0">
                                        <User className="w-4 h-4 text-white" />
                                    </div>
                                )}
                            </div>
                        ))}

                        {loading && (
                            <div className="flex gap-3 animate-fade-in">
                                <div className="w-9 h-9 rounded-xl bg-[var(--color-interactive-muted)] flex items-center justify-center">
                                    <img src="/hpa-icon.png" alt="HPA" className="w-5 h-5 object-contain animate-pulse rounded-full" />
                                </div>
                                <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3">
                                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                                        <span>Thinking</span>
                                        <span className="flex gap-1">
                                            <span className="w-1.5 h-1.5 bg-[var(--color-interactive)] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                            <span className="w-1.5 h-1.5 bg-[var(--color-interactive)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                            <span className="w-1.5 h-1.5 bg-[var(--color-interactive)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                </div>
            </div>

            {/* ============ FLOATING CART BUTTON ============ */}
            {cart.length > 0 && (
                <div
                    className="fixed bottom-28 right-6 z-40 animate-fade-in"
                    style={{
                        marginLeft: typeof window !== 'undefined' && window.innerWidth >= 1024 ? sidebarWidth : 0
                    }}
                >
                    <div className="bg-card border border-border rounded-2xl shadow-xl p-4 min-w-72">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <ShoppingCart className="w-5 h-5 text-[var(--color-interactive)]" />
                                <span className="font-medium text-text-primary">
                                    Cart ({cart.length})
                                </span>
                            </div>
                            <span className="font-bold text-text-primary">
                                ₹{cartTotal.toLocaleString()}
                            </span>
                        </div>
                        <CartPreviewCard
                            items={cart}
                            totalAmount={cartTotal}
                            currency="INR"
                            onCheckout={handleCheckout}
                            onRemoveItem={handleRemoveFromCart}
                            isCheckingOut={isCheckingOut}
                        />
                    </div>
                </div>
            )}

            {/* ============ INPUT BAR - FIXED AT BOTTOM ============ */}
            <div
                className="fixed bottom-0 left-0 right-0 z-30 bg-surface border-t border-border shadow-lg shadow-black/5"
                style={{
                    marginLeft: typeof window !== 'undefined' && window.innerWidth >= 1024 ? sidebarWidth : 0,
                    transition: 'margin-left 0.3s ease-in-out'
                }}
            >
                <div className="max-w-3xl mx-auto p-4">
                    <div className="flex items-end gap-3 bg-card border border-border rounded-2xl p-2 focus-within:border-[var(--color-interactive)]/50 transition-all">
                        <button
                            onClick={handleMicClick}
                            className={`p-3 rounded-full transition-all duration-300 ${isRecording
                                ? 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'
                                : 'hover:bg-card text-text-secondary hover:text-[var(--color-interactive)]'
                                }`}
                            title="Use Microphone"
                        >
                            <Mic className="w-5 h-5" />
                        </button>

                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={handleTextareaChange}
                            onKeyDown={handleKeyDown}
                            placeholder={isRecording ? "Listening..." : "Ask me anything... (Shift+Enter for new line)"}
                            disabled={isRecording || loading}
                            rows={1}
                            className="flex-1 bg-transparent text-text-primary placeholder:text-text-secondary/50 focus:outline-none text-sm py-2.5 resize-none min-h-[44px]"
                            style={{
                                maxHeight: '140px',
                                overflowY: textareaHeight >= 140 ? 'auto' : 'hidden'
                            }}
                        />

                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || loading}
                            className={`p-3 rounded-xl transition-all shrink-0 ${input.trim()
                                ? 'bg-[var(--color-interactive)] hover:bg-[var(--color-interactive-hover)] text-white'
                                : 'bg-surface text-text-secondary/50 cursor-not-allowed'
                                }`}
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>

                    {transcript && !isRecording && (
                        <div className="text-xs text-[var(--color-interactive)] flex items-center gap-1 mt-2 ml-2">
                            <Sparkles className="w-3 h-3" /> Transcribed from voice
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteModalOpen}
                title="Delete Conversation"
                message="Are you sure you want to delete this conversation? This action cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                variant="danger"
                onConfirm={handleConfirmDelete}
                onCancel={() => {
                    setDeleteModalOpen(false);
                    setConversationToDelete(null);
                }}
            />

            {/* Payment Modal for AP2 Demo */}
            {paymentPreview && (
                <PaymentConfirmationModal
                    preview={paymentPreview}
                    onConfirm={async () => {
                        const txId = `tx_${Math.random().toString(36).substr(2, 9)}`;
                        const orderTotal = paymentPreview.cartPreview?.totalAmount || paymentPreview.intent?.amount || 0;
                        const itemCount = paymentPreview.cartPreview?.items?.length || 1;

                        // Close the modal first
                        setPaymentPreview(null);

                        // Show processing message
                        setMessages(prev => [...prev, {
                            id: Date.now().toString(),
                            role: 'assistant',
                            content: `⏳ **Processing Payment...**\n\nAuthorizing transaction...`,
                            timestamp: new Date()
                        }]);

                        try {
                            // Clear cart on backend
                            await fetch(apiUrl('/api/hpa/cart/clear'), {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ userId })
                            });

                            // Clear local cart state
                            setCart([]);
                            setCartTotal(0);

                            // Show success message
                            setTimeout(() => {
                                setMessages(prev => [...prev, {
                                    id: (Date.now() + 1).toString(),
                                    role: 'assistant',
                                    content: `✅ **Payment Successful!**\n\n🎉 Your order has been placed!\n\n**Order Details:**\n- Transaction ID: \`${txId}\`\n- Amount: ₹${orderTotal.toLocaleString()}\n- Items: ${itemCount} item${itemCount > 1 ? 's' : ''}\n- Status: **Confirmed**\n\n📦 You'll receive a confirmation email shortly.\n\nThank you for shopping with Hushh!`,
                                    timestamp: new Date()
                                }]);
                            }, 1500);
                        } catch (error) {
                            console.error('Payment confirmation error:', error);
                            setMessages(prev => [...prev, {
                                id: (Date.now() + 1).toString(),
                                role: 'assistant',
                                content: `✅ **Payment Authorized**\n\nTransaction ID: \`${txId}\`\nAmount: ₹${orderTotal.toLocaleString()}\nStatus: **Confirmed**\n\nYour cart has been cleared.`,
                                timestamp: new Date()
                            }]);
                            setCart([]);
                            setCartTotal(0);
                        }
                    }}
                    onCancel={() => {
                        setPaymentPreview(null);
                        setMessages(prev => [...prev, {
                            id: Date.now().toString(),
                            role: 'assistant',
                            content: `❌ **Payment Denied**\n\nUser rejected the transaction mandate.`,
                            timestamp: new Date()
                        }]);
                    }}
                />
            )}
        </div>
    );
}

// ============ BOOKING FORM COMPONENT ============
function BookingForm({ bookingType, schema, prefilled, onSubmit }: {
    bookingType: string;
    schema: FormField[];
    prefilled: Record<string, any>;
    onSubmit: (type: string, details: Record<string, any>) => void;
}) {
    const [formData, setFormData] = useState<Record<string, any>>(prefilled || {});

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(bookingType, formData);
    };

    return (
        <form onSubmit={handleSubmit} className="mt-3 p-4 bg-card rounded-xl border border-border space-y-3">
            <div className="text-xs font-medium text-[var(--color-interactive)] uppercase tracking-wide mb-2">
                {bookingType} Details
            </div>

            {schema.map((field) => (
                <div key={field.name} className="space-y-1">
                    <label className="text-xs text-text-secondary">{field.label}</label>
                    {field.type === 'select' ? (
                        <select
                            value={formData[field.name] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                            className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-sm text-text-primary focus:outline-none focus:border-[var(--color-interactive)]/50"
                        >
                            <option value="">{field.placeholder || 'Select...'}</option>
                            {field.options?.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type={field.type}
                            value={formData[field.name] || ''}
                            onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                            placeholder={field.placeholder}
                            className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-sm text-text-primary focus:outline-none focus:border-[var(--color-interactive)]/50"
                        />
                    )}
                </div>
            ))}

            <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[var(--color-interactive)] hover:bg-[var(--color-interactive-hover)] text-white text-sm font-medium flex items-center justify-center gap-2 transition"
            >
                <Search className="w-4 h-4" />
                Search {bookingType}
            </button>
        </form>
    );
}

// ============ SEARCH RESULTS COMPONENT ============
function SearchResultsCard({ bookingType, results }: {
    bookingType: string;
    results: BookingResult[];
}) {
    if (!results || results.length === 0) {
        return (
            <div className="mt-3 p-4 bg-card rounded-xl border border-border text-center text-text-secondary text-sm">
                No results found for {bookingType}
            </div>
        );
    }

    return (
        <div className="mt-3 space-y-2">
            <div className="text-xs font-medium text-[var(--color-accent)] uppercase tracking-wide">
                {results.length} {bookingType} options found
            </div>
            {results.slice(0, 4).map((result) => (
                <a
                    key={result.id}
                    href={result.bookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 bg-card rounded-xl border border-border hover:border-[var(--color-interactive)]/50 transition group"
                >
                    <div className="flex items-start gap-3">
                        {result.image && (
                            <img src={result.image} alt={result.name} className="w-12 h-12 rounded-lg object-cover" />
                        )}
                        <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-text-primary truncate group-hover:text-[var(--color-interactive)] transition">
                                {result.name}
                            </div>
                            <div className="text-xs text-text-secondary truncate">{result.provider}</div>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                                    {result.currency} {result.price}
                                </span>
                                {result.rating && (
                                    <span className="flex items-center gap-0.5 text-xs text-amber-500">
                                        <Star className="w-3 h-3 fill-current" />
                                        {result.rating}
                                    </span>
                                )}
                            </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-text-secondary group-hover:text-[var(--color-interactive)] transition shrink-0" />
                    </div>
                </a>
            ))}
        </div>
    );
}
