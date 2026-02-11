import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, Hourglass, ShieldCheck, Check } from 'lucide-react';
import './PaymentConfirmationModal.css';

// ... (interfaces remain same)

interface PaymentPreview {
    previewId: string;
    intent: {
        amount: number;
        currency: string;
        description: string;
    };
    cfoApproval: {
        approved: boolean;
        reason: string;
        remainingBudget?: number;
    };
    cartPreview: {
        items: Array<{
            itemId: string;
            name: string;
            price: number;
            quantity: number;
        }>;
        totalAmount: number;
        currency: string;
    };
    vdcStatus: {
        intentMandate: 'signed' | 'pending';
        cartMandate: 'ready' | 'pending';
        paymentMandate: 'pending';
    };
    expiresAt: string;
}

interface PaymentConfirmationModalProps {
    preview: PaymentPreview;
    onConfirm: () => void;
    onCancel: () => void;
    isProcessing?: boolean;
    transactionResult?: {
        success: boolean;
        message: string;
        transaction?: any;
    };
}

export const PaymentConfirmationModal: React.FC<PaymentConfirmationModalProps> = ({
    preview,
    onConfirm,
    onCancel,
    isProcessing = false,
    transactionResult
}) => {
    // Timer state for payment expiration countdown
    const [timeRemaining, setTimeRemaining] = useState(() => {
        const expiresAt = preview.expiresAt ? new Date(preview.expiresAt).getTime() : Date.now() + 5 * 60 * 1000;
        return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    });

    // Countdown timer effect
    useEffect(() => {
        if (timeRemaining <= 0) return;

        const timer = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeRemaining]);

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // If transaction verified success
    if (transactionResult?.success) {
        return (
            <div className="payment-modal-overlay">
                <div className="payment-modal success-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
                        <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle className="w-10 h-10 text-emerald-500" />
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-2">Payment Confirmed!</h2>
                        <p className="text-slate-400 mb-6 max-w-sm">
                            Transaction ID: <span className="font-mono text-emerald-400">{transactionResult.transaction?.id}</span>
                        </p>

                        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 w-full mb-6 text-left">
                            <div className="flex justify-between mb-2">
                                <span className="text-slate-500">Amount Paid</span>
                                <span className="font-bold text-white">₹{preview.cartPreview.totalAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500">Status</span>
                                <span className="text-emerald-400 font-medium flex items-center gap-1">
                                    <ShieldCheck className="w-3 h-3" /> Audited & Verified
                                </span>
                            </div>
                        </div>

                        <button
                            className="bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-3 px-8 rounded-xl transition w-full"
                            onClick={onCancel}
                        >
                            Done
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="payment-modal-overlay" onClick={onCancel}>
            <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="payment-modal-header">
                    <h2>Confirm Payment</h2>
                    <div className="expiry-timer">
                        <Clock className="w-4 h-4 text-slate-500" />
                        <span className={timeRemaining < 60 ? 'timer-urgent' : 'timer-normal'}>
                            {formatTime(timeRemaining)}
                        </span>
                    </div>
                </div>

                {/* ... (Amount section unchanged) */}

                <div className="payment-amount-section">
                    <div className="amount-label">Total Amount</div>
                    <div className="amount-value">
                        ₹{preview.cartPreview.totalAmount.toLocaleString()}
                    </div>
                    <div className="amount-description">{preview.intent.description}</div>
                </div>

                {/* ... (Items section unchanged) */}

                <div className="payment-items-section">
                    <h3>Items</h3>
                    <div className="items-list">
                        {preview.cartPreview.items.map((item, idx) => (
                            <div key={idx} className="item-row">
                                <div className="item-details">
                                    <span className="item-name">{item.name}</span>
                                    <span className="item-quantity">× {item.quantity}</span>
                                </div>
                                <div className="item-price">
                                    ₹{item.price.toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CFO Approval */}
                <div className="cfo-approval-section">
                    <div className="approval-header">
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                        <span className="approval-title">Kai Approved</span>
                    </div>
                    <div className="approval-reason">{preview.cfoApproval.reason}</div>
                    {preview.cfoApproval.remainingBudget !== undefined && (
                        <div className="remaining-budget">
                            ₹{preview.cfoApproval.remainingBudget.toLocaleString()} remaining after purchase
                        </div>
                    )}
                </div>

                {/* VDC Status */}
                <div className="vdc-status-section">
                    <h3>Verifiable Credentials</h3>
                    <div className="vdc-items">
                        <div className="vdc-item">
                            <span className={`vdc-status ${preview.vdcStatus.intentMandate}`}>
                                {preview.vdcStatus.intentMandate === 'signed' ? <Check className="w-3 h-3" /> : <div className="w-2 h-2 rounded-full bg-slate-400" />}
                            </span>
                            <span>Intent Mandate</span>
                        </div>
                        <div className="vdc-item">
                            <span className={`vdc-status ${preview.vdcStatus.cartMandate}`}>
                                {preview.vdcStatus.cartMandate === 'ready' ? <Check className="w-3 h-3" /> : <div className="w-2 h-2 rounded-full bg-slate-400" />}
                            </span>
                            <span>Cart Mandate</span>
                        </div>
                        <div className="vdc-item">
                            <span className="vdc-status pending">
                                <Hourglass className="w-3 h-3" />
                            </span>
                            <span>Payment Mandate (pending confirmation)</span>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="payment-modal-actions">
                    <button
                        className="btn-cancel"
                        onClick={onCancel}
                        disabled={isProcessing}
                    >
                        Cancel
                    </button>
                    <button
                        className="btn-confirm"
                        onClick={onConfirm}
                        disabled={isProcessing || timeRemaining === 0}
                    >
                        {isProcessing ? (
                            <>
                                <span className="spinner"></span>
                                Processing...
                            </>
                        ) : (
                            `Confirm Payment ₹${preview.cartPreview.totalAmount.toLocaleString()}`
                        )}
                    </button>
                </div>

                {/* Security Notice */}
                <div className="security-notice flex items-center gap-2 justify-center">
                    <ShieldCheck className="w-3 h-3" />
                    Secured with W3C Verifiable Credentials
                </div>
            </div>
        </div>
    );
};
