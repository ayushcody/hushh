/**
 * MCP Tool: Salesforce Integration (Enhanced Mock)
 * Provides CRM data access for enterprise agents
 * Features realistic mock data for demo purposes
 */

import type { MCPToolResult } from '../../mcp/types';

// ============================================
// REALISTIC MOCK DATA
// ============================================

const ACCOUNTS = [
    // Technology
    { Id: 'acc001', Name: 'Acme Technologies', Industry: 'Technology', AnnualRevenue: 15000000, Employees: 250, Website: 'acme-tech.com', Type: 'Customer', BillingCity: 'San Francisco', BillingState: 'CA', BillingCountry: 'USA', Rating: 'Hot', Description: 'Enterprise software solutions provider' },
    { Id: 'acc002', Name: 'NexGen AI Labs', Industry: 'Technology', AnnualRevenue: 8500000, Employees: 85, Website: 'nexgen-ai.com', Type: 'Customer', BillingCity: 'Palo Alto', BillingState: 'CA', BillingCountry: 'USA', Rating: 'Hot', Description: 'AI/ML research and products' },
    { Id: 'acc003', Name: 'CloudFirst Solutions', Industry: 'Technology', AnnualRevenue: 22000000, Employees: 180, Website: 'cloudfirst.io', Type: 'Partner', BillingCity: 'Seattle', BillingState: 'WA', BillingCountry: 'USA', Rating: 'Warm', Description: 'Cloud infrastructure and DevOps' },
    { Id: 'acc004', Name: 'DataStream Analytics', Industry: 'Technology', AnnualRevenue: 5200000, Employees: 45, Website: 'datastream.com', Type: 'Prospect', BillingCity: 'Austin', BillingState: 'TX', BillingCountry: 'USA', Rating: 'Warm', Description: 'Business intelligence platform' },

    // Healthcare
    { Id: 'acc005', Name: 'MedTech Innovations', Industry: 'Healthcare', AnnualRevenue: 45000000, Employees: 520, Website: 'medtech-inn.com', Type: 'Customer', BillingCity: 'Boston', BillingState: 'MA', BillingCountry: 'USA', Rating: 'Hot', Description: 'Medical devices and diagnostics' },
    { Id: 'acc006', Name: 'HealthPlus Network', Industry: 'Healthcare', AnnualRevenue: 120000000, Employees: 2500, Website: 'healthplus.org', Type: 'Customer', BillingCity: 'Chicago', BillingState: 'IL', BillingCountry: 'USA', Rating: 'Hot', Description: 'Hospital network and healthcare services' },
    { Id: 'acc007', Name: 'BioGen Therapeutics', Industry: 'Healthcare', AnnualRevenue: 78000000, Employees: 380, Website: 'biogen-tx.com', Type: 'Partner', BillingCity: 'San Diego', BillingState: 'CA', BillingCountry: 'USA', Rating: 'Warm', Description: 'Pharmaceutical research' },

    // Financial Services
    { Id: 'acc008', Name: 'Pinnacle Investments', Industry: 'Financial Services', AnnualRevenue: 250000000, Employees: 850, Website: 'pinnacle-inv.com', Type: 'Customer', BillingCity: 'New York', BillingState: 'NY', BillingCountry: 'USA', Rating: 'Hot', Description: 'Wealth management and trading' },
    { Id: 'acc009', Name: 'SecureBank Global', Industry: 'Financial Services', AnnualRevenue: 890000000, Employees: 5200, Website: 'securebank.com', Type: 'Customer', BillingCity: 'Charlotte', BillingState: 'NC', BillingCountry: 'USA', Rating: 'Hot', Description: 'Commercial and retail banking' },
    { Id: 'acc010', Name: 'InsureSafe Corp', Industry: 'Financial Services', AnnualRevenue: 180000000, Employees: 1200, Website: 'insuresafe.com', Type: 'Prospect', BillingCity: 'Hartford', BillingState: 'CT', BillingCountry: 'USA', Rating: 'Warm', Description: 'Insurance products and services' },

    // Retail & E-commerce
    { Id: 'acc011', Name: 'ShopNow Retail', Industry: 'Retail', AnnualRevenue: 95000000, Employees: 3500, Website: 'shopnow.com', Type: 'Customer', BillingCity: 'Dallas', BillingState: 'TX', BillingCountry: 'USA', Rating: 'Hot', Description: 'Omnichannel retail chain' },
    { Id: 'acc012', Name: 'LuxeStyle Brands', Industry: 'Retail', AnnualRevenue: 42000000, Employees: 450, Website: 'luxestyle.com', Type: 'Customer', BillingCity: 'Los Angeles', BillingState: 'CA', BillingCountry: 'USA', Rating: 'Warm', Description: 'Premium fashion and accessories' },

    // Manufacturing
    { Id: 'acc013', Name: 'PrecisionParts Inc', Industry: 'Manufacturing', AnnualRevenue: 68000000, Employees: 920, Website: 'precisionparts.com', Type: 'Customer', BillingCity: 'Detroit', BillingState: 'MI', BillingCountry: 'USA', Rating: 'Warm', Description: 'Industrial components manufacturer' },
    { Id: 'acc014', Name: 'GreenEnergy Systems', Industry: 'Manufacturing', AnnualRevenue: 115000000, Employees: 680, Website: 'greenenergy.com', Type: 'Partner', BillingCity: 'Denver', BillingState: 'CO', BillingCountry: 'USA', Rating: 'Hot', Description: 'Solar and wind energy equipment' },

    // Professional Services
    { Id: 'acc015', Name: 'ConsultPro Partners', Industry: 'Professional Services', AnnualRevenue: 35000000, Employees: 280, Website: 'consultpro.com', Type: 'Partner', BillingCity: 'Washington', BillingState: 'DC', BillingCountry: 'USA', Rating: 'Warm', Description: 'Management consulting firm' },
    { Id: 'acc016', Name: 'LegalEagle LLP', Industry: 'Professional Services', AnnualRevenue: 28000000, Employees: 180, Website: 'legaleagle.law', Type: 'Customer', BillingCity: 'Miami', BillingState: 'FL', BillingCountry: 'USA', Rating: 'Cold', Description: 'Corporate law firm' },
];

