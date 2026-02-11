import { useState, useRef, useEffect, FormEvent } from 'react';
import { apiUrl } from '../../config/api';
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

interface CFOChatProps {
    mode: 'demo' | 'real';
    initialQuery?: string;
}

export default function CFOChat({ mode, initialQuery }: CFOChatProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Hello! I'm your personal CFO. I can help you with:\n\n• **Portfolio analysis** - Understanding your asset allocation\n• **Spending insights** - Finding ways to save more\n• **Tax optimization** - General strategies (not professional advice)\n• **Investment ideas** - Based on your goals and risk tolerance\n\nWhat would you like to discuss today?",
            timestamp: new Date(),
        }
    ]);
    const [input, setInput] = useState(initialQuery || '');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (initialQuery) {
            handleSubmit(new Event('submit') as any);
        }
    }, [initialQuery]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = {
            role: 'user',
            content: input.trim(),
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch(apiUrl('/api/cfo/chat'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, userMessage].map(m => ({
                        role: m.role,
                        content: m.content,
                    })),
                    mode,
                }),
            });

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error);
            }

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: data.response,
                timestamp: new Date(),
            }]);
        } catch (error: any) {
            console.error('CFO chat error:', error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "I apologize, but I encountered an error. Please try again or rephrase your question.",
                timestamp: new Date(),
            }]);
        } finally {
            setIsLoading(false);
            inputRef.current?.focus();
        }
    };

    const suggestedQuestions = [
        "How's my portfolio doing?",
        "Analyze my spending",
        "How can I save more?",
        "Tax tips for this year",
    ];

    const handleSuggestion = (question: string) => {
        setInput(question);
        inputRef.current?.focus();
    };

    return (
        <div className="bg-surface border border-border rounded-2xl flex flex-col h-[600px] shadow-lg">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500">
                    <Bot className="w-5 h-5 text-text-primary" />
                </div>
                <div>
                    <h2 className="font-semibold text-text-primary">Your Personal CFO</h2>
                    <p className="text-xs text-text-secondary">Powered by AI • {mode === 'demo' ? 'Demo Mode' : 'Live Data'}</p>
                </div>
                <div className="ml-auto flex items-center gap-1 text-xs text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Online
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message, idx) => (
                    <div
                        key={idx}
                        className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        {message.role === 'assistant' && (
                            <div className="shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                                <Bot className="w-4 h-4 text-text-primary" />
                            </div>
                        )}
                        <div
                            className={`max-w-[80%] rounded-2xl px-4 py-3 ${message.role === 'user'
                                ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/50'
                                : 'bg-card text-text-primary border border-border/50'
                                }`}
                        >
                            <div className="whitespace-pre-wrap text-sm leading-relaxed prose prose-invert prose-sm max-w-none">
                                {formatMessage(message.content)}
                            </div>
                            <div className="text-[10px] text-text-secondary mt-2 opacity-70">
                                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                        {message.role === 'user' && (
                            <div className="shrink-0 w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center">
                                <User className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            </div>
                        )}
                    </div>
                ))}

                {isLoading && (
                    <div className="flex gap-3">
                        <div className="shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                            <Bot className="w-4 h-4 text-text-primary" />
                        </div>
                        <div className="bg-card rounded-2xl px-4 py-3 flex items-center gap-2 border border-border/50">
                            <Loader2 className="w-4 h-4 animate-spin text-emerald-500" />
                            <span className="text-sm text-text-secondary">Analyzing...</span>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Suggested Questions (only show if few messages) */}
            {messages.length <= 2 && (
                <div className="px-4 pb-2">
                    <div className="flex flex-wrap gap-2">
                        {suggestedQuestions.map((q, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSuggestion(q)}
                                className="px-3 py-1.5 text-xs bg-surface hover:bg-card text-text-secondary border border-border rounded-full transition flex items-center gap-1 shadow-sm"
                            >
                                <Sparkles className="w-3 h-3 text-amber-500" />
                                {q}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-border">
                <div className="flex gap-2">
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask your CFO anything..."
                        className="flex-1 bg-surface border border-border rounded-xl px-4 py-3 text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/25 transition shadow-inner"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className={`px-4 rounded-xl transition flex items-center justify-center shadow-md ${input.trim() && !isLoading
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:scale-105 active:scale-95 text-white'
                            : 'bg-border text-text-secondary cursor-not-allowed'
                            }`}
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </form>
        </div>
    );
}

// Format markdown-like content
function formatMessage(content: string): string {
    // Convert **bold** to styled text (handled by prose)
    // Convert bullet points
    return content;
}
