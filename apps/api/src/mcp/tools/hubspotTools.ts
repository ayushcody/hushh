/**
 * MCP Tool: HubSpot CRM Integration (Mock)
 * Provides CRM data access for enterprise agents
 * Features realistic mock data for demo purposes
 */

import type { MCPToolResult } from '../../mcp/types';

// ============================================
// REALISTIC MOCK DATA
// ============================================

const COMPANIES = [
    { id: 'comp001', name: 'Innovate Tech Solutions', domain: 'innovatetech.io', industry: 'Information Technology', type: 'PROSPECT', city: 'San Francisco', state: 'CA', country: 'United States', numberOfEmployees: 150, annualRevenue: 12000000, lifecycleStage: 'opportunity', createDate: '2025-08-15T10:00:00Z', lastModified: '2026-01-20T14:30:00Z' },
    { id: 'comp002', name: 'HealthFirst Medical', domain: 'healthfirst.com', industry: 'Healthcare', type: 'CUSTOMER', city: 'Boston', state: 'MA', country: 'United States', numberOfEmployees: 850, annualRevenue: 95000000, lifecycleStage: 'customer', createDate: '2024-03-10T09:00:00Z', lastModified: '2026-02-01T11:00:00Z' },
    { id: 'comp003', name: 'GreenLeaf Organics', domain: 'greenleaforganics.com', industry: 'Consumer Goods', type: 'CUSTOMER', city: 'Portland', state: 'OR', country: 'United States', numberOfEmployees: 320, annualRevenue: 45000000, lifecycleStage: 'customer', createDate: '2025-01-22T08:30:00Z', lastModified: '2026-01-28T16:45:00Z' },
    { id: 'comp004', name: 'Velocity Motors', domain: 'velocitymotors.com', industry: 'Automotive', type: 'PROSPECT', city: 'Detroit', state: 'MI', country: 'United States', numberOfEmployees: 1200, annualRevenue: 280000000, lifecycleStage: 'salesqualifiedlead', createDate: '2025-11-05T12:00:00Z', lastModified: '2026-02-05T09:15:00Z' },
    { id: 'comp005', name: 'Summit Financial Group', domain: 'summitfinancial.com', industry: 'Financial Services', type: 'CUSTOMER', city: 'New York', state: 'NY', country: 'United States', numberOfEmployees: 450, annualRevenue: 165000000, lifecycleStage: 'customer', createDate: '2024-06-18T14:00:00Z', lastModified: '2026-02-03T10:30:00Z' },
    { id: 'comp006', name: 'BlueSky Airlines', domain: 'blueskyair.com', industry: 'Transportation', type: 'PROSPECT', city: 'Dallas', state: 'TX', country: 'United States', numberOfEmployees: 5800, annualRevenue: 1200000000, lifecycleStage: 'marketingqualifiedlead', createDate: '2025-12-01T11:00:00Z', lastModified: '2026-01-15T08:00:00Z' },
    { id: 'comp007', name: 'EduLearn Academy', domain: 'edulearn.edu', industry: 'Education', type: 'CUSTOMER', city: 'Chicago', state: 'IL', country: 'United States', numberOfEmployees: 180, annualRevenue: 22000000, lifecycleStage: 'customer', createDate: '2025-02-14T10:30:00Z', lastModified: '2026-01-30T13:00:00Z' },
    { id: 'comp008', name: 'SecureNet Cybersecurity', domain: 'securenet.io', industry: 'Information Technology', type: 'PARTNER', city: 'Austin', state: 'TX', country: 'United States', numberOfEmployees: 95, annualRevenue: 18000000, lifecycleStage: 'customer', createDate: '2024-09-08T09:00:00Z', lastModified: '2026-02-06T15:20:00Z' },
    { id: 'comp009', name: 'Coastal Properties', domain: 'coastalproperties.com', industry: 'Real Estate', type: 'PROSPECT', city: 'Miami', state: 'FL', country: 'United States', numberOfEmployees: 75, annualRevenue: 35000000, lifecycleStage: 'lead', createDate: '2026-01-08T14:00:00Z', lastModified: '2026-02-07T11:30:00Z' },
    { id: 'comp010', name: 'FreshMart Groceries', domain: 'freshmart.com', industry: 'Retail', type: 'CUSTOMER', city: 'Los Angeles', state: 'CA', country: 'United States', numberOfEmployees: 2200, annualRevenue: 420000000, lifecycleStage: 'customer', createDate: '2024-04-20T08:00:00Z', lastModified: '2026-02-04T12:00:00Z' },
];

