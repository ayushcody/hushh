import React, { useState } from 'react';
import { X } from 'lucide-react';

interface FloatingChatWidgetProps {
    agent: 'kai' | 'nav';
    children: React.ReactNode;
}

export function FloatingChatWidget({ agent, children }: FloatingChatWidgetProps) {
    const [isOpen, setIsOpen] = useState(false);

    const config = {
        kai: {
            color: 'from-emerald-500 to-teal-500',
            emoji: '💰',
            label: 'Ask Kai'
        },
        nav: {
            color: 'from-purple-500 to-violet-500',
            emoji: '🎯',
            label: 'Ask Nav'
        }
    };

    const { color, emoji, label } = config[agent];

    return (
        <>
            {/* Widget Container */}
            <div
                className={`fixed bottom-24 right-6 w-[400px] h-[600px] z-50 transition-all duration-300 transform origin-bottom-right ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'
                    }`}
            >
                <div className="bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden h-full flex flex-col">
                    {/* Header with Close */}
                    <div className="absolute top-2 right-2 z-10">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-2 bg-black/20 hover:bg-black/40 rounded-full text-white backdrop-blur-sm transition"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    {/* Chat Content */}
                    <div className="flex-1 h-full overflow-hidden">
                        {children}
                    </div>
                </div>
            </div>

            {/* Floating Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-6 right-6 p-4 rounded-full shadow-xl bg-gradient-to-br ${color} text-white hover:scale-105 active:scale-95 transition-all z-50 flex items-center gap-2 group`}
            >
                <span className="text-2xl">{emoji}</span>
                {/* Text Label on Hover or when closed */}
                <span className={`font-medium max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap ${!isOpen ? 'max-w-xs px-2' : ''}`}>
                    {label}
                </span>
            </button>
        </>
    );
}
