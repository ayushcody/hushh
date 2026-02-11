/**
 * Cart Service - In-memory cart management per user session
 */

export interface CartItem {
    id: string;
    productId: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    quantity: number;
    image?: string;
    brand?: string;
}

export interface Cart {
    userId: string;
    items: CartItem[];
    totalAmount: number;
    currency: string;
    createdAt: Date;
    updatedAt: Date;
}

// In-memory store (would be Redis/DB in production)
const carts = new Map<string, Cart>();

export const cartService = {
    getCart(userId: string): Cart {
        let cart = carts.get(userId);
        if (!cart) {
            cart = {
                userId,
                items: [],
                totalAmount: 0,
                currency: 'INR',
                createdAt: new Date(),
                updatedAt: new Date()
            };
            carts.set(userId, cart);
        }
        return cart;
    },

    addToCart(userId: string, product: {
        id: string;
        name: string;
        description: string;
        price: number;
        currency: string;
        image?: string;
        brand?: string;
    }, quantity: number = 1): Cart {
        const cart = this.getCart(userId);

        // Check if item already in cart
        const existingIndex = cart.items.findIndex(item => item.productId === product.id);

        if (existingIndex >= 0) {
            cart.items[existingIndex].quantity += quantity;
        } else {
            cart.items.push({
                id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                productId: product.id,
                name: product.name,
                description: product.description,
                price: product.price,
                currency: product.currency || 'INR',
                quantity,
                image: product.image,
                brand: product.brand
            });
        }

        // Recalculate total
        cart.totalAmount = cart.items.reduce(
            (sum, item) => sum + (item.price * item.quantity),
            0
        );
        cart.currency = product.currency || 'INR';
        cart.updatedAt = new Date();

        carts.set(userId, cart);
        return cart;
    },

    removeFromCart(userId: string, itemId: string): Cart {
        const cart = this.getCart(userId);
        cart.items = cart.items.filter(item => item.id !== itemId);

        // Recalculate total
        cart.totalAmount = cart.items.reduce(
            (sum, item) => sum + (item.price * item.quantity),
            0
        );
        cart.updatedAt = new Date();

        carts.set(userId, cart);
        return cart;
    },

    updateQuantity(userId: string, itemId: string, quantity: number): Cart {
        const cart = this.getCart(userId);
        const item = cart.items.find(i => i.id === itemId);

        if (item) {
            if (quantity <= 0) {
                return this.removeFromCart(userId, itemId);
            }
            item.quantity = quantity;
        }

        // Recalculate total
        cart.totalAmount = cart.items.reduce(
            (sum, item) => sum + (item.price * item.quantity),
            0
        );
        cart.updatedAt = new Date();

        carts.set(userId, cart);
        return cart;
    },

    clearCart(userId: string): Cart {
        const cart = this.getCart(userId);
        cart.items = [];
        cart.totalAmount = 0;
        cart.updatedAt = new Date();
        carts.set(userId, cart);
        return cart;
    },

    getCartSummary(userId: string): { itemCount: number; total: number; currency: string } {
        const cart = this.getCart(userId);
        return {
            itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
            total: cart.totalAmount,
            currency: cart.currency
        };
    }
};

export default cartService;
