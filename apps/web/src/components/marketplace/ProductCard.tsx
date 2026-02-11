import { Link } from 'react-router-dom';
import { useState } from 'react';
import type { Product } from '../../api/marketplaceClient';

interface ProductCardProps {
    product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
    // Note: Wishlist state would ideally come from UserContext, mocking local toggle for UI demo
    const [isWishlisted, setIsWishlisted] = useState(false);

    const toggleWishlist = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsWishlisted(!isWishlisted);
    };

    return (
        <Link
            to={`/marketplace/${product.id}`}
            className="group block bg-[#0F172A] border border-slate-800 rounded-2xl overflow-hidden transition-all duration-300 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/10"
        >
            {/* Image */}
            <div className="relative aspect-square overflow-hidden bg-slate-900">
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-opacity duration-300"
                    loading="lazy"
                />

                {/* Wishlist Button */}
                <button
                    onClick={toggleWishlist}
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/40 backdrop-blur-md border border-white/10 hover:bg-black/60 transition-colors z-10"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill={isWishlisted ? "#ef4444" : "none"}
                        stroke={isWishlisted ? "#ef4444" : "white"}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-5 h-5 transition-colors"
                    >
                        <path d="M19 14c1.49-1.28 3-2.6 3-4.5A4.5 4.5 0 0 0 12 5.51" />
                        <path d="M12 5.51A4.5 4.5 0 0 0 2 9.5c0 1.9 1.51 3.22 3 4.5" />
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                </button>

                {product.tags.includes('bestseller') && (
                    <span className="absolute top-3 left-3 bg-amber-500 text-black text-xs font-bold px-2 py-1 rounded-full">
                        Bestseller
                    </span>
                )}
                {product.tags.includes('flagship') && (
                    <span className="absolute top-3 left-3 bg-purple-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                        Flagship
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="p-4 space-y-2">
                {/* Brand */}
                <p className="text-xs text-slate-500 uppercase tracking-wider">
                    {product.brand}
                </p>

                {/* Name */}
                <h3 className="font-semibold text-slate-200 group-hover:text-white transition line-clamp-2">
                    {product.name}
                </h3>

                {/* Rating */}
                <div className="flex items-center gap-2">
                    <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <svg
                                key={star}
                                className={`w-4 h-4 ${star <= Math.round(product.rating) ? 'text-amber-400' : 'text-slate-700'}`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                    </div>
                    <span className="text-xs text-slate-500">
                        ({product.reviewCount.toLocaleString()})
                    </span>
                </div>

                {/* Price */}
                <div className="pt-2">
                    <span className="text-xl font-bold text-emerald-400">
                        ₹{product.price.toLocaleString('en-IN')}
                    </span>
                </div>
            </div>
        </Link>
    );
}
