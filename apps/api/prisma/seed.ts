import { prisma } from '../src/services/db.service';

async function main() {
    console.log('🌱 Starting database seed...');

    // 1. Seed Demo User
    console.log('👤 Seeding Demo User...');
    const demoUserId = 'user_demo';

    await prisma.user.upsert({
        where: { id: demoUserId },
        update: {},
        create: {
            id: demoUserId,
            email: 'demo@hushh.ai',
            name: 'Demo User',
        },
    });

    // 2. Seed Consents
    console.log('✅ Seeding Consents...');
    const defaultConsents = [
        { category: 'financial', state: 'revoked' },
        { category: 'identity', state: 'revoked' },
        { category: 'location', state: 'revoked' },
        { category: 'social', state: 'revoked' },
        { category: 'health', state: 'revoked' },
        { category: 'browsing', state: 'revoked' },
        { category: 'purchase', state: 'revoked' },
    ];

    for (const c of defaultConsents) {
        await prisma.consentRecord.upsert({
            where: {
                userId_category: {
                    userId: demoUserId,
                    category: c.category as any,
                },
            },
            update: {},
            create: {
                userId: demoUserId,
                category: c.category as any,
                state: c.state as any,
            },
        });
    }

    // 3. Seed Financial Context (Kai's Brain)
    console.log('💰 Seeding Financial Context...');
    // Data from previously hardcoded DEMO_PORTFOLIO in cfo.route.ts
    const financeContext = {
        netWorth: 142500,
        cash: 15000,
        investments: 95000,
        crypto: 12500,
        realEstate: 20000,
        debt: 0,
        monthlyIncome: 8500,
        monthlyExpenses: 5200,
        savingsRate: 38.8,
        assets: [
            { name: 'Savings Account', value: 15000, type: 'cash' },
            { name: 'Stock Portfolio (S&P 500)', value: 55000, type: 'investment' },
            { name: '401(k)', value: 40000, type: 'retirement' },
            { name: 'Bitcoin', value: 10000, type: 'crypto' },
            { name: 'Ethereum', value: 2500, type: 'crypto' },
            { name: 'REIT Fund', value: 20000, type: 'real_estate' },
        ],
        goals: [
            { name: 'Emergency Fund', target: 15600, current: 15000, deadline: '2026-06' },
            { name: 'House Down Payment', target: 100000, current: 25000, deadline: '2027-12' },
            { name: 'Retirement', target: 2000000, current: 105000 },
        ],
        recentTransactions: [
            { id: 1, date: '2026-01-22', description: 'Salary Deposit', amount: 8500, type: 'income', category: 'Salary' },
            { id: 2, date: '2026-01-20', description: 'Rent Payment', amount: -2200, type: 'expense', category: 'Housing' },
            { id: 3, date: '2026-01-19', description: 'Stock Purchase - AAPL', amount: -1500, type: 'investment', category: 'Investment' },
            { id: 4, date: '2026-01-18', description: 'Grocery Store', amount: -187, type: 'expense', category: 'Food' },
            { id: 5, date: '2026-01-17', description: 'Netflix Subscription', amount: -15.99, type: 'expense', category: 'Entertainment' },
            { id: 6, date: '2026-01-15', description: 'Dividend - VTI', amount: 42.50, type: 'income', category: 'Investment' },
            { id: 7, date: '2026-01-14', description: 'Gas Station', amount: -65, type: 'expense', category: 'Transportation' },
            { id: 8, date: '2026-01-12', description: 'Restaurant', amount: -89, type: 'expense', category: 'Food' },
        ]
    };

    // We need a thread to attach this context to. Let's create a 'General Finance' thread.
    const financeThread = await prisma.thread.create({
        data: {
            userId: demoUserId,
            section: 'finance',
            ownerAgent: 'Kai',
            title: 'Financial Overview',
        },
    });

    await prisma.financeVerifiedContext.create({
        data: {
            threadId: financeThread.id,
            version: 1,
            currency: 'USD',
            inputs: JSON.stringify(financeContext), // Storing the whole blob for now
            assumptions: '{}',
            stalenessRules: '{}',
        }
    });


    // 4. Seed Creator Dashboard Data (Nav's Brain)
    console.log('🎨 Seeding Creator Dashboard Data...');

    // Data Sources
    const dataSources = [
        { key: 'instagram', name: 'Instagram', category: 'social', enabled: true, monthlyValue: 3500, usagePercent: 85, accessingBrands: ['Nike', 'Zara', 'H&M'], description: 'Followers, engagement, content preferences' },
        { key: 'twitter', name: 'Twitter / X', category: 'social', enabled: true, monthlyValue: 1200, usagePercent: 60, accessingBrands: ['Tesla', 'OpenAI'], description: 'Tweets, interests, network graph' },
        { key: 'spotify', name: 'Spotify', category: 'preferences', enabled: true, monthlyValue: 800, usagePercent: 45, accessingBrands: ['Sony Music'], description: 'Music taste, listening habits, playlists' },
        { key: 'amazon', name: 'Amazon Purchase History', category: 'purchase', enabled: true, monthlyValue: 2500, usagePercent: 70, accessingBrands: ['Samsung', 'Flipkart'], description: 'Orders, wishlists, browsing history' },
        { key: 'location', name: 'Location Data', category: 'location', enabled: false, monthlyValue: 0, usagePercent: 0, accessingBrands: [], description: 'Places visited, travel patterns' },
        { key: 'netflix', name: 'Netflix', category: 'preferences', enabled: true, monthlyValue: 600, usagePercent: 55, accessingBrands: ['Disney+'], description: 'Watch history, genre preferences' },
        { key: 'bank', name: 'Bank Transactions', category: 'financial', enabled: false, monthlyValue: 0, usagePercent: 0, accessingBrands: [], description: 'Spending patterns, income, investments' },
        { key: 'linkedin', name: 'LinkedIn', category: 'social', enabled: true, monthlyValue: 1800, usagePercent: 40, accessingBrands: ['Microsoft', 'Google'], description: 'Career history, skills, network' }
    ];

    for (const ds of dataSources) {
        await prisma.creatorDataSource.upsert({
            where: { userId_key: { userId: demoUserId, key: ds.key } },
            update: {},
            create: {
                userId: demoUserId,
                key: ds.key,
                name: ds.name,
                category: ds.category,
                enabled: ds.enabled,
                monthlyValue: ds.monthlyValue,
                usagePercent: ds.usagePercent,
                accessingBrands: JSON.stringify(ds.accessingBrands),
                description: ds.description
            }
        });
    }

    // Brand Requests
    const brandRequests = [
        { brandName: 'Nike', dataRequested: ['instagram', 'amazon'], offerAmount: 800, status: 'pending', expiresInDays: 3, message: 'We want to personalize ads based on your fitness interests and purchase history.' },
        { brandName: 'Spotify', dataRequested: ['spotify'], offerAmount: 400, status: 'pending', expiresInDays: 7, message: 'Help us improve music recommendations for users like you.' },
        { brandName: 'Zomato', dataRequested: ['location', 'amazon'], offerAmount: 600, status: 'pending', expiresInDays: 5, message: 'Personalize restaurant recommendations in your area.' },
        { brandName: 'Amazon', dataRequested: ['amazon', 'netflix'], offerAmount: 1200, status: 'pending', expiresInDays: 10, message: 'Improve product recommendations across entertainment and shopping.' }
    ];

    // Clear existing requests for demo user to avoid duplicates if re-seeding
    await prisma.brandRequest.deleteMany({ where: { userId: demoUserId } });

    for (const br of brandRequests) {
        await prisma.brandRequest.create({
            data: {
                userId: demoUserId,
                brandName: br.brandName,
                dataRequested: JSON.stringify(br.dataRequested),
                offerAmount: br.offerAmount,
                status: br.status,
                expiresInDays: br.expiresInDays,
                message: br.message
            }
        });
    }

    // Earnings History
    const earningsHistory = [
        { month: '2025-08-01', amount: 8200, breakdown: [{ source: 'Instagram', amount: 3200 }, { source: 'Amazon', amount: 2400 }, { source: 'LinkedIn', amount: 1600 }, { source: 'Spotify', amount: 600 }, { source: 'Netflix', amount: 400 }] },
        { month: '2025-09-01', amount: 9100, breakdown: [{ source: 'Instagram', amount: 3400 }, { source: 'Amazon', amount: 2500 }, { source: 'LinkedIn', amount: 1800 }, { source: 'Twitter', amount: 800 }, { source: 'Spotify', amount: 600 }] },
        { month: '2025-10-01', amount: 9800, breakdown: [{ source: 'Instagram', amount: 3500 }, { source: 'Amazon', amount: 2600 }, { source: 'LinkedIn', amount: 1900 }, { source: 'Twitter', amount: 1000 }, { source: 'Spotify', amount: 800 }] },
        { month: '2025-11-01', amount: 10200, breakdown: [{ source: 'Instagram', amount: 3600 }, { source: 'Amazon', amount: 2700 }, { source: 'LinkedIn', amount: 2000 }, { source: 'Twitter', amount: 1100 }, { source: 'Spotify', amount: 800 }] },
        { month: '2025-12-01', amount: 10450, breakdown: [{ source: 'Instagram', amount: 3500 }, { source: 'Amazon', amount: 2500 }, { source: 'LinkedIn', amount: 1800 }, { source: 'Twitter', amount: 1200 }, { source: 'Netflix', amount: 650 }, { source: 'Spotify', amount: 800 }] },
        { month: '2026-01-01', amount: 10400, breakdown: [{ source: 'Instagram', amount: 3500 }, { source: 'Amazon', amount: 2500 }, { source: 'LinkedIn', amount: 1800 }, { source: 'Twitter', amount: 1200 }, { source: 'Netflix', amount: 600 }, { source: 'Spotify', amount: 800 }] }
    ];

    await prisma.earningsRecord.deleteMany({ where: { userId: demoUserId } });

    for (const e of earningsHistory) {
        await prisma.earningsRecord.create({
            data: {
                userId: demoUserId,
                date: new Date(e.month),
                amount: e.amount,
                breakdown: JSON.stringify(e.breakdown)
            }
        });
    }

    console.log('🌱 Seed completed successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
