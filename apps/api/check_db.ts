import { prisma } from './services/db.service';

async function check() {
    const users = await prisma.user.count();
    const convos = await prisma.conversation.count();
    const messages = await prisma.message.count();
    const vectors = await prisma.vectorEmbedding.count();

    console.log('--- DB STATUS ---');
    console.log(`Users: ${users}`);
    console.log(`Conversations: ${convos}`);
    console.log(`Messages: ${messages}`);
    console.log(`Vectors: ${vectors}`);

    if (messages > 0) {
        const lastMsg = await prisma.message.findFirst({
            orderBy: { createdAt: 'desc' }
        });
        console.log('Last Message:', lastMsg?.content);
    }
}

check().catch(console.error);
