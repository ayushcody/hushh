/**
 * Lifestyle Agent with Complete Payment Execution
 * Demonstrates full AP2 workflow: Intent → Cart → Payment
 */

import { agentRegistry } from '../services/registry.service';

export async function chatWithLifestyle(
    messages: Array<{ role: string; content: string }>,
    userId: string = 'default_user'
): Promise<string> {
    const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || '';

    try {
        // Detect booking intent with price
        const bookingMatch = lastMsg.match(/book.*?(\d+)/);

        if (bookingMatch) {
            const cost = parseInt(bookingMatch[1]);

            if (cost > 1000) {
                console.log(`[Lifestyle] High-value booking detected (₹${cost})`);

                // Import AP2 service
                const { ap2Service } = await import('../../../../packages/ap2/PaymentService');

                // STEP 1: Create Intent Mandate (VDC-signed)
                console.log('[Lifestyle] Step 1/4: Creating Intent Mandate...');
                const { intent: paymentIntent, mandate: intentMandate } = await ap2Service.createIntent({
                    fromAgent: 'lifestyle_agent',
                    toAgent: 'merchant',
                    amount: cost,
                    currency: 'INR',
                    description: `Booking: ${lastMsg}`,
                    userId
                });

                console.log(`[Lifestyle] ✓ Intent Mandate created: ${intentMandate.issuer}`);

                // STEP 2: Get CFO approval via A2A
                console.log('[Lifestyle] Step 2/4: Requesting CFO budget approval...');
                const financeAgents = agentRegistry.findByCapability('budget_approval');

                if (financeAgents.length > 0) {
                    const cfoResponse = await agentRegistry.callAgent(financeAgents[0].agentId, {
                        role: 'lifestyle_agent',
                        query: `Can user afford ₹${cost}?`,
                        paymentIntentId: paymentIntent.id
                    });

                    const approved = cfoResponse.approved || cfoResponse.response?.includes('APPROVED');

                    if (approved) {
                        console.log('[Lifestyle] ✓ CFO approved budget');

                        // STEP 3: Create Cart Mandate (user confirmation)
                        console.log('[Lifestyle] Step 3/4: Creating Cart Mandate...');
                        const { cartMandate } = await ap2Service.createCartMandate({
                            intentId: paymentIntent.id,
                            userId,
                            cartId: `cart_${Date.now()}`,
                            items: [
                                {
                                    itemId: 'booking_001',
                                    name: lastMsg.slice(0, 50),
                                    price: cost,
                                    quantity: 1
                                }
                            ],
                            totalAmount: cost,
                            currency: 'INR',
                            merchantId: 'merchant_demo'
                        });

                        console.log(`[Lifestyle] ✓ Cart Mandate signed: ${cartMandate.issuer}`);

                        // STEP 4: Execute Payment with Payment Mandate
                        console.log('[Lifestyle] Step 4/4: Executing payment...');
                        const { transaction, paymentMandate } = await ap2Service.executePayment({
                            intentId: paymentIntent.id,
                            cartId: cartMandate.credentialSubject.cartId,
                            userId,
                            paymentMethod: 'upi', // or 'stripe', 'razorpay'
                            agentId: 'lifestyle_agent'
                        });

                        console.log(`[Lifestyle] ✓ Payment executed: ${transaction.id}`);
                        console.log(`[Lifestyle] ✓ Payment Mandate: ${paymentMandate.issuer}`);

                        // Success response
                        return `✅ **Booking Confirmed!**

**Transaction Details:**
- Transaction ID: ${transaction.id}
- Amount: ₹${transaction.amount} ${transaction.currency}
- Status: ${transaction.status.toUpperCase()}
- Payment Method: ${transaction.metadata?.paymentMethod}

**AP2 Verifiable Credentials:**
1. Intent Mandate: ${intentMandate.issuer}
2. Cart Mandate: ${cartMandate.issuer}
3. Payment Mandate: ${paymentMandate.issuer}

All mandates are cryptographically signed with W3C Verifiable Credentials!

Your booking for "${lastMsg}" has been processed successfully. 🎉`;

                    } else {
                        // CFO denied
                        console.log('[Lifestyle] ✗ CFO denied budget');
                        return `❌ **Budget Check Failed**

${cfoResponse.response}

Unable to process booking at this time. Please reduce the amount or check your budget.`;
                    }
                } else {
                    return `⚠️ **No Finance Agent Available**

Cannot verify budget without CFO agent. Please try again later.`;
                }
            } else {
                // Low-value booking (auto-approved)
                return `✅ **Booking Confirmed!**

Your booking for "${lastMsg}" (₹${cost}) has been confirmed.

(Small transactions under ₹1000 are auto-approved)`;
            }
        }

        // Default response
        return `I'm Nav, your lifestyle agent! 

I can help you book:
🏨 Hotels - "book hotel for ₹5000"
✈️ Flights - "book flight for ₹15000"
🍽️ Restaurants - "book dinner for ₹3000"

For amounts over ₹1000, I'll get CFO approval and execute payments with full AP2 protocol (Intent → Cart → Payment mandates)!

Try: "book hotel for ₹5000"`;

    } catch (error: any) {
        console.error('[Lifestyle] Payment error:', error);
        return `❌ **Error Processing Payment**

${error.message}

Please try again or contact support.`;
    }
}
