/**
 * CartPreviewCard - In-chat cart summary with checkout
 */

import { ShoppingBag, CreditCard, ArrowRight, Package } from 'lucide-react';

export interface CartItem {
    id: string;
    productId: string;
    name: string;
    price: number;
    currency: string;
    quantity: number;
    image?: string;
}

interface CartPreviewCardProps {
    items: CartItem[];
    totalAmount: number;
    currency: string;
    onCheckout: () => void;
    onRemoveItem?: (itemId: string) => void;
    isCheckingOut?: boolean;
}

export function CartPreviewCard({
    items,
    totalAmount,
    currency,
    onCheckout,
    onRemoveItem,
    isCheckingOut = false
}: CartPreviewCardProps) {
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency || 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    if (items.length === 0) {
        return (
            <div className="mt-3 p-4 bg-card border border-border rounded-xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-surface flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-text-secondary" />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-text-primary">
                            Your cart is empty
                        </div>
                        <div className="text-xs text-text-secondary">
                            Add items to get started
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mt-3 bg-card border border-border rounded-xl overflow-hidden animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border bg-surface/50">
                <div className="w-10 h-10 rounded-xl bg-[var(--color-interactive-muted)] flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5 text-[var(--color-interactive)]" />
                </div>
                <div>
                    <div className="text-sm font-medium text-text-primary">
                        Your Cart
                    </div>
                    <div className="text-xs text-text-secondary">
                        {items.length} item{items.length > 1 ? 's' : ''}
                    </div>
                </div>
            </div>

            {/* Items */}
            <div className="divide-y divide-border">
                {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3">
                        {/* Item Image */}
                        <div className="w-12 h-12 rounded-lg bg-white flex items-center justify-center overflow-hidden shrink-0">
                            {item.image ? (
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <Package className="w-5 h-5 text-gray-300" />
                            )}
                        </div>

                        {/* Item Info */}
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-text-primary line-clamp-1">
                                {item.name}
                            </div>
                            <div className="text-xs text-text-secondary">
                                Qty: {item.quantity}
                            </div>
                        </div>

                        {/* Price & Remove */}
                        <div className="text-right shrink-0">
                            <div className="text-sm font-semibold text-text-primary">
                                {formatPrice(item.price * item.quantity)}
                            </div>
                            {onRemoveItem && (
                                <button
                                    onClick={() => onRemoveItem(item.id)}
                                    className="text-xs text-[var(--color-danger)] hover:underline mt-0.5"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-border bg-surface/30">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-text-secondary">Total</span>
                    <span className="text-lg font-bold text-text-primary">
                        {formatPrice(totalAmount)}
                    </span>
                </div>

                <button
                    onClick={onCheckout}
                    disabled={isCheckingOut}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[var(--color-interactive)] hover:bg-[var(--color-interactive-hover)] text-white font-medium transition disabled:opacity-50"
                >
                    {isCheckingOut ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Processing...
                        </>
                    ) : (
                        <>
                            <CreditCard className="w-4 h-4" />
                            Checkout
                            <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

export default CartPreviewCard;
