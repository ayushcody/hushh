import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

export default function CartPage() {
    const { items, removeFromCart, updateQuantity, getTotal, clearCart } = useCart();

    if (items.length === 0) {
        return (
            <div className="text-center py-20">
                <div className="text-6xl mb-6">🛒</div>
                <h1 className="text-2xl font-bold text-text-primary mb-4">Your cart is empty</h1>
                <p className="text-text-secondary mb-8">Browse our marketplace and add some products!</p>
                <Link
                    to="/marketplace"
                    className="inline-block bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium transition"
                >
                    Browse Marketplace
                </Link>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-text-primary">Your Cart</h1>
                    <button
                        onClick={clearCart}
                        className="text-sm text-red-400 hover:text-red-300 transition"
                    >
                        Clear All
                    </button>
                </div>

                {items.map((item, index) => (
                    <div
                        key={item.product.id}
                        className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 flex gap-4"
                    >
                        {/* Order Number */}
                        <div className="w-8 h-8 bg-surface rounded-full flex items-center justify-center text-sm text-text-secondary flex-shrink-0">
                            {index + 1}
                        </div>

                        {/* Product Image */}
                        <Link to={`/marketplace/${item.product.id}`} className="flex-shrink-0">
                            <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-24 h-24 object-cover rounded-lg"
                            />
                        </Link>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                            <Link
                                to={`/marketplace/${item.product.id}`}
                                className="font-semibold text-text-primary hover:text-blue-400 transition line-clamp-1"
                            >
                                {item.product.name}
                            </Link>
                            <p className="text-sm text-slate-500 mt-1">{item.product.brand}</p>
                            <p className="text-emerald-400 font-bold mt-2">
                                ₹{item.product.price.toLocaleString('en-IN')}
                            </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                className="w-8 h-8 bg-surface hover:bg-slate-700 rounded-lg flex items-center justify-center text-text-primary transition"
                            >
                                −
                            </button>
                            <span className="w-8 text-center text-text-primary font-medium">
                                {item.quantity}
                            </span>
                            <button
                                onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                className="w-8 h-8 bg-surface hover:bg-slate-700 rounded-lg flex items-center justify-center text-text-primary transition"
                            >
                                +
                            </button>
                        </div>

                        {/* Subtotal */}
                        <div className="text-right flex-shrink-0 w-28">
                            <p className="text-text-primary font-bold">
                                ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                            </p>
                            <button
                                onClick={() => removeFromCart(item.product.id)}
                                className="text-xs text-red-400 hover:text-red-300 mt-2 transition"
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Right: Order Summary (Fixed) */}
            <div className="lg:col-span-1">
                <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-6 sticky top-8">
                    <h2 className="text-lg font-semibold text-text-primary mb-6">Order Summary</h2>

                    {/* Product Names with Prices */}
                    <div className="space-y-3 max-h-64 overflow-y-auto mb-6">
                        {items.map(item => (
                            <div key={item.product.id} className="flex justify-between text-sm">
                                <span className="text-text-secondary truncate pr-2">
                                    {item.product.name}
                                    {item.quantity > 1 && (
                                        <span className="text-slate-500 ml-1">×{item.quantity}</span>
                                    )}
                                </span>
                                <span className="text-slate-300 flex-shrink-0">
                                    ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                                </span>
                            </div>
                        ))}
                    </div>

                    <hr className="border-slate-800 my-4" />

                    {/* Totals */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-text-secondary">
                            <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                            <span>₹{getTotal().toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-text-secondary">
                            <span>Shipping</span>
                            <span className="text-emerald-400">Free</span>
                        </div>
                    </div>

                    <hr className="border-slate-800 my-4" />

                    <div className="flex justify-between text-lg font-bold">
                        <span className="text-text-primary">Total</span>
                        <span className="text-emerald-400">₹{getTotal().toLocaleString('en-IN')}</span>
                    </div>

                    {/* Checkout Button */}
                    <Link
                        to="/checkout"
                        className="block w-full mt-6 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-4 rounded-xl transition hover:scale-[1.02] text-center"
                    >
                        Proceed to Checkout
                    </Link>

                    <p className="text-xs text-slate-500 text-center mt-4">
                        Secure checkout powered by Hushh Agent
                    </p>
                </div>
            </div>
        </div>
    );
}