const CONTACTS = [
    // Innovate Tech Solutions
    { id: 'con001', firstName: 'Marcus', lastName: 'Williams', email: 'marcus.williams@innovatetech.io', phone: '+1-415-555-1001', jobTitle: 'CEO', company: 'Innovate Tech Solutions', companyId: 'comp001', lifecycleStage: 'opportunity', leadStatus: 'IN_PROGRESS', createDate: '2025-08-15T10:05:00Z' },
    { id: 'con002', firstName: 'Priya', lastName: 'Sharma', email: 'priya.sharma@innovatetech.io', phone: '+1-415-555-1002', jobTitle: 'CTO', company: 'Innovate Tech Solutions', companyId: 'comp001', lifecycleStage: 'opportunity', leadStatus: 'IN_PROGRESS', createDate: '2025-09-02T11:30:00Z' },

    // HealthFirst Medical
    { id: 'con003', firstName: 'Dr. James', lastName: 'Patterson', email: 'j.patterson@healthfirst.com', phone: '+1-617-555-2001', jobTitle: 'Chief Medical Officer', company: 'HealthFirst Medical', companyId: 'comp002', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2024-03-10T09:15:00Z' },
    { id: 'con004', firstName: 'Linda', lastName: 'Chen', email: 'l.chen@healthfirst.com', phone: '+1-617-555-2002', jobTitle: 'IT Director', company: 'HealthFirst Medical', companyId: 'comp002', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2024-03-15T10:00:00Z' },
    { id: 'con005', firstName: 'Robert', lastName: 'Garcia', email: 'r.garcia@healthfirst.com', phone: '+1-617-555-2003', jobTitle: 'Procurement Manager', company: 'HealthFirst Medical', companyId: 'comp002', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2024-04-02T14:30:00Z' },

    // GreenLeaf Organics
    { id: 'con006', firstName: 'Samantha', lastName: 'Green', email: 'sam.green@greenleaforganics.com', phone: '+1-503-555-3001', jobTitle: 'Founder & CEO', company: 'GreenLeaf Organics', companyId: 'comp003', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2025-01-22T08:45:00Z' },
    { id: 'con007', firstName: 'Tyler', lastName: 'Brooks', email: 't.brooks@greenleaforganics.com', phone: '+1-503-555-3002', jobTitle: 'Operations Director', company: 'GreenLeaf Organics', companyId: 'comp003', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2025-02-10T09:00:00Z' },

    // Velocity Motors
    { id: 'con008', firstName: 'Antonio', lastName: 'Rossi', email: 'a.rossi@velocitymotors.com', phone: '+1-313-555-4001', jobTitle: 'VP of Digital Transformation', company: 'Velocity Motors', companyId: 'comp004', lifecycleStage: 'salesqualifiedlead', leadStatus: 'IN_PROGRESS', createDate: '2025-11-05T12:15:00Z' },
    { id: 'con009', firstName: 'Diana', lastName: 'Ford', email: 'd.ford@velocitymotors.com', phone: '+1-313-555-4002', jobTitle: 'CIO', company: 'Velocity Motors', companyId: 'comp004', lifecycleStage: 'salesqualifiedlead', leadStatus: 'IN_PROGRESS', createDate: '2025-11-10T10:00:00Z' },

    // Summit Financial Group
    { id: 'con010', firstName: 'Elizabeth', lastName: 'Warren', email: 'e.warren@summitfinancial.com', phone: '+1-212-555-5001', jobTitle: 'Managing Partner', company: 'Summit Financial Group', companyId: 'comp005', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2024-06-18T14:20:00Z' },
    { id: 'con011', firstName: 'Michael', lastName: 'Chang', email: 'm.chang@summitfinancial.com', phone: '+1-212-555-5002', jobTitle: 'Head of Technology', company: 'Summit Financial Group', companyId: 'comp005', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2024-07-05T11:00:00Z' },

    // BlueSky Airlines
    { id: 'con012', firstName: 'Jennifer', lastName: 'Blake', email: 'j.blake@blueskyair.com', phone: '+1-214-555-6001', jobTitle: 'Chief Digital Officer', company: 'BlueSky Airlines', companyId: 'comp006', lifecycleStage: 'marketingqualifiedlead', leadStatus: 'NEW', createDate: '2025-12-01T11:15:00Z' },

    // EduLearn Academy
    { id: 'con013', firstName: 'Dr. Sarah', lastName: 'Mitchell', email: 's.mitchell@edulearn.edu', phone: '+1-312-555-7001', jobTitle: 'Academic Dean', company: 'EduLearn Academy', companyId: 'comp007', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2025-02-14T10:45:00Z' },
    { id: 'con014', firstName: 'Kevin', lastName: 'O\'Sullivan', email: 'k.osullivan@edulearn.edu', phone: '+1-312-555-7002', jobTitle: 'Director of EdTech', company: 'EduLearn Academy', companyId: 'comp007', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2025-02-20T09:30:00Z' },

    // SecureNet Cybersecurity
    { id: 'con015', firstName: 'Alex', lastName: 'Volkov', email: 'a.volkov@securenet.io', phone: '+1-512-555-8001', jobTitle: 'Founder & CISO', company: 'SecureNet Cybersecurity', companyId: 'comp008', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2024-09-08T09:20:00Z' },

    // Coastal Properties
    { id: 'con016', firstName: 'Maria', lastName: 'Santos', email: 'm.santos@coastalproperties.com', phone: '+1-305-555-9001', jobTitle: 'Principal Broker', company: 'Coastal Properties', companyId: 'comp009', lifecycleStage: 'lead', leadStatus: 'NEW', createDate: '2026-01-08T14:10:00Z' },

    // FreshMart Groceries
    { id: 'con017', firstName: 'David', lastName: 'Kim', email: 'd.kim@freshmart.com', phone: '+1-310-555-0001', jobTitle: 'VP of E-commerce', company: 'FreshMart Groceries', companyId: 'comp010', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2024-04-22T08:30:00Z' },
    { id: 'con018', firstName: 'Rachel', lastName: 'Morrison', email: 'r.morrison@freshmart.com', phone: '+1-310-555-0002', jobTitle: 'Supply Chain Director', company: 'FreshMart Groceries', companyId: 'comp010', lifecycleStage: 'customer', leadStatus: 'CONNECTED', createDate: '2024-05-15T10:00:00Z' },
];

const DEALS = [
    // Closed Won
    { id: 'deal001', dealName: 'HealthFirst - Annual Platform License', amount: 285000, stage: 'closedwon', closeDate: '2025-12-20', pipeline: 'default', companyId: 'comp002', contactId: 'con003', ownerId: 'owner001', probability: 100, createDate: '2025-06-15T10:00:00Z' },
    { id: 'deal002', dealName: 'GreenLeaf - E-commerce Integration', amount: 95000, stage: 'closedwon', closeDate: '2025-11-30', pipeline: 'default', companyId: 'comp003', contactId: 'con006', ownerId: 'owner002', probability: 100, createDate: '2025-08-01T09:00:00Z' },
    { id: 'deal003', dealName: 'Summit Financial - Risk Dashboard', amount: 175000, stage: 'closedwon', closeDate: '2025-10-15', pipeline: 'default', companyId: 'comp005', contactId: 'con010', ownerId: 'owner001', probability: 100, createDate: '2025-05-20T14:00:00Z' },
    { id: 'deal004', dealName: 'EduLearn - LMS Platform', amount: 68000, stage: 'closedwon', closeDate: '2025-09-01', pipeline: 'default', companyId: 'comp007', contactId: 'con013', ownerId: 'owner003', probability: 100, createDate: '2025-04-10T11:00:00Z' },

    // Contract Sent
    { id: 'deal005', dealName: 'Innovate Tech - Enterprise Suite', amount: 320000, stage: 'contractsent', closeDate: '2026-02-28', pipeline: 'default', companyId: 'comp001', contactId: 'con001', ownerId: 'owner001', probability: 80, createDate: '2025-10-05T10:00:00Z' },
    { id: 'deal006', dealName: 'SecureNet - Partnership Program', amount: 150000, stage: 'contractsent', closeDate: '2026-02-15', pipeline: 'default', companyId: 'comp008', contactId: 'con015', ownerId: 'owner002', probability: 75, createDate: '2025-11-20T09:00:00Z' },

    // Proposal Made
    { id: 'deal007', dealName: 'Velocity Motors - Digital Platform', amount: 850000, stage: 'proposalmade', closeDate: '2026-04-30', pipeline: 'default', companyId: 'comp004', contactId: 'con008', ownerId: 'owner001', probability: 50, createDate: '2025-12-01T14:00:00Z' },
    { id: 'deal008', dealName: 'FreshMart - Inventory System', amount: 420000, stage: 'proposalmade', closeDate: '2026-03-31', pipeline: 'default', companyId: 'comp010', contactId: 'con017', ownerId: 'owner003', probability: 55, createDate: '2025-11-15T10:30:00Z' },

    // Qualified to Buy
    { id: 'deal009', dealName: 'BlueSky - Customer Experience Platform', amount: 1200000, stage: 'qualifiedtobuy', closeDate: '2026-06-30', pipeline: 'default', companyId: 'comp006', contactId: 'con012', ownerId: 'owner001', probability: 25, createDate: '2026-01-10T11:00:00Z' },

    // Appointment Scheduled
    { id: 'deal010', dealName: 'Coastal Properties - CRM Implementation', amount: 85000, stage: 'appointmentscheduled', closeDate: '2026-05-15', pipeline: 'default', companyId: 'comp009', contactId: 'con016', ownerId: 'owner002', probability: 15, createDate: '2026-01-20T14:00:00Z' },

    // Closed Lost
    { id: 'deal011', dealName: 'HealthFirst - Mobile App Expansion', amount: 125000, stage: 'closedlost', closeDate: '2025-08-30', pipeline: 'default', companyId: 'comp002', contactId: 'con004', ownerId: 'owner002', probability: 0, createDate: '2025-03-15T09:00:00Z', closedLostReason: 'Budget constraints' },
];

// All mock data
const mockData: Record<string, any[]> = {
    companies: COMPANIES,
    contacts: CONTACTS,
    deals: DEALS
};

// ============================================
// QUERY PARSER
// ============================================

function parseHubSpotFilter(query: string, records: any[]): any[] {
    if (!query || query.trim() === '') {
        return records;
    }

    const queryLower = query.toLowerCase().trim();

    // Handle property filters: "property = value"
    const propertyMatch = queryLower.match(/^(\w+)\s*=\s*['"]?([^'"]+)['"]?$/i);
    if (propertyMatch) {
        const [, field, value] = propertyMatch;
        return records.filter(r => {
            const recordValue = r[field] || r[field.charAt(0).toLowerCase() + field.slice(1)];
            return recordValue?.toString().toLowerCase() === value.toLowerCase();
        });
    }

    // Handle CONTAINS filter
    const containsMatch = queryLower.match(/(\w+)\s+contains\s+['"]?([^'"]+)['"]?/i);
    if (containsMatch) {
        const [, field, value] = containsMatch;
        return records.filter(r => {
            const recordValue = r[field] || r[field.charAt(0).toLowerCase() + field.slice(1)];
            return recordValue?.toString().toLowerCase().includes(value.toLowerCase());
        });
    }

    // Fallback: simple text search
    return records.filter(r =>
        JSON.stringify(r).toLowerCase().includes(queryLower)
    );
}

// ============================================
// HUBSPOT TOOLS
// ============================================

export const hubspotTools = {
    /**
     * Fetch contacts from HubSpot
     */
    hubspotFetchContacts: async (params: {
        query?: string;
        limit?: number;
    }): Promise<MCPToolResult> => {
        const { query = '', limit = 50 } = params;

        const filtered = parseHubSpotFilter(query, CONTACTS);
        const limited = filtered.slice(0, limit);

        // Enrich with company data
        const enriched = limited.map(contact => {
            const enrichedContact = { ...contact };
            if (contact.companyId) {
                const company = COMPANIES.find(c => c.id === contact.companyId);
                if (company) {
                    enrichedContact.companyName = company.name;
                    enrichedContact.companyIndustry = company.industry;
                }
            }
            return enrichedContact;
        });

        return {
            success: true,
            data: {
                objectType: 'contacts',
                records: enriched,
                count: enriched.length,
                totalCount: filtered.length,
                timestamp: new Date().toISOString()
            }
        };
    },

    /**
     * Fetch companies from HubSpot
     */
    hubspotFetchCompanies: async (params: {
        query?: string;
        limit?: number;
    }): Promise<MCPToolResult> => {
        const { query = '', limit = 50 } = params;

        const filtered = parseHubSpotFilter(query, COMPANIES);
        const limited = filtered.slice(0, limit);

        // Enrich with contact count
        const enriched = limited.map(company => ({
            ...company,
            contactCount: CONTACTS.filter(c => c.companyId === company.id).length,
            dealCount: DEALS.filter(d => d.companyId === company.id).length
        }));

        return {
            success: true,
            data: {
                objectType: 'companies',
                records: enriched,
                count: enriched.length,
                totalCount: filtered.length,
                timestamp: new Date().toISOString()
            }
        };
    },

    /**
     * Fetch deals from HubSpot
     */
    hubspotFetchDeals: async (params: {
        query?: string;
        limit?: number;
        stage?: string;
    }): Promise<MCPToolResult> => {
        const { query = '', limit = 50, stage } = params;

        let records = [...DEALS];

        // Filter by stage if provided
        if (stage) {
            records = records.filter(d => d.stage.toLowerCase() === stage.toLowerCase());
        }

        const filtered = parseHubSpotFilter(query, records);
        const limited = filtered.slice(0, limit);

        // Enrich with company and contact data
        const enriched = limited.map(deal => {
            const enrichedDeal = { ...deal };
            if (deal.companyId) {
                const company = COMPANIES.find(c => c.id === deal.companyId);
                if (company) {
                    enrichedDeal.companyName = company.name;
                }
            }
            if (deal.contactId) {
                const contact = CONTACTS.find(c => c.id === deal.contactId);
                if (contact) {
                    enrichedDeal.contactName = `${contact.firstName} ${contact.lastName}`;
                    enrichedDeal.contactEmail = contact.email;
                }
            }
            return enrichedDeal;
        });

        return {
            success: true,
            data: {
                objectType: 'deals',
                records: enriched,
                count: enriched.length,
                totalCount: filtered.length,
                timestamp: new Date().toISOString()
            }
        };
    },

    /**
     * Create a new contact in HubSpot
     */
    hubspotCreateContact: async (params: {
        firstName: string;
        lastName: string;
        email: string;
        phone?: string;
        company?: string;
        jobTitle?: string;
    }): Promise<MCPToolResult> => {
        const { firstName, lastName, email, phone, company, jobTitle } = params;

        const newContact = {
            id: `con_${Date.now()}`,
            firstName,
            lastName,
            email,
            phone: phone || null,
            company: company || null,
            jobTitle: jobTitle || null,
            lifecycleStage: 'lead',
            leadStatus: 'NEW',
            createDate: new Date().toISOString()
        };

        return {
            success: true,
            data: {
                id: newContact.id,
                objectType: 'contact',
                created: true,
                record: newContact
            }
        };
    },

    /**
     * Create a new deal in HubSpot
     */
    hubspotCreateDeal: async (params: {
        dealName: string;
        amount: number;
        stage?: string;
        closeDate?: string;
        companyId?: string;
        contactId?: string;
    }): Promise<MCPToolResult> => {
        const { dealName, amount, stage = 'appointmentscheduled', closeDate, companyId, contactId } = params;

        const newDeal = {
            id: `deal_${Date.now()}`,
            dealName,
            amount,
            stage,
            closeDate: closeDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            pipeline: 'default',
            companyId: companyId || null,
            contactId: contactId || null,
            probability: stage === 'closedwon' ? 100 : stage === 'closedlost' ? 0 : 25,
            createDate: new Date().toISOString()
        };

        return {
            success: true,
            data: {
                id: newDeal.id,
                objectType: 'deal',
                created: true,
                record: newDeal
            }
        };
    },

    /**
     * Get HubSpot pipeline statistics
     */
    hubspotPipelineStats: async (params: {}): Promise<MCPToolResult> => {
        const byStage: Record<string, { count: number; value: number }> = {};
        let totalPipeline = 0;
        let closedWonTotal = 0;
        let closedLostTotal = 0;

        DEALS.forEach(deal => {
            if (!byStage[deal.stage]) {
                byStage[deal.stage] = { count: 0, value: 0 };
            }
            byStage[deal.stage].count++;
            byStage[deal.stage].value += deal.amount;

            if (deal.stage === 'closedwon') {
                closedWonTotal += deal.amount;
            } else if (deal.stage === 'closedlost') {
                closedLostTotal += deal.amount;
            } else {
                totalPipeline += deal.amount;
            }
        });

        return {
            success: true,
            data: {
                byStage,
                totalPipeline,
                closedWonTotal,
                closedLostTotal,
                totalDeals: DEALS.length,
                winRate: Math.round((DEALS.filter(d => d.stage === 'closedwon').length / DEALS.filter(d => d.stage.startsWith('closed')).length) * 100),
                timestamp: new Date().toISOString()
            }
        };
    }
};
