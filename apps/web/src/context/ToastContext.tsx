/**
 * Toast Notification Context
 * Provides toast notifications throughout the app
 */

import React, { createContext, useContext } from 'react';
import { Toaster, toast } from 'sonner';
import { CheckCircle, XCircle, AlertTriangle, Info, Loader2 } from 'lucide-react';

interface ToastContextValue {
    success: (message: string, description?: string) => void;
    error: (message: string, description?: string) => void;
    warning: (message: string, description?: string) => void;
    info: (message: string, description?: string) => void;
    loading: (message: string) => string | number;
    dismiss: (id?: string | number) => void;
    promise: <T>(
        promise: Promise<T>,
        messages: {
            loading: string;
            success: string | ((data: T) => string);
            error: string | ((error: any) => string);
        }
    ) => Promise<T>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const success = (message: string, description?: string) => {
        toast.success(message, {
            description,
            icon: <CheckCircle className="w-5 h-5 text-emerald-400" />,
        });
    };

    const error = (message: string, description?: string) => {
        toast.error(message, {
            description,
            icon: <XCircle className="w-5 h-5 text-red-400" />,
        });
    };

    const warning = (message: string, description?: string) => {
        toast.warning(message, {
            description,
            icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
        });
    };

    const info = (message: string, description?: string) => {
        toast.info(message, {
            description,
            icon: <Info className="w-5 h-5 text-blue-400" />,
        });
    };

    const loading = (message: string) => {
        return toast.loading(message, {
            icon: <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />,
        });
    };

    const dismiss = (id?: string | number) => {
        toast.dismiss(id);
    };

    const promiseToast = <T,>(
        promise: Promise<T>,
        messages: {
            loading: string;
            success: string | ((data: T) => string);
            error: string | ((error: any) => string);
        }
    ) => {
        return toast.promise(promise, messages);
    };

    return (
        <ToastContext.Provider value={{ success, error, warning, info, loading, dismiss, promise: promiseToast }}>
            {children}
            <Toaster
                position="top-right"
                expand={false}
                richColors
                closeButton
                theme="dark"
                toastOptions={{
                    style: {
                        background: '#1a1a1a',
                        border: '1px solid #2a2a2a',
                        color: '#f3f4f6',
                    },
                    className: 'custom-toast',
                }}
            />
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
};

// Convenience export for direct use
export { toast };
