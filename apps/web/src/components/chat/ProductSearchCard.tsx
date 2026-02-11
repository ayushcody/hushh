/**
 * ProductSearchCard - In-chat product display with add to cart
 */

import { useState } from 'react';
import { ShoppingCart, Star, Check, Loader2, ExternalLink } from 'lucide-react';

export interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    image: string;
    brand: string;
    rating: number;
    reviewCount: number;
    specs?: Record<string, string>;
    inStock: boolean;
}

interface ProductSearchCardProps {
    products: Product[];
    onAddToCart: (product: Product) => Promise<void>;
    isSearching?: boolean;
    searchQuery?: string;
}

export function ProductSearchCard({
    products,
    onAddToCart,
    isSearching = false,
    searchQuery
}: ProductSearchCardProps) {
    const [addingId, setAddingId] = useState<string | null>(null);
    const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

    const handleAddToCart = async (product: Product) => {
        setAddingId(product.id);
        try {
            await onAddToCart(product);
            setAddedIds(prev => new Set(prev).add(product.id));
        } finally {
            setAddingId(null);
        }
    };

    const formatPrice = (price: number, currency: string) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency || 'INR',
            maximumFractionDigits: 0
        }).format(price);
    };

    if (isSearching) {
        return (
            <div className="mt-3 p-4 bg-card border border-border rounded-xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--color-interactive-muted)] flex items-center justify-center animate-pulse">
                        <ShoppingCart className="w-5 h-5 text-[var(--color-interactive)]" />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-text-primary">
                            Searching marketplace...
                        </div>
                        {searchQuery && (
                            <div className="text-xs text-text-secondary">
                                Looking for "{searchQuery}"
                            </div>
                        )}
                    </div>
                    <div className="ml-auto flex gap-1">
                        <span className="w-2 h-2 bg-[var(--color-interactive)] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-[var(--color-interactive)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-[var(--color-interactive)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                </div>
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="mt-3 p-4 bg-card border border-border rounded-xl text-center">
                <p className="text-text-secondary text-sm">No products found</p>
            </div>
        );
    }

    return (
        <div className="mt-3 space-y-3">
            <div className="text-xs font-medium text-[var(--color-interactive)] uppercase tracking-wide">
                Found {products.length} product{products.length > 1 ? 's' : ''}
            </div>

            <div className="grid gap-3">
                {products.map((product, idx) => (
                    <div
                        key={product.id}
                        className="bg-card border border-border rounded-xl p-4 animate-fade-in hover:border-[var(--color-interactive)]/30 transition"
                        style={{ animationDelay: `${idx * 100}ms` }}
                    >
                        <div className="flex gap-4">
                            {/* Product Image */}
                            <div className="w-20 h-20 rounded-lg bg-white flex items-center justify-center overflow-hidden shrink-0">
                                {product.image ? (
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-contain"
                                    />
                                ) : (
                                    <ShoppingCart className="w-8 h-8 text-gray-300" />
                                )}
                            </div>

                            {/* Product Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <h4 className="font-medium text-text-primary text-sm line-clamp-1">
                                            {product.name}
                                        </h4>
                                        <p className="text-xs text-text-secondary mt-0.5">
                                            {product.brand}
                                        </p>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="font-semibold text-text-primary">
                                            {formatPrice(product.price, product.currency)}
                                        </div>
                                        {product.rating > 0 && (
                                            <div className="flex items-center gap-1 text-xs text-amber-500 mt-0.5">
                                                <Star className="w-3 h-3 fill-current" />
                                                <span>{product.rating}</span>
                                                <span className="text-text-secondary">
                                                    ({product.reviewCount})
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <p className="text-xs text-text-secondary mt-1 line-clamp-2">
                                    {product.description}
                                </p>

                                {/* Key Specs */}
                                {product.specs && Object.keys(product.specs).length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {Object.entries(product.specs).slice(0, 3).map(([key, value]) => (
                                            <span
                                                key={key}
                                                className="text-[10px] px-2 py-0.5 bg-surface rounded-full text-text-secondary"
                                            >
                                                {key}: {value}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex items-center gap-2 mt-3">
                                    <button
                                        onClick={() => handleAddToCart(product)}
                                        disabled={addingId === product.id || addedIds.has(product.id) || !product.inStock}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${addedIds.has(product.id)
                                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                                : product.inStock
                                                    ? 'bg-[var(--color-interactive)] hover:bg-[var(--color-interactive-hover)] text-white'
                                                    : 'bg-surface text-text-secondary cursor-not-allowed'
                                            }`}
                                    >
                                        {addingId === product.id ? (
                                            <>
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                Adding...
                                            </>
                                        ) : addedIds.has(product.id) ? (
                                            <>
                                                <Check className="w-3.5 h-3.5" />
                                                Added
                                            </>
                                        ) : product.inStock ? (
                                            <>
                                                <ShoppingCart className="w-3.5 h-3.5" />
                                                Add to Cart
                                            </>
                                        ) : (
                                            'Out of Stock'
                                        )}
                                    </button>

                                    <a
                                        href={`/marketplace/${product.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface text-text-secondary hover:text-text-primary transition"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                        View
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ProductSearchCard;
