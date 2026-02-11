export function listTools() {
    return [
        {
            name: 'marketplace_search',
            description: 'Search products in marketplace',
            inputSchema: {
                product: 'string',
                maxPrice: 'number'
            }
        },
        {
            name: 'budget_check',
            description: 'Check if purchase fits budget',
            inputSchema: {
                price: 'number'
            }
        }
    ];
}