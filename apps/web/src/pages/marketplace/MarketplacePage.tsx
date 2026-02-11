import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Search, ShoppingBag, Sparkles, Star, TrendingUp, Filter, X } from 'lucide-react';
import { fetchProducts, fetchCategories, searchProducts, type Product } from '../../api/marketplaceClient';
import { ProductCard } from '../../components/marketplace/ProductCard';
import './MarketplacePage.css';

// Animation Variants
const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08, delayChildren: 0.1 }
    }
};

const scaleIn = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } }
};

// Category Filter Pill with animation
function CategoryPill({ category, isActive, onClick }: { category: string; isActive: boolean; onClick: () => void }) {
    return (
        <motion.button
            onClick={onClick}
            className={`category-pill ${isActive ? 'active' : ''}`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            layout
        >
            {category}
        </motion.button>
    );
}

export default function MarketplacePage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const heroRef = useRef(null);
    const isHeroInView = useInView(heroRef, { once: true });

    // Load initial data
    useEffect(() => {
        Promise.all([
            fetchProducts(),
            fetchCategories()
        ]).then(([productsRes, categoriesRes]) => {
            setProducts(productsRes.products);
            setCategories(categoriesRes.categories);
            setLoading(false);
        });
    }, []);

    // Handle category filter
    useEffect(() => {
        if (selectedCategory) {
            setLoading(true);
            fetchProducts({ category: selectedCategory }).then(res => {
                setProducts(res.products);
                setLoading(false);
            });
        } else if (!searchQuery) {
            setLoading(true);
            fetchProducts().then(res => {
                setProducts(res.products);
                setLoading(false);
            });
        }
    }, [selectedCategory]);

    // Handle search
    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            fetchProducts().then(res => setProducts(res.products));
            return;
        }
        setLoading(true);
        setSelectedCategory('');
        const res = await searchProducts(searchQuery);
        setProducts(res.products);
        setLoading(false);
    };

    const clearFilters = () => {
        setSearchQuery('');
        setSelectedCategory('');
    };

    return (
        <div className="marketplace-page">
            {/* Animated Background */}
            <div className="marketplace-bg">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="grid-overlay" />
            </div>

            {/* Hero Section */}
            <motion.section
                className="marketplace-hero"
                ref={heroRef}
                initial="hidden"
                animate={isHeroInView ? "visible" : "hidden"}
                variants={staggerContainer}
            >
                <motion.div className="hero-badge" variants={fadeInUp}>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Premium Products</span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                </motion.div>

                <motion.h1 className="hero-title" variants={fadeInUp}>
                    <span>Hushh</span>
                    <span className="gradient-text">Marketplace</span>
                </motion.h1>

                <motion.p className="hero-subtitle" variants={fadeInUp}>
                    Browse premium tech products. Let the Hushh Agent find the best deals for you.
                </motion.p>

                {/* Search Bar */}
                <motion.form
                    onSubmit={handleSearch}
                    className="search-container"
                    variants={fadeInUp}
                >
                    <div className="search-input-wrapper">
                        <Search className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search for products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="search-input"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                className="clear-search"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    <motion.button
                        type="submit"
                        className="search-button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        Search
                    </motion.button>
                </motion.form>
            </motion.section>

            {/* Filters Section */}
            <motion.section
                className="filters-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <div className="filters-header">
                    <div className="results-count">
                        {loading ? (
                            <span className="loading-text">Loading products...</span>
                        ) : (
                            <span><strong>{products.length}</strong> products found</span>
                        )}
                    </div>
                    <button
                        className="filter-toggle"
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <Filter className="w-4 h-4" />
                        Filters
                    </button>
                </div>

                <AnimatePresence>
                    {(showFilters || true) && (
                        <motion.div
                            className="category-filters"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            <CategoryPill
                                category="All"
                                isActive={!selectedCategory}
                                onClick={() => setSelectedCategory('')}
                            />
                            {categories.map(cat => (
                                <CategoryPill
                                    key={cat}
                                    category={cat}
                                    isActive={selectedCategory === cat}
                                    onClick={() => setSelectedCategory(cat)}
                                />
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                {(selectedCategory || searchQuery) && (
                    <motion.button
                        className="clear-filters"
                        onClick={clearFilters}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <X className="w-4 h-4" />
                        Clear all filters
                    </motion.button>
                )}
            </motion.section>

            {/* Products Grid */}
            <section className="products-section">
                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            className="products-grid"
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                                <div key={i} className="product-skeleton">
                                    <div className="skeleton-image" />
                                    <div className="skeleton-content">
                                        <div className="skeleton-line short" />
                                        <div className="skeleton-line" />
                                        <div className="skeleton-line medium" />
                                        <div className="skeleton-line short" />
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    ) : products.length === 0 ? (
                        <motion.div
                            className="empty-state"
                            key="empty"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <ShoppingBag className="w-16 h-16 text-slate-600" />
                            <h3>No products found</h3>
                            <p>Try adjusting your search or filters</p>
                            <motion.button
                                onClick={clearFilters}
                                className="clear-filters-cta"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Clear all filters
                            </motion.button>
                        </motion.div>
                    ) : (
                        <motion.div
                            className="products-grid"
                            key="products"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            {products.map((product, index) => (
                                <motion.div
                                    key={product.id}
                                    initial={{ opacity: 0, y: 40 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
                                    whileHover={{ y: -8, transition: { duration: 0.3 } }}
                                >
                                    <ProductCard product={product} />
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </section>
        </div>
    );
}
