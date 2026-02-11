import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchProduct, type Product } from '../../api/marketplaceClient';
import { ProductCard } from '../../components/marketplace/ProductCard';
import { useCart } from '../../context/CartContext';

export default function ProductDetailPage() {
    const { productId } = useParams<{ productId: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [similar, setSimilar] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [added, setAdded] = useState(false);
    const { addToCart } = useCart();

    useEffect(() => {
        if (!productId) return;

        setLoading(true);
        setError(null);
        setAdded(false);

        fetchProduct(productId)
            .then(res => {
                setProduct(res.product);
                setSimilar(res.similar);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, [productId]);

    const handleAddToCart = () => {
        if (!product) return;
        addToCart(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    if (loading) {
        return (
            <div className="animate-pulse space-y-8">
                <div className="flex gap-8">
                    <div className="w-1/2 aspect-square bg-slate-800 rounded-2xl" />
                    <div className="w-1/2 space-y-4">
                        <div className="h-8 bg-slate-800 rounded w-3/4" />
                        <div className="h-4 bg-slate-800 rounded w-1/2" />
                        <div className="h-12 bg-slate-800 rounded w-1/4" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="text-center py-20">
                <p className="text-red-400 text-lg mb-4">{error || 'Product not found'}</p>
                <Link to="/marketplace" className="text-blue-400 hover:text-blue-300">
                    ← Back to Marketplace
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-12">
            {/* Breadcrumb */}
            <nav className="text-sm text-slate-500">
                <Link to="/marketplace" className="hover:text-slate-300 transition">Marketplace</Link>
                <span className="mx-2">/</span>
                <Link to={`/marketplace?category=${product.category}`} className="hover:text-slate-300 transition">{product.category}</Link>
                <span className="mx-2">/</span>
                <span className="text-slate-300">{product.name}</span>
            </nav>

            {/* Main Product Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Image */}
                <div className="bg-[#0F172A] rounded-3xl overflow-hidden border border-slate-800">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="w-full aspect-square object-cover"
                    />
                </div>

                {/* Details */}
                <div className="space-y-6">
                    {/* Brand */}
                    <p className="text-sm text-slate-500 uppercase tracking-wider">
                        {product.brand}
                    </p>

                    {/* Name */}
                    <h1 className="text-3xl font-bold text-text-primary">
                        {product.name}
                    </h1>

                    {/* Rating */}
                    <div className="flex items-center gap-3">
                        <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <svg
                                    key={star}
                                    className={`w-5 h-5 ${star <= Math.round(product.rating) ? 'text-amber-400' : 'text-slate-700'}`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                        <span className="text-slate-400">
                            {product.rating} ({product.reviewCount.toLocaleString()} reviews)
                        </span>
                    </div>

                    {/* Price */}
                    <div className="py-4 border-y border-slate-800">
                        <span className="text-4xl font-bold text-emerald-400">
                            ₹{product.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-slate-500 ml-2">Inclusive of all taxes</span>
                    </div>

                    {/* Description */}
                    <p className="text-slate-300 leading-relaxed">
                        {product.description}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                        {product.tags.map(tag => (
                            <span
                                key={tag}
                                className="px-3 py-1 bg-slate-800 text-slate-400 text-xs rounded-full capitalize"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>

                    {/* Stock Status */}
                    <div className="flex items-center gap-2">
                        {product.inStock ? (
                            <>
                                <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                                <span className="text-emerald-400 text-sm">In Stock</span>
                            </>
                        ) : (
                            <>
                                <span className="w-2 h-2 bg-red-500 rounded-full" />
                                <span className="text-red-400 text-sm">Out of Stock</span>
                            </>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4 pt-4">
                        <button
                            onClick={handleAddToCart}
                            disabled={added}
                            className={`flex-1 font-semibold py-4 px-6 rounded-xl transition hover:scale-[1.02] ${added
                                ? 'bg-emerald-500 text-white'
                                : 'bg-blue-500 hover:bg-blue-600 text-white'
                                }`}
                        >
                            {added ? '✓ Added to Cart!' : 'Add to Cart'}
                        </button>
                        <button className="px-6 py-4 border border-slate-700 text-slate-300 hover:border-slate-500 rounded-xl transition">
                            ♡
                        </button>
                    </div>

                    {/* Agent CTA */}
                    <div className="bg-[var(--color-interactive-muted)]/20 border border-[var(--color-interactive)]/20 rounded-xl p-4">
                        <p className="text-sm text-slate-300">
                            <span className="font-semibold text-blue-400">Tip:</span> Ask the Hushh Agent to find similar products within your budget.
                        </p>
                        <Link
                            to="/agent"
                            className="text-blue-400 hover:text-blue-300 text-sm mt-2 inline-block"
                        >
                            Open Agent Workspace →
                        </Link>
                    </div>
                </div>
            </div>

            {/* Specifications */}
            <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6">
                <h2 className="text-xl font-semibold text-text-primary mb-6">Specifications</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(product.specs).map(([key, value]) => (
                        <div key={key} className="flex justify-between py-3 border-b border-slate-800">
                            <span className="text-slate-500">{key}</span>
                            <span className="text-slate-200 font-medium">{value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Similar Products */}
            {similar.length > 0 && (
                <div>
                    <h2 className="text-xl font-semibold text-text-primary mb-6">Similar Products</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {similar.map(p => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
