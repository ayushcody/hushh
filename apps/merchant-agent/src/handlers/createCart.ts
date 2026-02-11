import { MerchantCart } from "../types";
import { v4 as uuid } from "uuid";
import { searchProducts } from "../data/productCatalog";

/**
 * Deterministic cart creation
 * Uses the full product catalog to find matching products
 */
export function createCart(input: {
    product: string;
    maxPrice: number;
}): MerchantCart {
    // Search the full catalog
    const results = searchProducts(input.product, input.maxPrice);

    if (results.length === 0) {
        throw new Error(`No products matching "${input.product}" within budget ₹${input.maxPrice.toLocaleString()}`);
    }

    // Select first matching product (deterministic)
    const selectedProduct = results[0];

    return {
        cartId: uuid(),
        merchantId: "merchant.amazon.mock",
        items: [
            {
                productId: selectedProduct.id,
                name: selectedProduct.name,
                price: selectedProduct.price,
                currency: "INR",
            }
        ],
        totalAmount: selectedProduct.price,
        currency: "INR",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 min expiry
        merchantSignature: `MERCHANT_SIG_${Date.now()}` // simulated
    };
}
