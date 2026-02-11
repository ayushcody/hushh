import { useState } from 'react';
import { useUser } from '../../context/UserContext';
import { useDataMode } from '../../context/DataModeContext';
import { AgentChatInterface } from '../../components/AgentChatInterface';
import { TransactionHistory } from '../../components/TransactionHistory';
import { useToast } from '../../context/ToastContext';
import { Sparkles, History } from 'lucide-react';
import { apiUrl } from '../../config/api';

export default function LifestylePage() {
    const { user } = useUser();
    const { mode } = useDataMode();
    const toast = useToast();
    const [activeTab, setActiveTab] = useState<'chat' | 'history'>('chat');

    const handleSendMessage = async (message: string) => {
        try {
            const res = await fetch(apiUrl('/api/lifestyle/chat'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user?.id || 'demo_user',
                    messages: [{ role: 'user', content: message }]
                })
            });

            const data = await res.json();

            // Check if it's a payment preview
            if (data.type === 'payment_preview') {
                toast.info('Payment preview ready', 'Click confirm to complete the transaction');
                return {
                    type: 'payment_preview',
                    message: data.response || data.message || "Here is your payment preview.",
                    preview: data.preview
                };
            }

            return data.response || data.message;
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

    const quickActions = [
        { label: "💰 Price my brand deal", message: "Help me price a brand deal for a skincare reel + stories" },
        { label: "📊 Revenue this month", message: "Show me my revenue and payouts this month" },
        { label: "📧 Draft sponsor pitch", message: "Draft a pitch email for a potential sponsor" },
        { label: "🔄 Pipeline follow-ups", message: "What brand deals need follow-up this week?" }
    ];

    return (
        <div className="flex flex-col max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-[var(--color-interactive)]">
                                <Sparkles className="w-6 h-6 text-text-primary" />
                            </div>
                            Nav: Creator Monetization Agent
                        </h1>
                        <p className="text-text-secondary mt-1">
                            Data sovereignty • Brand deals • Pipeline tracking • {mode === 'demo' ? 'Demo Mode' : 'Live Mode'}
                            <span className="ml-2 text-xs px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded-full border border-purple-500/30">
                                Consent-first
                            </span>
                        </p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mt-6">
                    <button
                        onClick={() => setActiveTab('chat')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${activeTab === 'chat'
                            ? 'bg-text-primary text-background shadow-lg'
                            : 'text-text-secondary hover:text-text-primary hover:bg-card'
                            }`}
                    >
                        <Sparkles className="w-4 h-4" />
                        Chat with Nav
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${activeTab === 'history'
                            ? 'bg-text-primary text-background shadow-lg'
                            : 'text-text-secondary hover:text-text-primary hover:bg-card'
                            }`}
                    >
                        <History className="w-4 h-4" />
                        Transaction History
                    </button>
                </div>
            </div>

            {/* Content */}
            {activeTab === 'chat' ? (
                <AgentChatInterface
                    agent="nav"
                    onSendMessage={handleSendMessage}
                    onConfirmPayment={handleConfirmPayment}
                    quickActions={quickActions}
                />
            ) : (
                <TransactionHistory limit={20} />
            )}
        </div>
    );
}
