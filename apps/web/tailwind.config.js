/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#0B0F14',
                surface: '#111827',
                card: '#0F172A',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            animation: {
                'fade-in': 'fadeIn 200ms ease-out',
                'pulse-once': 'pulseOnce 1s ease-out 1',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0', transform: 'translateY(2px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                pulseOnce: {
                    '0%': { boxShadow: '0 0 0 0 rgba(34,197,94,0.6)' },
                    '100%': { boxShadow: '0 0 0 8px rgba(34,197,94,0)' },
                },
            },
        },
    },
    plugins: [],
}
