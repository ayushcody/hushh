import { ButtonHTMLAttributes } from 'react';

interface ApproveButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children?: React.ReactNode;
}

export function ApproveButton({ children, className, ...props }: ApproveButtonProps) {
    return (
        <button
            {...props}
            className={`
        bg-green-500 text-black
        px-4 py-2 rounded-lg font-semibold text-sm
        hover:brightness-110 transition
        animate-pulse-once
        ${className || ''}
      `}
        >
            {children || 'Approve for This Request Only'}
        </button>
    );
}