const CONTACTS = [
    // Acme Technologies contacts
    { Id: 'con001', FirstName: 'Sarah', LastName: 'Chen', Email: 'sarah.chen@acme-tech.com', Phone: '+1-415-555-0101', Title: 'Chief Technology Officer', Department: 'Engineering', AccountId: 'acc001', MailingCity: 'San Francisco', LeadSource: 'Web', HasOptedOutOfEmail: false },
    { Id: 'con002', FirstName: 'Michael', LastName: 'Torres', Email: 'michael.torres@acme-tech.com', Phone: '+1-415-555-0102', Title: 'VP of Engineering', Department: 'Engineering', AccountId: 'acc001', MailingCity: 'San Francisco', LeadSource: 'Referral', HasOptedOutOfEmail: false },
    { Id: 'con003', FirstName: 'Jennifer', LastName: 'Walsh', Email: 'jennifer.walsh@acme-tech.com', Phone: '+1-415-555-0103', Title: 'Procurement Manager', Department: 'Operations', AccountId: 'acc001', MailingCity: 'San Francisco', LeadSource: 'Trade Show', HasOptedOutOfEmail: false },

    // NexGen AI Labs contacts
    { Id: 'con004', FirstName: 'Dr. Aisha', LastName: 'Patel', Email: 'aisha.patel@nexgen-ai.com', Phone: '+1-650-555-0201', Title: 'CEO & Founder', Department: 'Executive', AccountId: 'acc002', MailingCity: 'Palo Alto', LeadSource: 'Partner', HasOptedOutOfEmail: false },
    { Id: 'con005', FirstName: 'James', LastName: 'Liu', Email: 'james.liu@nexgen-ai.com', Phone: '+1-650-555-0202', Title: 'Head of AI Research', Department: 'R&D', AccountId: 'acc002', MailingCity: 'Palo Alto', LeadSource: 'Web', HasOptedOutOfEmail: false },

    // CloudFirst Solutions contacts
    { Id: 'con006', FirstName: 'Emily', LastName: 'Rodriguez', Email: 'emily.r@cloudfirst.io', Phone: '+1-206-555-0301', Title: 'Director of Partnerships', Department: 'Business Development', AccountId: 'acc003', MailingCity: 'Seattle', LeadSource: 'Partner', HasOptedOutOfEmail: false },
    { Id: 'con007', FirstName: 'David', LastName: 'Kim', Email: 'david.kim@cloudfirst.io', Phone: '+1-206-555-0302', Title: 'CTO', Department: 'Technology', AccountId: 'acc003', MailingCity: 'Seattle', LeadSource: 'Conference', HasOptedOutOfEmail: false },

    // MedTech Innovations contacts
    { Id: 'con008', FirstName: 'Dr. Robert', LastName: 'Anderson', Email: 'r.anderson@medtech-inn.com', Phone: '+1-617-555-0401', Title: 'Chief Medical Officer', Department: 'Medical Affairs', AccountId: 'acc005', MailingCity: 'Boston', LeadSource: 'Referral', HasOptedOutOfEmail: false },
    { Id: 'con009', FirstName: 'Lisa', LastName: 'Thompson', Email: 'lisa.t@medtech-inn.com', Phone: '+1-617-555-0402', Title: 'VP of Product', Department: 'Product', AccountId: 'acc005', MailingCity: 'Boston', LeadSource: 'Web', HasOptedOutOfEmail: false },
    { Id: 'con010', FirstName: 'Marcus', LastName: 'Johnson', Email: 'm.johnson@medtech-inn.com', Phone: '+1-617-555-0403', Title: 'IT Director', Department: 'IT', AccountId: 'acc005', MailingCity: 'Boston', LeadSource: 'Trade Show', HasOptedOutOfEmail: false },

    // HealthPlus Network contacts
    { Id: 'con011', FirstName: 'Dr. Amanda', LastName: 'White', Email: 'a.white@healthplus.org', Phone: '+1-312-555-0501', Title: 'Chief Operating Officer', Department: 'Operations', AccountId: 'acc006', MailingCity: 'Chicago', LeadSource: 'Conference', HasOptedOutOfEmail: false },
    { Id: 'con012', FirstName: 'Kevin', LastName: 'O\'Brien', Email: 'k.obrien@healthplus.org', Phone: '+1-312-555-0502', Title: 'CFO', Department: 'Finance', AccountId: 'acc006', MailingCity: 'Chicago', LeadSource: 'Referral', HasOptedOutOfEmail: true },

    // Pinnacle Investments contacts
    { Id: 'con013', FirstName: 'Victoria', LastName: 'Sterling', Email: 'v.sterling@pinnacle-inv.com', Phone: '+1-212-555-0601', Title: 'Managing Director', Department: 'Investments', AccountId: 'acc008', MailingCity: 'New York', LeadSource: 'Referral', HasOptedOutOfEmail: false },
    { Id: 'con014', FirstName: 'Alexander', LastName: 'Petrov', Email: 'a.petrov@pinnacle-inv.com', Phone: '+1-212-555-0602', Title: 'Chief Risk Officer', Department: 'Risk Management', AccountId: 'acc008', MailingCity: 'New York', LeadSource: 'Partner', HasOptedOutOfEmail: false },
    { Id: 'con015', FirstName: 'Rachel', LastName: 'Greene', Email: 'r.greene@pinnacle-inv.com', Phone: '+1-212-555-0603', Title: 'Head of Technology', Department: 'Technology', AccountId: 'acc008', MailingCity: 'New York', LeadSource: 'Conference', HasOptedOutOfEmail: false },

    // SecureBank Global contacts
    { Id: 'con016', FirstName: 'Thomas', LastName: 'Mitchell', Email: 't.mitchell@securebank.com', Phone: '+1-704-555-0701', Title: 'Chief Information Officer', Department: 'Technology', AccountId: 'acc009', MailingCity: 'Charlotte', LeadSource: 'Web', HasOptedOutOfEmail: false },
    { Id: 'con017', FirstName: 'Samantha', LastName: 'Brooks', Email: 's.brooks@securebank.com', Phone: '+1-704-555-0702', Title: 'Digital Transformation Lead', Department: 'Strategy', AccountId: 'acc009', MailingCity: 'Charlotte', LeadSource: 'Conference', HasOptedOutOfEmail: false },

    // ShopNow Retail contacts
    { Id: 'con018', FirstName: 'Carlos', LastName: 'Mendez', Email: 'c.mendez@shopnow.com', Phone: '+1-214-555-0801', Title: 'VP of E-commerce', Department: 'Digital', AccountId: 'acc011', MailingCity: 'Dallas', LeadSource: 'Web', HasOptedOutOfEmail: false },
    { Id: 'con019', FirstName: 'Ashley', LastName: 'Taylor', Email: 'a.taylor@shopnow.com', Phone: '+1-214-555-0802', Title: 'Supply Chain Director', Department: 'Operations', AccountId: 'acc011', MailingCity: 'Dallas', LeadSource: 'Trade Show', HasOptedOutOfEmail: false },

    // LuxeStyle Brands contacts
    { Id: 'con020', FirstName: 'Isabelle', LastName: 'Fontaine', Email: 'i.fontaine@luxestyle.com', Phone: '+1-310-555-0901', Title: 'Creative Director', Department: 'Design', AccountId: 'acc012', MailingCity: 'Los Angeles', LeadSource: 'Partner', HasOptedOutOfEmail: false },

    // GreenEnergy Systems contacts
    { Id: 'con021', FirstName: 'Nathan', LastName: 'Wright', Email: 'n.wright@greenenergy.com', Phone: '+1-303-555-1001', Title: 'Chief Sustainability Officer', Department: 'Sustainability', AccountId: 'acc014', MailingCity: 'Denver', LeadSource: 'Conference', HasOptedOutOfEmail: false },
    { Id: 'con022', FirstName: 'Megan', LastName: 'Foster', Email: 'm.foster@greenenergy.com', Phone: '+1-303-555-1002', Title: 'Engineering Manager', Department: 'Engineering', AccountId: 'acc014', MailingCity: 'Denver', LeadSource: 'Web', HasOptedOutOfEmail: false },

    // Additional contacts for variety
    { Id: 'con023', FirstName: 'Ryan', LastName: 'Cooper', Email: 'r.cooper@datastream.com', Phone: '+1-512-555-1101', Title: 'Sales Director', Department: 'Sales', AccountId: 'acc004', MailingCity: 'Austin', LeadSource: 'Referral', HasOptedOutOfEmail: false },
    { Id: 'con024', FirstName: 'Olivia', LastName: 'Martinez', Email: 'o.martinez@biogen-tx.com', Phone: '+1-858-555-1201', Title: 'VP of Clinical Affairs', Department: 'Clinical', AccountId: 'acc007', MailingCity: 'San Diego', LeadSource: 'Partner', HasOptedOutOfEmail: false },
    { Id: 'con025', FirstName: 'Daniel', LastName: 'Hughes', Email: 'd.hughes@insuresafe.com', Phone: '+1-860-555-1301', Title: 'Chief Actuary', Department: 'Actuarial', AccountId: 'acc010', MailingCity: 'Hartford', LeadSource: 'Web', HasOptedOutOfEmail: true },
];

