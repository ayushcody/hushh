import express from "express";
import cors from "cors";
import { MerchantAgentCard } from "./agentCard";
import { createCart } from "./handlers/createCart";
import {
    productCatalog,
    getProductById,
    getProductsByCategory,
    searchProducts,
    getSimilarProducts,
    getCategories,
    getBrands
} from "./data/productCatalog";

const app = express();
app.use(express.json());
app.use(cors());

// ═══════════════════════════════════════════════════════════════
// PRODUCT API (Public)
// ═══════════════════════════════════════════════════════════════

// Get all products
app.get("/products", (req, res) => {
    const { category, brand, max_price, min_price } = req.query;

    let products = [...productCatalog];

    if (category) {
        products = products.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
    }
    if (brand) {
        products = products.filter(p => p.brand.toLowerCase() === String(brand).toLowerCase());
    }
    if (max_price) {
        products = products.filter(p => p.price <= Number(max_price));
    }
    if (min_price) {
        products = products.filter(p => p.price >= Number(min_price));
    }

    res.json({
        count: products.length,
        products
    });
});

// Search products
app.get("/products/search", (req, res) => {
    const { q, max_price } = req.query;

    if (!q) {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
    }

    const results = searchProducts(String(q), max_price ? Number(max_price) : undefined);

    res.json({
        query: q,
        count: results.length,
        products: results
    });
});

// Get categories
app.get("/products/categories", (_, res) => {
    res.json({ categories: getCategories() });
});

// Get brands
app.get("/products/brands", (_, res) => {
    res.json({ brands: getBrands() });
});

// Get single product by ID
app.get("/products/:id", (req, res) => {
    const product = getProductById(req.params.id);

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    const similar = getSimilarProducts(req.params.id, 4);

    res.json({
        product,
        similar
    });
});

// ═══════════════════════════════════════════════════════════════
// A2A PROTOCOL (Agent-to-Agent)
// ═══════════════════════════════════════════════════════════════

// Agent Card (discovery endpoint)
app.get("/a2a/agent-card", (_, res) => {
    console.log('[Merchant Agent] Agent card requested');
    res.json(MerchantAgentCard);
});

// A2A message handler
app.post("/a2a/message", (req, res) => {
    const { capability, input } = req.body;

    console.log('[Merchant Agent] A2A message received:', { capability, input });

    if (capability === "create_cart") {
        try {
            const cart = createCart(input);
            console.log('[Merchant Agent] Cart created:', cart.cartId);
            return res.json(cart);
        } catch (error: any) {
            console.error('[Merchant Agent] Error creating cart:', error.message);
            return res.status(400).json({ error: error.message });
        }
    }

    if (capability === "search_products") {
        const results = searchProducts(input.query, input.maxPrice);
        return res.json({
            count: results.length,
            products: results
        });
    }

    res.status(400).json({ error: "Unknown capability" });
});

// ═══════════════════════════════════════════════════════════════
// HEALTH & ROOT
// ═══════════════════════════════════════════════════════════════

app.get("/health", (_, res) => {
    res.json({ status: "ok", agent: "merchant" });
});

app.get("/", (_, res) => {
    res.json({
        name: "Hushh Marketplace Merchant Agent",
        version: "1.0.0",
        endpoints: {
            products: "/products",
            search: "/products/search?q=iphone",
            categories: "/products/categories",
            brands: "/products/brands",
            productDetail: "/products/:id",
            a2a: "/a2a/agent-card"
        }
    });
});

const PORT = 4001;
app.listen(PORT, () => {
    console.log(`[Merchant Agent] Running on http://localhost:${PORT}`);
    console.log(`[Merchant Agent] Agent Card: http://localhost:${PORT}/a2a/agent-card`);
    console.log(`[Merchant Agent] Products API: http://localhost:${PORT}/products`);
});
