/**
 * MCP Consent Middleware
 * Enforces consent checks before MCP tool execution
 */

import type { MCPRequest, MCPResponse, MCPToolResult } from './types';
import * as consentService from '../services/consent.service';
import { hasConsentForScope } from '../services/consentBits.service';
import { ConsentCategoryId } from '../../../../packages/contracts/consent.schema';

/**
 * Map MCP tools to required consent categories
 */
const TOOL_CONSENT_MAP: Record<string, ConsentCategoryId> = {
    fetchFinancialData: 'financial' as ConsentCategoryId,
    getPortfolio: 'financial' as ConsentCategoryId,
    analyzePortfolio: 'financial' as ConsentCategoryId,
    getStripeBalance: 'financial' as ConsentCategoryId,
    getRevenueMetrics: 'financial' as ConsentCategoryId,
    salesforceFetch: 'purchase' as ConsentCategoryId,
    salesforceCreate: 'purchase' as ConsentCategoryId,
    salesforceUpdate: 'purchase' as ConsentCategoryId,
    salesforceStats: 'purchase' as ConsentCategoryId,
    hubspotFetchContacts: 'purchase' as ConsentCategoryId,
    hubspotFetchCompanies: 'purchase' as ConsentCategoryId,
    hubspotFetchDeals: 'purchase' as ConsentCategoryId,
    hubspotCreateContact: 'purchase' as ConsentCategoryId,
    hubspotCreateDeal: 'purchase' as ConsentCategoryId,
    storeMemory: 'browsing' as ConsentCategoryId, // Memory operations use browsing consent
    retrieveMemory: 'browsing' as ConsentCategoryId,
};

const TOOL_SCOPE_MAP: Record<string, string> = {
    fetchFinancialData: 'finance',
    getPortfolio: 'finance',
    analyzePortfolio: 'finance',
    getStripeBalance: 'finance',
    getRevenueMetrics: 'finance',
    salesforceFetch: 'creator',
    salesforceCreate: 'creator',
    salesforceUpdate: 'creator',
    salesforceStats: 'creator',
    hubspotFetchContacts: 'creator',
    hubspotFetchCompanies: 'creator',
    hubspotFetchDeals: 'creator',
    hubspotCreateContact: 'creator',
    hubspotCreateDeal: 'creator',
    storeMemory: 'general',
    retrieveMemory: 'general'
};

/**
 * Check if user has consent for a given MCP tool
 */
export async function checkToolConsent(
    toolName: string,
    userId: string
): Promise<{ hasConsent: boolean; requiredConsent?: ConsentCategoryId; error?: string }> {
    const requiredConsent = TOOL_CONSENT_MAP[toolName];
    const requiredScope = TOOL_SCOPE_MAP[toolName];

    // Tool doesn't require consent (e.g., consent management tools themselves)
    if (!requiredConsent) {
        return { hasConsent: true };
    }

    // Check if user has granted consent
    const scopedConsent = requiredScope ? await hasConsentForScope(userId, requiredScope) : false;
    const categoryConsent = await consentService.hasConsent(userId, requiredConsent);
    const hasConsent = scopedConsent || categoryConsent;

    return {
        hasConsent,
        requiredConsent,
        error: hasConsent
            ? undefined
            : `User has not granted consent for ${requiredConsent}. Tool: ${toolName}`
    };
}

/**
 * Middleware to enforce consent before MCP tool execution
 */
export async function enforceConsent(
    request: MCPRequest,
    userId: string
): Promise<MCPResponse | null> {
    // Skip consent check for introspection methods
    if (request.method === 'listTools') {
        return null; // Allow
    }

    // Check consent for the requested tool
    const consentCheck = await checkToolConsent(request.method, userId);

    if (!consentCheck.hasConsent) {
        console.warn(`[MCP Consent] Denied tool call: ${request.method} for user ${userId}`);

        return {
            jsonrpc: '2.0',
            id: request.id,
            error: {
                code: -32001, // Custom error code for consent denial
                message: 'Consent required',
                data: {
                    reason: consentCheck.error,
                    requiredConsent: consentCheck.requiredConsent,
                    userId
                }
            }
        };
    }

    // Consent granted - allow request to proceed
    console.log(`[MCP Consent] Approved tool call: ${request.method} for user ${userId}`);
    return null; // null means "allow"
}

/**
 * Get user ID from request context
 * In production, this would extract from JWT token or session
 */
export function extractUserId(request: MCPRequest): string {
    // Check if userId is in params
    if (request.params && typeof request.params === 'object' && 'userId' in request.params) {
        return request.params.userId as string;
    }

    // Strict Security: No fallback
    throw new Error('Security Violation: No userId provided for MCP execution');
}
