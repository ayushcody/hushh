import React from 'react';

interface LiquidGlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    variant?: 'light' | 'dark' | 'active';
    isActive?: boolean;
}

const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
    children,
    variant = 'light',
    isActive = false,
    className = '',
    ...props
}) => {
    const isDark = variant === 'dark';

    // Stronger active state: brighter background, distinct border
    const isActiveStyle = isActive
        ? 'bg-white/10 border-white/50 shadow-[0_0_20px_rgba(255,255,255,0.1)] ring-1 ring-white/20'
        : 'hover:bg-white/5 text-slate-400 border-white/5';

    return (
        <button
            className={`
        relative px-6 py-2.5 rounded-full font-bold transition-all duration-300
        /* Glass Base: Stronger contrast filters */
        ${isDark ? 'bg-black/30' : 'bg-white/5'}
        backdrop-blur-xl backdrop-saturate-200
        
        /* Edge Highlights (Refraction) - Sharper */
        border border-t-white/20 border-b-black/40
        
        /* Interaction States */
        hover:scale-[1.02] active:scale-[0.98]
        focus:outline-none 
        
        /* Drop Shadow */
        shadow-lg shadow-black/20
        
        ${isActiveStyle}
        ${className}
      `}
            {...props}
        >
            {/* Inner Highlight - Top Rim */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-50" />

            {/* Text Container - Ensure crispness */}
            <span className="relative z-10 flex items-center justify-center gap-2 drop-shadow-sm tracking-wide">
                {children}
            </span>
        </button>
    );
};

export default LiquidGlassButton;
