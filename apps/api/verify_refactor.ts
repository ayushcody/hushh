
// Set dummy key to prevent immediate crash on import if missing
process.env.GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || "dummy-key-for-verification";

async function verify() {
    console.log('🔍 Verifying Refactored Services...');

    // Dynamic imports to ensure env var is set before loading modules
    const { getFinancePortfolio } = await import('./src/services/financeContext.service');
    const { getDataSources } = await import('./src/services/creatorContext.service');
    const { analyzePortfolio } = await import('./src/agent/cfo.agent.mcp');
    const { prisma } = await import('./src/services/db.service');

    const userId = 'user_demo';

    console.log('\n--- 1. Creator Context Service ---');
    try {
        const sources = await getDataSources(userId);
        console.log(`✅ getDataSources returned ${sources.length} sources.`);
        if (sources.length > 0) {
            console.log('   Sample:', sources[0].name, 'Enabled:', sources[0].enabled);
        } else {
            console.error('❌ No data sources found! Seed might have failed or query is wrong.');
        }
    } catch (e) {
        console.error('❌ CreatorService Error:', e);
    }

    console.log('\n--- 2. Finance Context Service ---');
    try {
        const portfolio = await getFinancePortfolio(userId);
        if (portfolio) {
            console.log('✅ getFinancePortfolio returned data.');
            console.log('   Net Worth:', portfolio.netWorth);
            console.log('   Recent Transactions:', portfolio.recentTransactions?.length);
        } else {
            console.error('❌ No finance portfolio found! (Is seed.ts run?)');
        }
    } catch (e) {
        console.error('❌ FinanceService Error:', e);
    }

    console.log('\n--- 3. CFO Agent MCP ---');
    try {
        const analysis = await analyzePortfolio(userId);
        console.log('✅ analyzePortfolio returned analysis.');
        console.log('   Summary:', analysis.summary);
    } catch (e: any) {
        if (e.message?.includes('API key') || e.message?.includes('403') || e.message?.includes('dummy')) {
            console.log('⚠️ CFO Agent hit LLM/MCP error as expected (dummy key), but DB path likely working if step 2 passed.');
        } else {
            console.error('❌ CFO Agent Error:', e);
        }
    }

    await prisma.$disconnect();
}

verify().catch(console.error);