const OPPORTUNITIES = [
    // Closed Won deals
    { Id: 'opp001', Name: 'Acme - Enterprise Platform License', Amount: 450000, Stage: 'Closed Won', CloseDate: '2025-12-15', Probability: 100, Type: 'New Business', AccountId: 'acc001', ContactId: 'con001', ForecastCategory: 'Closed', Description: '3-year enterprise license agreement' },
    { Id: 'opp002', Name: 'MedTech - Healthcare Analytics Suite', Amount: 280000, Stage: 'Closed Won', CloseDate: '2025-11-30', Probability: 100, Type: 'New Business', AccountId: 'acc005', ContactId: 'con009', ForecastCategory: 'Closed', Description: 'Annual analytics platform subscription' },
    { Id: 'opp003', Name: 'Pinnacle - Risk Management Module', Amount: 175000, Stage: 'Closed Won', CloseDate: '2025-10-20', Probability: 100, Type: 'Upsell', AccountId: 'acc008', ContactId: 'con015', ForecastCategory: 'Closed', Description: 'Additional risk analytics module' },

    // Negotiation stage
    { Id: 'opp004', Name: 'SecureBank - Digital Transformation', Amount: 850000, Stage: 'Negotiation', CloseDate: '2026-03-31', Probability: 75, Type: 'New Business', AccountId: 'acc009', ContactId: 'con016', ForecastCategory: 'Commit', Description: 'Multi-year digital banking platform' },
    { Id: 'opp005', Name: 'HealthPlus - Network Integration', Amount: 620000, Stage: 'Negotiation', CloseDate: '2026-02-28', Probability: 70, Type: 'New Business', AccountId: 'acc006', ContactId: 'con011', ForecastCategory: 'Commit', Description: 'Hospital network data integration' },
    { Id: 'opp006', Name: 'NexGen - AI Platform Expansion', Amount: 195000, Stage: 'Negotiation', CloseDate: '2026-02-15', Probability: 80, Type: 'Expansion', AccountId: 'acc002', ContactId: 'con004', ForecastCategory: 'Commit', Description: 'Additional AI compute capacity' },

    // Proposal stage
    { Id: 'opp007', Name: 'ShopNow - Omnichannel Commerce', Amount: 380000, Stage: 'Proposal', CloseDate: '2026-04-15', Probability: 50, Type: 'New Business', AccountId: 'acc011', ContactId: 'con018', ForecastCategory: 'Pipeline', Description: 'Unified commerce platform implementation' },
    { Id: 'opp008', Name: 'GreenEnergy - Sustainability Dashboard', Amount: 145000, Stage: 'Proposal', CloseDate: '2026-03-20', Probability: 55, Type: 'New Business', AccountId: 'acc014', ContactId: 'con021', ForecastCategory: 'Pipeline', Description: 'Environmental monitoring and reporting' },
    { Id: 'opp009', Name: 'CloudFirst - Partnership Platform', Amount: 520000, Stage: 'Proposal', CloseDate: '2026-05-01', Probability: 45, Type: 'New Business', AccountId: 'acc003', ContactId: 'con006', ForecastCategory: 'Pipeline', Description: 'Joint go-to-market platform' },

    // Discovery/Qualification stage
    { Id: 'opp010', Name: 'InsureSafe - Claims Automation', Amount: 290000, Stage: 'Discovery', CloseDate: '2026-06-30', Probability: 25, Type: 'New Business', AccountId: 'acc010', ContactId: 'con025', ForecastCategory: 'Pipeline', Description: 'AI-powered claims processing' },
    { Id: 'opp011', Name: 'LuxeStyle - Customer Analytics', Amount: 95000, Stage: 'Qualification', CloseDate: '2026-05-15', Probability: 30, Type: 'New Business', AccountId: 'acc012', ContactId: 'con020', ForecastCategory: 'Pipeline', Description: 'Luxury customer behavior analytics' },
    { Id: 'opp012', Name: 'DataStream - BI Expansion', Amount: 125000, Stage: 'Discovery', CloseDate: '2026-07-01', Probability: 20, Type: 'Expansion', AccountId: 'acc004', ContactId: 'con023', ForecastCategory: 'Pipeline', Description: 'Additional BI seats and modules' },

    // Closed Lost
    { Id: 'opp013', Name: 'PrecisionParts - ERP Integration', Amount: 220000, Stage: 'Closed Lost', CloseDate: '2025-09-30', Probability: 0, Type: 'New Business', AccountId: 'acc013', ContactId: null, ForecastCategory: 'Omitted', Description: 'Lost to competitor pricing' },

    // Large enterprise deals
    { Id: 'opp014', Name: 'BioGen - Research Platform', Amount: 750000, Stage: 'Proposal', CloseDate: '2026-04-30', Probability: 40, Type: 'New Business', AccountId: 'acc007', ContactId: 'con024', ForecastCategory: 'Pipeline', Description: 'Clinical research data platform' },
    { Id: 'opp015', Name: 'ConsultPro - Partner Portal', Amount: 185000, Stage: 'Negotiation', CloseDate: '2026-02-20', Probability: 65, Type: 'New Business', AccountId: 'acc015', ContactId: null, ForecastCategory: 'Best Case', Description: 'Consultant collaboration portal' },
];

