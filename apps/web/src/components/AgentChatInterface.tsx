import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Sparkles, User, Shield } from 'lucide-react';
import { BookingFormWrapper, SearchResults, BookingResult } from './BookingForms';
import './AgentChatInterface.css';

interface FormField {
    name: string;
    label: string;
    type: 'text' | 'date' | 'time' | 'number' | 'select';
    placeholder?: string;
    options?: { value: string; label: string }[];
    required?: boolean;
    defaultValue?: string | number;
}

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: Date;
    agent?: 'kai' | 'nav';
    isThinking?: boolean;
    paymentPreview?: {
        amount: number;
        description: string;
        previewId: string;
        cfoApproval?: string;
    };
    bookingForm?: {
        bookingType: 'flight' | 'hotel' | 'restaurant' | 'cab' | 'movie' | 'spa';
        schema: FormField[];
        prefilled: Record<string, any>;
    };
    searchResults?: {
        bookingType: string;
        results: BookingResult[];
    };
}

interface AgentChatInterfaceProps {
    agent: 'kai' | 'nav';
    onSendMessage: (message: string) => Promise<any>;
    onConfirmPayment?: (previewId: string) => Promise<void>;
    onBookingSearch?: (bookingType: string, details: Record<string, any>) => Promise<any>;
    quickActions?: Array<{ label: string; message: string }>;
    threadId?: string;
}

