/**
 * MCP Tool: Consent Management
 * Exposes user consent checks and updates via MCP
 */

import type { MCPToolResult } from '../../mcp/types';
import * as consentService from '../../services/consent.service';
import { ConsentCategoryId, ConsentState } from '../../../../../packages/contracts/consent.schema';

export const consentTools = {
    /**
     * Check if user has given consent for a specific data type
     */
    checkConsent: async (params: {
        userId: string;
        dataType: ConsentCategoryId
    }): Promise<MCPToolResult> => {
        const { userId, dataType } = params;

        try {
            const hasConsent = await consentService.hasConsent(userId, dataType);

            return {
                success: true,
                data: {
                    userId,
                    dataType,
                    hasConsent,
                    timestamp: new Date().toISOString()
                }
            };
        } catch (error: any) {
            return {
                success: false,
                error: `Failed to check consent: ${error.message}`
            };
        }
    },

    /**
     * Update user consent
     */
    updateConsent: async (params: {
        userId: string;
        dataType: ConsentCategoryId;
        granted: boolean;
    }): Promise<MCPToolResult> => {
        const { userId, dataType, granted } = params;

        try {
            // Convert boolean to ConsentState
            const newState: ConsentState = granted ? 'granted' : 'revoked';

            await consentService.updateConsent(userId, dataType, newState, {
                source: 'agent',
                reason: `MCP tool: ${granted ? 'granted' : 'revoked'} by agent`
            });

            return {
                success: true,
                data: {
                    userId,
                    dataType,
                    granted,
                    updatedAt: new Date().toISOString()
                }
            };
        } catch (error: any) {
            return {
                success: false,
                error: `Failed to update consent: ${error.message}`
            };
        }
    },

    /**
     * Get all user consents
     */
    getAllConsents: async (params: { userId: string }): Promise<MCPToolResult> => {
        const { userId } = params;

        try {
            const consents = await consentService.getUserConsents(userId);

            return {
                success: true,
                data: {
                    userId,
                    consents: consents.consents,
                    timestamp: new Date().toISOString()
                }
            };
        } catch (error: any) {
            return {
                success: false,
                error: `Failed to get consents: ${error.message}`
            };
        }
    }
};
