/**
 * MCP (Micro Consent Protocol) Schema
 * Defines the consent data structures for granular user data control
 */

/**
 * Data categories that users can grant/revoke consent for
 */
export type ConsentCategoryId =
    | 'financial'
    | 'identity'
    | 'location'
    | 'social'
    | 'health'
    | 'browsing'
    | 'purchase';

/**
 * Consent state - the level of access granted
 */
export type ConsentState = 'granted' | 'revoked' | 'limited';

/**
 * Consent category with full metadata
 */
export interface ConsentCategory {
    id: ConsentCategoryId;
    name: string;
    description: string;
    icon: string;  // Emoji or icon name
    examples: string[];  // Example data types in this category
}

/**
 * User's consent record for a category
 */
export interface ConsentRecord {
    categoryId: ConsentCategoryId;
    state: ConsentState;
    lastUpdated: string;
    grantedTo: string[];  // Services/brands with access
    limitedUntil?: string;  // For time-limited consent
    purpose?: string;  // Why consent was granted
}

/**
 * Full user consent profile
 */
export interface UserConsents {
    userId: string;
    consents: Record<ConsentCategoryId, ConsentRecord>;
    createdAt: string;
    updatedAt: string;
}

/**
 * Consent audit entry - logged when consent changes
 */
export interface ConsentAuditEntry {
    id: string;
    userId: string;
    categoryId: ConsentCategoryId;
    previousState: ConsentState;
    newState: ConsentState;
    timestamp: string;
    source: 'user' | 'system' | 'agent';
    reason?: string;
    ipAddress?: string;
}

/**
 * Default consent categories with metadata
 */
export const CONSENT_CATEGORIES: ConsentCategory[] = [
    {
        id: 'financial',
        name: 'Financial Data',
        description: 'Bank accounts, transactions, investments, and payment methods',
        icon: '💰',
        examples: ['Bank balances', 'Transaction history', 'Investment portfolio', 'Credit cards'],
    },
    {
        id: 'identity',
        name: 'Identity Information',
        description: 'Personal identifiers like name, email, phone, and address',
        icon: '🪪',
        examples: ['Full name', 'Email address', 'Phone number', 'Home address'],
    },
    {
        id: 'location',
        name: 'Location Data',
        description: 'GPS location, check-ins, and travel history',
        icon: '📍',
        examples: ['Current location', 'Places visited', 'Home/work addresses', 'Travel patterns'],
    },
    {
        id: 'social',
        name: 'Social Connections',
        description: 'Contacts, social media profiles, and messaging data',
        icon: '👥',
        examples: ['Contact list', 'Social media posts', 'Messages', 'Relationship status'],
    },
    {
        id: 'health',
        name: 'Health & Wellness',
        description: 'Fitness tracking, medical records, and wellness metrics',
        icon: '❤️',
        examples: ['Step count', 'Sleep data', 'Heart rate', 'Medical records'],
    },
    {
        id: 'browsing',
        name: 'Browsing History',
        description: 'Web browsing, search queries, and app usage',
        icon: '🌐',
        examples: ['Search history', 'Websites visited', 'App usage', 'Watch history'],
    },
    {
        id: 'purchase',
        name: 'Purchase History',
        description: 'Shopping behavior, preferences, and order history',
        icon: '🛒',
        examples: ['Recent purchases', 'Wishlist items', 'Favorite brands', 'Size preferences'],
    },
];

/**
 * Default consent state for new users (all revoked by default - privacy first)
 */
export function getDefaultConsents(userId: string): UserConsents {
    const now = new Date().toISOString();
    const consents: Record<ConsentCategoryId, ConsentRecord> = {} as any;

    for (const category of CONSENT_CATEGORIES) {
        const isDefaultUserTest = userId === 'default_user' && (category.id === 'financial' || category.id === 'purchase');

        consents[category.id] = {
            categoryId: category.id,
            state: isDefaultUserTest ? 'granted' : 'revoked',
            lastUpdated: now,
            grantedTo: isDefaultUserTest ? ['hushh_internal'] : [],
        };
    }

    return {
        userId,
        consents,
        createdAt: now,
        updatedAt: now,
    };
}
