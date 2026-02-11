import { searchMarketplace } from '../tools/marketplace.tool';
import { checkBudget } from '../tools/budget.tool';

export async function callTool(name: string, input: any) {
    switch (name) {
        case 'marketplace_search':
            return searchMarketplace(input);
        case 'budget_check':
            return checkBudget(input);
        default:
            throw new Error(`Unknown MCP tool: ${name}`);
    }
}