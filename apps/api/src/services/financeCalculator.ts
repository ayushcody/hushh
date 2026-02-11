type FinanceInputs = {
    income?: number;
    expenses?: number;
    cash?: number;
    debt?: number;
    currency?: string;
};

export function calculateMonthlyNet(inputs: FinanceInputs) {
    if (inputs.income == null || inputs.expenses == null) {
        return null;
    }
    return inputs.income - inputs.expenses;
}

export function calculateAffordability(inputs: FinanceInputs, targetAmount: number) {
    const monthlyNet = calculateMonthlyNet(inputs);
    if (monthlyNet == null) {
        return null;
    }
    return {
        affordable: monthlyNet >= targetAmount,
        remaining: monthlyNet - targetAmount
    };
}

export function calculateEmergencyFundCoverage(inputs: FinanceInputs) {
    if (inputs.cash == null || inputs.expenses == null || inputs.expenses === 0) {
        return null;
    }
    return inputs.cash / inputs.expenses;
}