const LEADS = [
    { Id: 'lead001', FirstName: 'Jessica', LastName: 'Adams', Email: 'j.adams@techstartup.io', Phone: '+1-415-555-2001', Company: 'TechStartup.io', Title: 'Founder', Status: 'New', LeadSource: 'Web', Industry: 'Technology', Rating: 'Hot', NumberOfEmployees: 15, AnnualRevenue: 500000, Description: 'Interested in growth tools' },
    { Id: 'lead002', FirstName: 'Brandon', LastName: 'Lee', Email: 'brandon@autoservices.com', Phone: '+1-323-555-2002', Company: 'Auto Services Plus', Title: 'General Manager', Status: 'Working', LeadSource: 'Trade Show', Industry: 'Automotive', Rating: 'Warm', NumberOfEmployees: 85, AnnualRevenue: 8000000, Description: 'Needs fleet management solution' },
    { Id: 'lead003', FirstName: 'Patricia', LastName: 'Collins', Email: 'p.collins@educorp.edu', Phone: '+1-617-555-2003', Company: 'EduCorp Learning', Title: 'Head of Technology', Status: 'Working', LeadSource: 'Referral', Industry: 'Education', Rating: 'Hot', NumberOfEmployees: 320, AnnualRevenue: 45000000, Description: 'Looking for LMS integration' },
    { Id: 'lead004', FirstName: 'Gregory', LastName: 'Price', Email: 'g.price@logisticsco.com', Phone: '+1-901-555-2004', Company: 'LogisticsCo Express', Title: 'VP Operations', Status: 'New', LeadSource: 'Web', Industry: 'Transportation', Rating: 'Warm', NumberOfEmployees: 450, AnnualRevenue: 62000000, Description: 'Supply chain optimization inquiry' },
    { Id: 'lead005', FirstName: 'Michelle', LastName: 'Reed', Email: 'm.reed@fitnessbrand.com', Phone: '+1-305-555-2005', Company: 'FitnessBrand Pro', Title: 'Marketing Director', Status: 'Nurturing', LeadSource: 'Social Media', Industry: 'Health & Wellness', Rating: 'Cold', NumberOfEmployees: 120, AnnualRevenue: 18000000, Description: 'Customer engagement platform interest' },
    { Id: 'lead006', FirstName: 'Steven', LastName: 'Baker', Email: 's.baker@realestatepro.com', Phone: '+1-480-555-2006', Company: 'RealEstate Professionals', Title: 'Broker', Status: 'New', LeadSource: 'Partner', Industry: 'Real Estate', Rating: 'Hot', NumberOfEmployees: 35, AnnualRevenue: 12000000, Description: 'CRM and listing management needs' },
    { Id: 'lead007', FirstName: 'Catherine', LastName: 'Scott', Email: 'c.scott@pharmaplus.com', Phone: '+1-215-555-2007', Company: 'PharmaPus Labs', Title: 'IT Manager', Status: 'Working', LeadSource: 'Conference', Industry: 'Pharmaceuticals', Rating: 'Warm', NumberOfEmployees: 580, AnnualRevenue: 95000000, Description: 'Compliance and reporting tools' },
    { Id: 'lead008', FirstName: 'Derek', LastName: 'Young', Email: 'd.young@constructionhq.com', Phone: '+1-702-555-2008', Company: 'ConstructionHQ', Title: 'Project Director', Status: 'Qualified', LeadSource: 'Trade Show', Industry: 'Construction', Rating: 'Hot', NumberOfEmployees: 280, AnnualRevenue: 75000000, Description: 'Project management solution' },
    { Id: 'lead009', FirstName: 'Angela', LastName: 'Turner', Email: 'a.turner@mediagroup.tv', Phone: '+1-310-555-2009', Company: 'Media Group Productions', Title: 'COO', Status: 'New', LeadSource: 'Web', Industry: 'Media & Entertainment', Rating: 'Warm', NumberOfEmployees: 95, AnnualRevenue: 22000000, Description: 'Content management system upgrade' },
    { Id: 'lead010', FirstName: 'Paul', LastName: 'Harris', Email: 'p.harris@fooddist.com', Phone: '+1-404-555-2010', Company: 'FoodDist National', Title: 'Supply Chain Manager', Status: 'Nurturing', LeadSource: 'Referral', Industry: 'Food & Beverage', Rating: 'Cold', NumberOfEmployees: 650, AnnualRevenue: 180000000, Description: 'Inventory management exploration' },
];

