export type MerchantCart = {
    cartId: string;
    merchantId: string;
    items: Array<{
        productId: string;
        name: string;
        price: number;
        currency: "INR";
    }>;
    totalAmount: number;
    currency: "INR";
    expiresAt: string;
    merchantSignature: string; // simulated
};
