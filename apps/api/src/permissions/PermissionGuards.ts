import { getUserPermissions } from "./PermissionRegistry";
import { validateMandate } from "../payments/mandateValidator";
import { Permission } from '../../../packages/contracts/permissions';

type GuardInput = {
    userId: string;
    requiredPermission: Permission;
    mandate?: any;
};

import { logAuditEvent } from "../audit/AuditLogger";

export function enforcePermission(input: GuardInput) {
    const { userId, requiredPermission, mandate } = input;

    // Audit: Permission checked
    logAuditEvent({
        userId,
        agentId: "hushh.main.agent",
        type: "PERMISSION_CHECKED",
        data: { permission: requiredPermission },
    });

    const perms = getUserPermissions(userId);

    if (!perms.granted.includes(requiredPermission)) {
        // Audit: Execution blocked
        logAuditEvent({
            userId,
            agentId: "hushh.main.agent",
            type: "EXECUTION_BLOCKED",
            data: { reason: `PERMISSION_DENIED:${requiredPermission}` },
        });
        throw new Error(`PERMISSION_DENIED:${requiredPermission}`);
    }

    // EXECUTE-level permissions require mandate
    if (requiredPermission === "EXECUTE_PURCHASE") {
        try {
            validateMandate(mandate ?? null);
            // Audit: Mandate validated
            logAuditEvent({
                userId,
                agentId: "hushh.main.agent",
                type: "MANDATE_VALIDATED",
                data: { mandateType: "PAYMENT_MANDATE" },
            });
        } catch (e: any) {
            // Audit: Execution blocked (mandate fail)
            logAuditEvent({
                userId,
                agentId: "hushh.main.agent",
                type: "EXECUTION_BLOCKED",
                data: { reason: e.message },
            });
            throw e;
        }
    }
}
