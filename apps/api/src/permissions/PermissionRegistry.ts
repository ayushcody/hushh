import { UserPermissions, Permission } from '../../../packages/contracts/permissions';

const store = new Map<string, UserPermissions>();

export function getUserPermissions(userId: string): UserPermissions {
    return (
        store.get(userId) ?? {
            userId,
            granted: ["READ_MARKETPLACE", "ANALYZE_BUDGET"]
        }
    );
}

export function grantPermission(
    userId: string,
    permission: Permission
) {
    const current = getUserPermissions(userId);
    store.set(userId, {
        userId,
        granted: [...new Set([...current.granted, permission])]
    });
}
