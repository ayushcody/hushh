import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className={`
                relative p-2 rounded-full transition-all duration-300 ease-out
                ${theme === 'dark'
                    ? 'bg-surface text-yellow-400 hover:bg-card border border-border'
                    : 'bg-surface text-purple-600 hover:bg-card border border-border'
                }
                hover:scale-110 active:scale-95 shadow-sm
            `}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
            <div className="relative z-10">
                {theme === 'dark' ? (
                    <Moon className="w-5 h-5 fill-current" />
                ) : (
                    <Sun className="w-5 h-5 fill-current" />
                )}
            </div>
        </button>
    );
}