const CASES = [
    { Id: 'case001', CaseNumber: '00001234', Subject: 'API Rate Limiting Issue', Status: 'Open', Priority: 'High', Origin: 'Email', Type: 'Problem', AccountId: 'acc001', ContactId: 'con002', Description: 'Experiencing 429 errors during peak usage. Need rate limit increase.', CreatedDate: '2026-02-05T10:30:00Z' },
    { Id: 'case002', CaseNumber: '00001235', Subject: 'Dashboard Not Loading', Status: 'In Progress', Priority: 'Medium', Origin: 'Web', Type: 'Problem', AccountId: 'acc005', ContactId: 'con010', Description: 'Analytics dashboard times out after 30 seconds.', CreatedDate: '2026-02-04T14:15:00Z' },
    { Id: 'case003', CaseNumber: '00001236', Subject: 'Feature Request: Export to PDF', Status: 'New', Priority: 'Low', Origin: 'Phone', Type: 'Feature Request', AccountId: 'acc008', ContactId: 'con013', Description: 'Need ability to export reports to PDF format.', CreatedDate: '2026-02-06T09:00:00Z' },
    { Id: 'case004', CaseNumber: '00001237', Subject: 'SSO Integration Not Working', Status: 'Escalated', Priority: 'Critical', Origin: 'Email', Type: 'Problem', AccountId: 'acc009', ContactId: 'con016', Description: 'SAML SSO failing for all users since morning. Production impact.', CreatedDate: '2026-02-07T08:45:00Z' },
    { Id: 'case005', CaseNumber: '00001238', Subject: 'Training Request for New Users', Status: 'Closed', Priority: 'Low', Origin: 'Web', Type: 'Question', AccountId: 'acc011', ContactId: 'con018', Description: 'Request for onboarding training session for 15 new team members.', CreatedDate: '2026-01-28T11:00:00Z', ClosedDate: '2026-02-02T16:30:00Z' },
    { Id: 'case006', CaseNumber: '00001239', Subject: 'Data Sync Delayed', Status: 'In Progress', Priority: 'High', Origin: 'Phone', Type: 'Problem', AccountId: 'acc006', ContactId: 'con011', Description: 'Data synchronization running 4 hours behind schedule.', CreatedDate: '2026-02-06T16:20:00Z' },
    { Id: 'case007', CaseNumber: '00001240', Subject: 'Billing Discrepancy', Status: 'Open', Priority: 'Medium', Origin: 'Email', Type: 'Question', AccountId: 'acc002', ContactId: 'con004', Description: 'Invoice amount does not match contract terms.', CreatedDate: '2026-02-07T10:00:00Z' },
    { Id: 'case008', CaseNumber: '00001241', Subject: 'Mobile App Crashes on iOS 17', Status: 'New', Priority: 'High', Origin: 'Web', Type: 'Problem', AccountId: 'acc012', ContactId: 'con020', Description: 'App crashes immediately after launch on iOS 17.2.', CreatedDate: '2026-02-08T13:45:00Z' },
];

