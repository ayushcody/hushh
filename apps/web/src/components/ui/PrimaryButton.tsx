import { ButtonHTMLAttributes } from 'react';

interface PrimaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
}

export function PrimaryButton({ children, disabled, className, ...props }: PrimaryButtonProps) {
    return (
        <button
            {...props}
            disabled={disabled}
            className={`
        bg-blue-500 hover:bg-blue-400 
        disabled:bg-slate-600 disabled:cursor-not-allowed
        transition transform hover:scale-[1.02]
        text-white px-4 py-2 rounded-lg text-sm font-medium
        ${className || ''}
      `}
        >
            {children}
        </button>
    );
}
