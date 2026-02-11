export type AgentIntent =
    | {
        type: "MARKETPLACE_SEARCH";
        product: string;
        maxPrice: number;
    }
    | {
        type: "AFFORDABILITY_CHECK";
        product: string;
        targetPrice?: number;
    }
    | {
        type: "UNKNOWN";
        reason: string;
    };
