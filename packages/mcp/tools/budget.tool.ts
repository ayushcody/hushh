export async function checkBudget(input: { price: number }) {
    const monthlyBudget = 80000;
    const currentSpend = 52000;

    return {
        success: true,
        data: {
            affordable: currentSpend + input.price <= monthlyBudget,
            remaining: monthlyBudget - (currentSpend + input.price)
        }
    };
}
