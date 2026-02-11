export type Permission =
    | "READ_MARKETPLACE"
    | "ANALYZE_BUDGET"
    | "PREPARE_PURCHASE"
    | "EXECUTE_PURCHASE";

export type UserPermissions = {
    userId: string;
    granted: Permission[];
};