// All mock data in one object
const mockData: Record<string, any[]> = {
    Account: ACCOUNTS,
    Contact: CONTACTS,
    Opportunity: OPPORTUNITIES,
    Lead: LEADS,
    Case: CASES
};

// ============================================
// SOQL-LIKE QUERY PARSER
// ============================================

function parseSOQLFilter(query: string, records: any[]): any[] {
    if (!query || query.trim() === '') {
        return records;
    }

    const queryLower = query.toLowerCase().trim();

    // Handle SOQL-like WHERE clauses
    // e.g., "Industry = 'Technology'" or "Stage = 'Negotiation'"
    const whereMatch = queryLower.match(/where\s+(\w+)\s*=\s*['"]?([^'"]+)['"]?/i);
    if (whereMatch) {
        const [, field, value] = whereMatch;
        return records.filter(r => {
            const recordValue = r[field] || r[field.charAt(0).toUpperCase() + field.slice(1)];
            return recordValue?.toString().toLowerCase() === value.toLowerCase();
        });
    }

    // Handle LIKE clauses
    // e.g., "Name LIKE '%tech%'"
    const likeMatch = queryLower.match(/(\w+)\s+like\s+['"]?%?([^%'"]+)%?['"]?/i);
    if (likeMatch) {
        const [, field, value] = likeMatch;
        return records.filter(r => {
            const recordValue = r[field] || r[field.charAt(0).toUpperCase() + field.slice(1)];
            return recordValue?.toString().toLowerCase().includes(value.toLowerCase());
        });
    }

    // Handle simple field=value without WHERE
    const simpleMatch = queryLower.match(/^(\w+)\s*=\s*['"]?([^'"]+)['"]?$/i);
    if (simpleMatch) {
        const [, field, value] = simpleMatch;
        return records.filter(r => {
            const recordValue = r[field] || r[field.charAt(0).toUpperCase() + field.slice(1)];
            return recordValue?.toString().toLowerCase() === value.toLowerCase();
        });
    }

    // Fallback: simple text search across all fields
    return records.filter(r =>
        JSON.stringify(r).toLowerCase().includes(queryLower)
    );
}

