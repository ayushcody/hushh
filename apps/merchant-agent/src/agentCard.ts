export const MerchantAgentCard = {
    agentId: "merchant.amazon.mock",
    name: "Amazon Merchant Agent (Mock)",
    description: "Provides product search and cart creation",
    version: "0.1",
    capabilities: [
        {
            name: "create_cart",
            description: "Create a merchant-signed cart",
            inputSchema: {
                product: "string",
                maxPrice: "number",
                currency: "INR"
            },
            outputSchema: {
                cartId: "string",
                totalAmount: "number",
                currency: "INR",
                expiresAt: "string"
            }
        }
    ],
    endpoints: {
        message: "/a2a/message"
    }
};
