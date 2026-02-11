import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useUser, type Order, type OrderItem } from '../../context/UserContext';

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { items, getTotal, clearCart } = useCart();
    const { user, addOrder, updateUser } = useUser();

    const [step, setStep] = useState<'address' | 'payment' | 'processing' | 'success'>('address');
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvc, setCardCvc] = useState('');
    const [orderId, setOrderId] = useState('');

    const [address, setAddress] = useState({
        line1: user?.address?.line1 || '',
        line2: user?.address?.line2 || '',
        city: user?.address?.city || '',
        state: user?.address?.state || '',
        pincode: user?.address?.pincode || '',
        country: user?.address?.country || 'India'
    });

    if (items.length === 0 && step !== 'success') {
        return (
            <div className="max-w-2xl mx-auto text-center py-20">
                <span className="text-6xl mb-4 block">🛒</span>
                <h1 className="text-2xl font-bold text-text-primary mb-4">Your cart is empty</h1>
                <Link to="/marketplace" className="text-blue-400 hover:text-blue-300">
                    Browse Marketplace →
                </Link>
            </div>
        );
    }

    const handleAddressSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Save address to user profile
        updateUser({ address });
        setStep('payment');
    };

    const handlePayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setStep('processing');

        try {
            // 1. Create Payment Session
            const sessionRes = await fetch('/api/orders/checkout/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: getTotal(), currency: 'inr' })
            });

            if (!sessionRes.ok) throw new Error('Failed to init payment');
            const { id: paymentIntentId } = await sessionRes.json();

            // Simulate "Confirming" with Stripe (network delay)
            await new Promise(resolve => setTimeout(resolve, 2000));

            // 2. Create Order with Payment ID
            const orderItems: OrderItem[] = items.map(item => ({
                productId: item.product.id,
                name: item.product.name,
                price: item.product.price,
                quantity: item.quantity,
                image: item.product.image
            }));

            // Generate client-side ID for UI tracking, backend has its own logic but we can pass one or let backend generate
            const clientOrderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

            const orderRes = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: clientOrderId, // Optional, can let backend generate
                    items: orderItems,
                    total: getTotal(),
                    paymentIntentId: paymentIntentId, // Backend verifies this
                    paymentMethod: 'Stripe'
                })
            });

            if (!orderRes.ok) throw new Error('Failed to place order');

            const newOrder = await orderRes.json();
            setOrderId(newOrder.id || clientOrderId);

            // Update local context
            addOrder(newOrder);
            clearCart();
            setStep('success');

        } catch (error) {
            console.error('Checkout error:', error);
            alert('Payment failed. Please try again.');
            setStep('payment');
        }
    };

    const formatCard = (value: string) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        return parts.length ? parts.join(' ') : value;
    };

    const formatExpiry = (value: string) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (v.length >= 2) {
            return v.substring(0, 2) + '/' + v.substring(2, 4);
        }
        return v;
    };

    return (
        <div className="max-w-4xl mx-auto">
            {/* Steps indicator */}
            <div className="flex items-center justify-center mb-8">
                {['address', 'payment', 'success'].map((s, idx) => (
                    <div key={s} className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step === s || (s === 'success' && step === 'processing')
                            ? 'bg-blue-500 text-white'
                            : step === 'success' || (step === 'payment' && s === 'address')
                                ? 'bg-emerald-500 text-white'
                                : 'bg-surface text-slate-500'
                            }`}>
                            {step === 'success' || (step === 'payment' && s === 'address') || (step === 'success' && s !== 'success')
                                ? '✓' : idx + 1}
                        </div>
                        {idx < 2 && (
                            <div className={`w-16 h-0.5 ${(step === 'payment' && idx === 0) || step === 'success' || step === 'processing'
                                ? 'bg-emerald-500' : 'bg-surface'
                                }`} />
                        )}
                    </div>
                ))}
            </div>

            {step === 'success' ? (
                <div className="text-center py-12 animate-fade-in">
                    <div className="w-20 h-20 mx-auto mb-6 bg-emerald-500 rounded-full flex items-center justify-center text-4xl">
                        ✓
                    </div>
                    <h1 className="text-3xl font-bold text-text-primary mb-2">Payment Successful!</h1>
                    <p className="text-text-secondary mb-6">Order ID: {orderId}</p>

                    <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-6 max-w-md mx-auto mb-8">
                        <p className="text-sm text-text-secondary mb-2">A confirmation email has been sent to</p>
                        <p className="text-text-primary font-medium">{user?.email}</p>
                    </div>

                    <div className="flex gap-4 justify-center">
                        <Link
                            to="/profile/orders"
                            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition"
                        >
                            View Order History
                        </Link>
                        <Link
                            to="/marketplace"
                            className="bg-surface hover:bg-slate-700 text-slate-300 px-6 py-3 rounded-xl font-medium transition"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            ) : step === 'processing' ? (
                <div className="text-center py-20 animate-fade-in">
                    <div className="w-16 h-16 mx-auto mb-6 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <h2 className="text-xl font-semibold text-text-primary mb-2">Processing Payment...</h2>
                    <p className="text-text-secondary">Please wait while we securely process your payment</p>
                    <div className="flex items-center justify-center gap-2 mt-4 text-sm text-slate-500">
                        <span>🔒</span> Secured by Stripe
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Form */}
                    <div className="lg:col-span-2">
                        {step === 'address' ? (
                            <form onSubmit={handleAddressSubmit} className="space-y-6">
                                <h2 className="text-xl font-semibold text-text-primary">Shipping Address</h2>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm text-text-secondary mb-2">Address Line 1</label>
                                        <input
                                            type="text"
                                            value={address.line1}
                                            onChange={e => setAddress({ ...address, line1: e.target.value })}
                                            required
                                            className="w-full bg-[#0F172A] border border-border rounded-lg px-4 py-3 text-text-primary focus:border-blue-500 focus:outline-none"
                                            placeholder="Street address"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm text-text-secondary mb-2">Address Line 2 (Optional)</label>
                                        <input
                                            type="text"
                                            value={address.line2}
                                            onChange={e => setAddress({ ...address, line2: e.target.value })}
                                            className="w-full bg-[#0F172A] border border-border rounded-lg px-4 py-3 text-text-primary focus:border-blue-500 focus:outline-none"
                                            placeholder="Apartment, suite, etc."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-2">City</label>
                                        <input
                                            type="text"
                                            value={address.city}
                                            onChange={e => setAddress({ ...address, city: e.target.value })}
                                            required
                                            className="w-full bg-[#0F172A] border border-border rounded-lg px-4 py-3 text-text-primary focus:border-blue-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-2">State</label>
                                        <input
                                            type="text"
                                            value={address.state}
                                            onChange={e => setAddress({ ...address, state: e.target.value })}
                                            required
                                            className="w-full bg-[#0F172A] border border-border rounded-lg px-4 py-3 text-text-primary focus:border-blue-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-2">PIN Code</label>
                                        <input
                                            type="text"
                                            value={address.pincode}
                                            onChange={e => setAddress({ ...address, pincode: e.target.value })}
                                            required
                                            className="w-full bg-[#0F172A] border border-border rounded-lg px-4 py-3 text-text-primary focus:border-blue-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-2">Country</label>
                                        <input
                                            type="text"
                                            value={address.country}
                                            disabled
                                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-4 py-3 text-text-secondary"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-4 rounded-xl transition"
                                >
                                    Continue to Payment
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handlePayment} className="space-y-6">
                                <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
                                    💳 Payment Details
                                </h2>

                                {/* Stripe-like card form */}
                                <div className="bg-[#0F172A] border border-border rounded-xl p-6 space-y-4">
                                    <div>
                                        <label className="block text-sm text-text-secondary mb-2">Card Number</label>
                                        <input
                                            type="text"
                                            value={cardNumber}
                                            onChange={e => setCardNumber(formatCard(e.target.value))}
                                            maxLength={19}
                                            required
                                            placeholder="4242 4242 4242 4242"
                                            className="w-full bg-slate-900 border border-border rounded-lg px-4 py-3 text-text-primary focus:border-blue-500 focus:outline-none font-mono"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm text-text-secondary mb-2">Expiry</label>
                                            <input
                                                type="text"
                                                value={cardExpiry}
                                                onChange={e => setCardExpiry(formatExpiry(e.target.value))}
                                                maxLength={5}
                                                required
                                                placeholder="MM/YY"
                                                className="w-full bg-slate-900 border border-border rounded-lg px-4 py-3 text-text-primary focus:border-blue-500 focus:outline-none font-mono"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm text-text-secondary mb-2">CVC</label>
                                            <input
                                                type="text"
                                                value={cardCvc}
                                                onChange={e => setCardCvc(e.target.value.replace(/\D/g, '').substring(0, 3))}
                                                maxLength={3}
                                                required
                                                placeholder="123"
                                                className="w-full bg-slate-900 border border-border rounded-lg px-4 py-3 text-text-primary focus:border-blue-500 focus:outline-none font-mono"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <span>🔒</span>
                                    <span>Your payment is secured with 256-bit SSL encryption</span>
                                </div>

                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setStep('address')}
                                        className="px-6 py-4 bg-surface hover:bg-slate-700 text-slate-300 rounded-xl transition"
                                    >
                                        ← Back
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-4 rounded-xl transition flex items-center justify-center gap-2"
                                    >
                                        <span>Pay ₹{getTotal().toLocaleString('en-IN')}</span>
                                    </button>
                                </div>

                                {/* Test card hint */}
                                <p className="text-xs text-slate-600 text-center">
                                    Test card: 4242 4242 4242 4242 | 12/28 | 123
                                </p>
                            </form>
                        )}
                    </div>

                    {/* Order Summary */}
                    <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-6 h-fit sticky top-8">
                        <h3 className="font-semibold text-text-primary mb-4">Order Summary</h3>

                        <div className="space-y-4 mb-6">
                            {items.map(item => (
                                <div key={item.product.id} className="flex gap-3">
                                    <img
                                        src={item.product.image}
                                        alt={item.product.name}
                                        className="w-12 h-12 object-cover rounded-lg"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-text-primary truncate">{item.product.name}</p>
                                        <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                                    </div>
                                    <p className="text-sm text-text-primary">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</p>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-slate-800 pt-4 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Subtotal</span>
                                <span className="text-text-primary">₹{getTotal().toLocaleString('en-IN')}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Shipping</span>
                                <span className="text-emerald-400">Free</span>
                            </div>
                            <div className="flex justify-between text-lg font-semibold pt-2 border-t border-slate-800">
                                <span className="text-text-primary">Total</span>
                                <span className="text-emerald-400">₹{getTotal().toLocaleString('en-IN')}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