export const AgentChatInterface: React.FC<AgentChatInterfaceProps> = ({
    agent,
    onSendMessage,
    onConfirmPayment,
    onBookingSearch,
    quickActions = [],
    threadId
}) => {
    // Welcome message for this agent
    const welcomeMessage: Message = {
        id: 'welcome',
        role: 'assistant',
        content: agent === 'kai'
            ? "Hey! I'm Kai, your personal optimization agent. I help you buy, sell, negotiate, and make the best financial moves. What's your next hustle?"
            : "Hi! I'm Nav, your creator monetization agent. I help you price brand deals, track your pipeline, and protect your data sovereignty. What are you working on?",
        timestamp: new Date(),
        agent
    };

    // Load messages from localStorage
    const getStoredMessages = (): Message[] => {
        if (typeof window === 'undefined') return [welcomeMessage];
        try {
            const key = `hushh_${agent}_messages`;
            const stored = localStorage.getItem(key);
            if (stored) {
                const parsed = JSON.parse(stored);
                return parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
            }
        } catch (e) {
            console.warn(`Failed to load ${agent} messages from localStorage`);
        }
        return [welcomeMessage];
    };

    const [messages, setMessages] = useState<Message[]>(getStoredMessages);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Save messages to localStorage whenever they change
    useEffect(() => {
        if (messages.length > 0 && !threadId) {
            const key = `hushh_${agent}_messages`;
            localStorage.setItem(key, JSON.stringify(messages));
        }
    }, [messages, agent, threadId]);

    useEffect(() => {
        if (!threadId) return;
        import('../services/chatService').then(async ({ getMessages }) => {
            const stored = await getMessages(threadId);
            if (stored.length > 0) {
                setMessages(stored.map(m => ({
                    id: m.id,
                    role: m.role,
                    content: m.content,
                    timestamp: new Date(m.created_at),
                    agent
                })));
            }
        }).catch(() => {});
    }, [threadId, agent]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const thinkingMessage: Message = {
            id: 'thinking',
            role: 'assistant',
            content: '',
            timestamp: new Date(),
            agent,
            isThinking: true
        };
        setMessages(prev => [...prev, thinkingMessage]);

        try {
            const response = await onSendMessage(input);

            setMessages(prev => {
                const filtered = prev.filter(m => m.id !== 'thinking');

                const resolvedMessage = typeof response === 'string'
                    ? response
                    : response.message || response.content || '';

                const aiMessage: Message = {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: resolvedMessage,
                    timestamp: new Date(),
                    agent,
                    // Handle payment preview
                    paymentPreview: response.type === 'payment_preview' ? {
                        amount: response.preview?.cartPreview?.totalAmount || response.preview?.totalAmount || 0,
                        description: response.preview?.intent?.description || response.message || '',
                        previewId: response.preview?.previewId || '',
                        cfoApproval: response.preview?.cfoApproval?.reason
                    } : undefined,
                    // Handle booking form
                    bookingForm: response.type === 'booking_form' ? {
                        bookingType: response.bookingType,
                        schema: response.schema,
                        prefilled: response.prefilled
                    } : undefined,
                    // Handle search results
                    searchResults: response.type === 'search_results' ? {
                        bookingType: response.bookingType,
                        results: response.results
                    } : undefined
                };

                return [...filtered, aiMessage];
            });
        } catch (error: any) {
            console.error('Chat error:', error);
            // Show error message to user instead of silent failure
            setMessages(prev => {
                const filtered = prev.filter(m => m.id !== 'thinking');
                const errorMessage: Message = {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: `❌ Sorry, I encountered an error: ${error?.message || 'Unknown error'}. Please try again.`,
                    timestamp: new Date(),
                    agent
                };
                return [...filtered, errorMessage];
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleBookingFormSubmit = async (bookingType: string, details: Record<string, any>) => {
        setIsLoading(true);

        // Add a thinking message
        const thinkingMessage: Message = {
            id: 'searching',
            role: 'assistant',
            content: '',
            timestamp: new Date(),
            agent,
            isThinking: true
        };
        setMessages(prev => [...prev, thinkingMessage]);

        try {
            // Call the booking search API
            const response = onBookingSearch
                ? await onBookingSearch(bookingType, details)
                : await onSendMessage(`BOOKING_SEARCH:${JSON.stringify({ type: bookingType, details })}`);

            setMessages(prev => {
                const filtered = prev.filter(m => m.id !== 'searching');

                const resultsMessage: Message = {
                    id: (Date.now() + 2).toString(),
                    role: 'assistant',
                    content: response.message || `Found ${response.results?.length || 0} options!`,
                    timestamp: new Date(),
                    agent,
                    searchResults: {
                        bookingType: response.bookingType || bookingType,
                        results: response.results || []
                    }
                };

                return [...filtered, resultsMessage];
            });
        } catch (error) {
            setMessages(prev => prev.filter(m => m.id !== 'searching'));
            console.error('Search error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBookingFormCancel = () => {
        // Remove the last message if it contains a booking form
        setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last?.bookingForm) {
                return prev.slice(0, -1);
            }
            return prev;
        });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleQuickAction = (message: string) => {
        setInput(message);
        inputRef.current?.focus();
    };

    const handleVoiceToggle = () => {
        setIsListening(!isListening);
    };

    const handleConfirmPayment = async (previewId: string) => {
        if (onConfirmPayment) {
            await onConfirmPayment(previewId);
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'system',
                content: '✅ Payment confirmed successfully!',
                timestamp: new Date()
            }]);
        }
    };

    const getAgentColor = () => {
        return agent === 'kai' ? 'from-emerald-500 to-teal-500' : 'from-purple-500 to-violet-500';
    };

    const getAgentLogo = () => {
        return agent === 'kai' ? '/kai-logo.png' : '/nav-logo.png';
    };

    return (
        <div className="agent-chat-interface">
            {/* Hushh Brand Header */}
            <div className="hushh-brand-header">
                <span className="hushh-logo">hushh</span>
                <span className="hushh-tagline">personal agent</span>
            </div>

            {/* Chat Header */}
            <div className="chat-header">
                <div className={`agent-avatar-lg bg-gradient-to-br ${getAgentColor()}`}>
                    <img src={getAgentLogo()} alt={agent === 'kai' ? 'Kai' : 'Nav'} className="w-8 h-8 object-contain" />
                </div>
                <div className="chat-header-info">
                    <h2>{agent === 'kai' ? 'Kai' : 'Nav'}</h2>
                    <span>{agent === 'kai' ? 'Your CFO' : 'Your Lifestyle Assistant'}</span>
                </div>
                <div className="agent-status-badge">
                    <div className="status-dot-live" />
                    Online
                </div>
            </div>

            {/* Messages */}
            <div className="chat-messages">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`chat-bubble ${msg.role} ${msg.isThinking ? 'thinking' : ''}`}
                    >
                        {msg.role === 'assistant' && (
                            <div className={`bubble-avatar bg-gradient-to-br ${getAgentColor()}`}>
                                {msg.isThinking ? <Sparkles className="w-4 h-4 animate-pulse" /> : (
                                    <img src={getAgentLogo()} alt={agent === 'kai' ? 'Kai' : 'Nav'} className="w-4 h-4 object-contain" />
                                )}
                            </div>
                        )}
                        {msg.role === 'user' && (
                            <div className="bubble-avatar user-avatar">
                                <User className="w-4 h-4" />
                            </div>
                        )}

                        <div className="bubble-content">
                            {msg.isThinking ? (
                                <div className="thinking-dots">
                                    <span className="dot" />
                                    <span className="dot" />
                                    <span className="dot" />
                                    <span className="thinking-text">
                                        {agent === 'nav' ? 'Searching options...' : 'Consulting Gemini AI...'}
                                    </span>
                                </div>
                            ) : (
                                <>
                                    <p className="bubble-text">{msg.content}</p>

                                    {/* Booking Form */}
                                    {msg.bookingForm && (
                                        <BookingFormWrapper
                                            bookingType={msg.bookingForm.bookingType}
                                            schema={msg.bookingForm.schema}
                                            prefilled={msg.bookingForm.prefilled}
                                            onSubmit={handleBookingFormSubmit}
                                            onCancel={handleBookingFormCancel}
                                        />
                                    )}

                                    {/* Search Results */}
                                    {msg.searchResults && (
                                        <SearchResults
                                            bookingType={msg.searchResults.bookingType}
                                            results={msg.searchResults.results}
                                        />
                                    )}

                                    {/* Payment Preview */}
                                    {msg.paymentPreview && (
                                        <div className="inline-payment-preview">
                                            <div className="preview-header">
                                                <Shield className="w-4 h-4 text-emerald-400" />
                                                <span>Payment Ready</span>
                                            </div>
                                            <div className="preview-amount">
                                                ${msg.paymentPreview.amount.toLocaleString()}
                                            </div>
                                            <p className="preview-desc">{msg.paymentPreview.description}</p>
                                            {msg.paymentPreview.cfoApproval && (
                                                <div className="cfo-approval-badge">
                                                    ✅ {msg.paymentPreview.cfoApproval}
                                                </div>
                                            )}
                                            <div className="preview-actions">
                                                <button
                                                    className="btn-confirm-payment"
                                                    onClick={() => handleConfirmPayment(msg.paymentPreview!.previewId)}
                                                >
                                                    Confirm Payment
                                                </button>
                                                <button className="btn-cancel-payment">
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            <span className="bubble-time">
                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            {quickActions.length > 0 && (
                <div className="quick-actions-bar">
                    {quickActions.map((action, idx) => (
                        <button
                            key={idx}
                            className="quick-action-chip"
                            onClick={() => handleQuickAction(action.message)}
                        >
                            {action.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Input Area */}
            <div className="chat-input-area">
                <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Ask ${agent === 'kai' ? 'Kai' : 'Nav'} anything...`}
                    rows={1}
                    disabled={isLoading}
                />
                <div className="input-actions">
                    <button
                        className={`voice-btn ${isListening ? 'active' : ''}`}
                        onClick={handleVoiceToggle}
                    >
                        {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>
                    <button
                        className="send-btn"
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};
