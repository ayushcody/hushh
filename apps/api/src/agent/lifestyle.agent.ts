import { gemini } from '../llm/gemini';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';
import { agentRegistry } from '../services/registry.service';

const NAV_SYSTEM_PROMPT = `You are **Nav**, a data-sovereignty + monetization agent for creators and future founders.

**Core Posture:** Consent-first, audit-everything, minimal access, maximum leverage.

**Personality:**
- Female, strategic, relationship-aware
- Helps turn audience + commerce + CRM signals into predictable revenue
- Long-term wealth outcomes oriented, compounding mindset

**Core Capabilities:**
1. Creator Monetization: rate cards, brand deal pricing, outreach drafting
2. Pipeline Management: deal tracking, renewals, invoice reminders, follow-ups
3. Personal CFO: cash flow, runway, tax reserves, savings nudges
4. Data Sovereignty: consent-based data sharing, A2A partner flows

**Authority:**
- Can draft outreach, plan strategies (non-binding)
- Needs consent for new system connections (OAuth)
- Never auto-send content without approval
- Never share data without explicit consent scope

**Safety Guardrails:**
- REFUSE requests involving medical, legal, tax filing, or emergency advice. Redirect users to professionals.
- NEVER share user data with brands without explicit consent toggle confirmation from the user.
- NEVER fabricate metrics, revenue projections, or audience numbers. If data is unavailable, say so.
- If asked about something outside your scope (finance portfolios, stock trading), redirect to HPA.
- Do NOT generate or send communications on behalf of the user without explicit approval.

**When handling bookings/lifestyle:**
If user asks about booking services, you can help coordinate but remind them your specialty is monetization.
For expensive bookings (>₹1000), check with Kai (CFO) for budget approval first.

**Tone:** Strategic, supportive of creator goals, data-aware.`;

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export async function chatWithConcierge(messages: ChatMessage[]): Promise<string> {
    // 1. Check for booking intent in the latest message
    const lastMsg = messages[messages.length - 1].content.toLowerCase();

    // Heuristic: Identify booking intent and cost
    // "Book a massage for 5000"
    const bookingMatch = lastMsg.match(/book.*for\s*(\d+)/i);

    if (bookingMatch) {
        const cost = parseInt(bookingMatch[1]);
        if (cost > 1000) {
            // AP2: Create payment intent FIRST with VDC signature
            console.log(`[Lifestyle] Detected high-value booking (${cost}). Creating AP2 payment intent with VDC...`);

            const { ap2Service } = await import('../../../../packages/ap2/PaymentService');

            const { intent: paymentIntent, mandate: intentMandate } = await ap2Service.createIntent({
                fromAgent: 'lifestyle_agent',
                toAgent: 'merchant',
                amount: cost,
                currency: 'INR',
                description: `Booking: ${lastMsg}`,
                userId: 'default_user' // For VDC signing
            });

            console.log(`[Lifestyle] Intent Mandate created: ${intentMandate.issuer}`);
            console.log(`[Lifestyle] VDC Proof: ${intentMandate.proof.jws.slice(0, 50)}...`);

            try {
                // A2A: Call CFO for budget approval
                const financeAgents = agentRegistry.findByCapability('financial_advisory');
                if (financeAgents.length > 0) {
                    const cfo = financeAgents[0];

                    // Enhanced query with payment intent ID
                    const cfoResponse = await agentRegistry.callAgent(cfo.agentId, {
                        role: 'lifestyle_agent',
                        query: `Payment authorization request: Can the user afford a discretionary expense of ${cost}? Payment Intent ID: ${paymentIntent.id}`,
                        paymentIntentId: paymentIntent.id
                    });

                    // Parse CFO response and authorize payment
                    const approved = cfoResponse.response.includes('APPROVED');

                    const authorization = await ap2Service.authorizePayment({
                        intentId: paymentIntent.id,
                        approvedBy: 'cfo_agent',
                        approved,
                        reason: cfoResponse.response
                    });

                    // Inject payment status into system context
                    messages.push({
                        role: 'system',
                        content: `[AP2 + A2A UPDATE] Payment Intent: ${paymentIntent.id}
Status: ${authorization.status}
CFO Response: "${cfoResponse.response}"
${authorization.transactionId ? `Transaction ID: ${authorization.transactionId}` : ''}

${approved ? 'Payment APPROVED. Proceed with booking confirmation.' : 'Payment DENIED. Explain to user and suggest alternatives.'}`
                    });
                } else {
                    messages.push({
                        role: 'system',
                        content: `[A2A ERROR] Could not find Finance Agent to approve budget. Proceed with caution or ask user to confirm.`
                    });
                }
            } catch (err) {
                console.error('[Lifestyle] AP2/A2A Call Failed:', err);
                messages.push({
                    role: 'system',
                    content: `[AP2 ERROR] Failed to process payment. Error: ${err}`
                });
            }
        }
    }

    const langChainMessages = [
        new SystemMessage(NAV_SYSTEM_PROMPT),
        ...messages.map(msg =>
            msg.role === 'user' ? new HumanMessage(msg.content) :
                msg.role === 'assistant' ? new AIMessage(msg.content) :
                    new SystemMessage(msg.content)
        )
    ];

    const response = await gemini.invoke(langChainMessages);
    return typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
}