// ============================================
// SALESFORCE TOOLS
// ============================================

export const salesforceTools = {
    /**
     * Fetch records from Salesforce
     * Supports Account, Contact, Opportunity, Lead, Case objects
     */
    salesforceFetch: async (params: {
        objectType: 'Account' | 'Contact' | 'Opportunity' | 'Lead' | 'Case';
        query?: string;
        limit?: number;
    }): Promise<MCPToolResult> => {
        const { objectType, query = '', limit = 50 } = params;

        const records = mockData[objectType] || [];
        const filtered = parseSOQLFilter(query, records);
        const limited = filtered.slice(0, limit);

        // Enrich with relationship data
        const enriched = limited.map(record => {
            const enrichedRecord = { ...record };

            // Add Account name for objects with AccountId
            if (record.AccountId) {
                const account = ACCOUNTS.find(a => a.Id === record.AccountId);
                if (account) {
                    enrichedRecord.AccountName = account.Name;
                    enrichedRecord.AccountIndustry = account.Industry;
                }
            }

            // Add Contact name for objects with ContactId
            if (record.ContactId) {
                const contact = CONTACTS.find(c => c.Id === record.ContactId);
                if (contact) {
                    enrichedRecord.ContactName = `${contact.FirstName} ${contact.LastName}`;
                    enrichedRecord.ContactEmail = contact.Email;
                }
            }

            return enrichedRecord;
        });

        return {
            success: true,
            data: {
                objectType,
                records: enriched,
                count: enriched.length,
                totalCount: filtered.length,
                query: query || null,
                timestamp: new Date().toISOString()
            }
        };
    },

    /**
     * Create a new record in Salesforce
     */
    salesforceCreate: async (params: {
        objectType: 'Account' | 'Contact' | 'Opportunity' | 'Lead' | 'Case';
        data: Record<string, any>;
    }): Promise<MCPToolResult> => {
        const { objectType, data } = params;

        const newRecord = {
            Id: `${objectType.toLowerCase().slice(0, 3)}_${Date.now()}`,
            ...data,
            CreatedDate: new Date().toISOString(),
            LastModifiedDate: new Date().toISOString()
        };

        // In a real implementation, this would persist to Salesforce
        // For mock, we just return the created record
        return {
            success: true,
            data: {
                id: newRecord.Id,
                objectType,
                created: true,
                record: newRecord
            }
        };
    },

    /**
     * Update an existing record in Salesforce
     */
    salesforceUpdate: async (params: {
        objectType: 'Account' | 'Contact' | 'Opportunity' | 'Lead' | 'Case';
        recordId: string;
        data: Record<string, any>;
    }): Promise<MCPToolResult> => {
        const { objectType, recordId, data } = params;

        const records = mockData[objectType] || [];
        const existingRecord = records.find(r => r.Id === recordId);

        if (!existingRecord) {
            return {
                success: false,
                error: `${objectType} with Id ${recordId} not found`
            };
        }

        const updatedRecord = {
            ...existingRecord,
            ...data,
            LastModifiedDate: new Date().toISOString()
        };

        return {
            success: true,
            data: {
                id: recordId,
                objectType,
                updated: true,
                record: updatedRecord
            }
        };
    },

    /**
     * Get aggregate statistics from Salesforce
     */
    salesforceStats: async (params: {
        objectType: 'Account' | 'Contact' | 'Opportunity' | 'Lead' | 'Case';
    }): Promise<MCPToolResult> => {
        const { objectType } = params;
        const records = mockData[objectType] || [];

        let stats: Record<string, any> = {
            totalCount: records.length
        };

        if (objectType === 'Account') {
            const byIndustry: Record<string, number> = {};
            let totalRevenue = 0;
            records.forEach((acc: any) => {
                byIndustry[acc.Industry] = (byIndustry[acc.Industry] || 0) + 1;
                totalRevenue += acc.AnnualRevenue || 0;
            });
            stats = { ...stats, byIndustry, totalRevenue };
        }

        if (objectType === 'Opportunity') {
            const byStage: Record<string, number> = {};
            let totalAmount = 0;
            let closedWonAmount = 0;
            records.forEach((opp: any) => {
                byStage[opp.Stage] = (byStage[opp.Stage] || 0) + 1;
                totalAmount += opp.Amount || 0;
                if (opp.Stage === 'Closed Won') closedWonAmount += opp.Amount || 0;
            });
            stats = { ...stats, byStage, totalPipelineValue: totalAmount, closedWonValue: closedWonAmount };
        }

        if (objectType === 'Lead') {
            const byStatus: Record<string, number> = {};
            records.forEach((lead: any) => {
                byStatus[lead.Status] = (byStatus[lead.Status] || 0) + 1;
            });
            stats = { ...stats, byStatus };
        }

        if (objectType === 'Case') {
            const byStatus: Record<string, number> = {};
            const byPriority: Record<string, number> = {};
            records.forEach((c: any) => {
                byStatus[c.Status] = (byStatus[c.Status] || 0) + 1;
                byPriority[c.Priority] = (byPriority[c.Priority] || 0) + 1;
            });
            stats = { ...stats, byStatus, byPriority };
        }

        return {
            success: true,
            data: {
                objectType,
                stats,
                timestamp: new Date().toISOString()
            }
        };
    }
};
