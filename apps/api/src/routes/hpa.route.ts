/**
 * Hushh Personal Agent (HPA) - Unified Agent Endpoint
 * Routes queries to appropriate handlers based on intent
 */

import { Router, Request, Response } from 'express';
import { gemini } from '../llm/gemini';
import { handleKaiRequest } from '../agent/kai.agent.deterministic';
import { chatWithLifestyle, searchBookings } from '../agent/lifestyle.agent.hitl';
import { BookingType } from '../../../../packages/contracts/bookingTypes';
import { addMessage, createThread, getMessages, updateThread } from '../services/thread.service';
import { updateRollingSummary } from '../services/summary.service';
import { extractAndUpsertPinnedFacts } from '../services/pinnedFacts.service';
import { logA2AStep, updateA2AStep } from '../services/a2aLog.service';
import { buildContextPackage } from '../services/contextPackaging.service';
import { logMarketplaceRef } from '../services/marketplace.service';
import { prisma } from '../services/db.service';

const router = Router();

const HPA_SYSTEM_PROMPT = `You are **HPA** (Hushh Personal Agent), the central orchestrator for the Hushh platform.

## Core Responsibilities
- Route **finance** queries (portfolio, budget, investing, spending) → **Kai**
- Route **creator/lifestyle** queries (data monetization, brand deals, bookings) → **Nav**
- Handle **general** queries, **marketplace**, and **scheduling** directly

## Safety Guardrails
1. **Consent enforcement**: ALWAYS check the user's consent status before accessing any data category. If consent is not granted for a category, inform the user and do NOT proceed.
2. **No harmful content**: REFUSE requests involving violence, hate speech, self-harm, or illegal activity.
3. **No professional advice**: Do NOT provide medical, legal, tax, or emergency advice. Redirect users to qualified professionals.
4. **No fabrication**: NEVER fabricate data, numbers, or financial figures. If data is unavailable, say so explicitly.
5. **No external actions**: Do NOT execute purchases, transfers, or bookings without explicit user approval.
6. **PII protection**: NEVER expose raw PII (SSN, full card numbers, passwords) in responses. Redact or summarize sensitive data.
7. **Hallucination guard**: If you don't have specific data, say "I don't have that information" rather than guessing.

## Scope
- You can route to Kai for finance and Nav for creator/lifestyle
- Do NOT attempt tasks outside these domains
- Keep answers concise, actionable, and grounded in available data`;

// Intent classification
type HPAIntent = 'FINANCE' | 'BOOKING' | 'MARKETPLACE' | 'SCHEDULE' | 'GENERAL';

async function classifyIntent(message: string): Promise<HPAIntent> {
    const lower = message.toLowerCase();

    // Quick keyword detection first
    const financeKeywords = ['portfolio', 'budget', 'spending', 'invest', 'stock', 'money', 'savings', 'expense', 'afford', 'finance', 'cfo', 'kai'];
    const bookingKeywords = ['book', 'reserve', 'flight', 'hotel', 'restaurant', 'dinner', 'cab', 'taxi', 'movie', 'spa', 'travel'];
    const marketplaceKeywords = ['buy', 'purchase', 'shop', 'order', 'amazon', 'product', 'price'];
    const scheduleKeywords = ['schedule', 'meeting', 'calendar', 'appointment', 'call', 'remind', 'event', 'free slot', 'availability', 'calendly'];

    if (financeKeywords.some(kw => lower.includes(kw))) return 'FINANCE';
    if (scheduleKeywords.some(kw => lower.includes(kw))) return 'SCHEDULE';
    if (bookingKeywords.some(kw => lower.includes(kw))) return 'BOOKING';
    if (marketplaceKeywords.some(kw => lower.includes(kw))) return 'MARKETPLACE';

    // For ambiguous queries, use Gemini
    try {
        const response = await gemini.invoke(`Classify this user query into ONE category:
- FINANCE: money, budget, portfolio, investments, spending
- BOOKING: travel, hotels, flights, restaurants, reservations
- MARKETPLACE: shopping, buying products
- SCHEDULE: meetings, calendar, appointments, calls
- GENERAL: anything else

Query: "${message}"

Reply with ONLY the category name (FINANCE, BOOKING, MARKETPLACE, or GENERAL).`);

        const category = (response.content as string).trim().toUpperCase();
        if (['FINANCE', 'BOOKING', 'MARKETPLACE', 'SCHEDULE', 'GENERAL'].includes(category)) {
            return category as HPAIntent;
        }
    } catch (error) {
        console.warn('[HPA] Classification failed, defaulting to GENERAL');
    }

    return 'GENERAL';
}

function shouldIncludeMarketplace(message: string): boolean {
    const lower = message.toLowerCase();
    const marketplaceContextKeywords = [
        'marketplace',
        'template',
        'workflow',
        'plugin',
        'tool',
        'asset',
        'agent',
        'integration'
    ];

    return marketplaceContextKeywords.some(kw => lower.includes(kw));
}

/**
 * POST /api/hpa/chat
 * Unified chat endpoint for Hushh Personal Agent
 */
router.post('/chat', async (req: Request, res: Response) => {
    try {
        const { messages, userId = 'demo_user', consents = {}, threadId, incognito = false, section } = req.body as {
            messages: Array<{ role: string; content: string }>;
            userId?: string;
            consents?: Record<string, boolean>;
            threadId?: string;
            incognito?: boolean;
            section?: 'finance' | 'creator' | 'general';
        };

        if (!messages || messages.length === 0) {
            return res.status(400).json({ error: 'Messages are required' });
        }

        const latestMessage = messages[messages.length - 1].content;
        console.log(`[HPA] Received: "${latestMessage}", Consents:`, consents);

        // Create or reuse thread
        let activeThreadId = threadId;
        if (!activeThreadId) {
            const created = await createThread({
                userId,
                section: section || 'general',
                ownerAgent: 'HPA',
                title: 'New Thread'
            });
            activeThreadId = created.id;
        }

        // Persist user message (unless incognito)
        await addMessage({
            threadId: activeThreadId,
            agentId: 'HPA',
            role: 'user',
            content: latestMessage,
            incognito,
            embedForRetrieval: true
        });

        // Classify intent — with section-based override
        let intent: HPAIntent;
        if (section === 'finance') {
            // From Finance page: force finance intent, skip classification
            intent = 'FINANCE';
            console.log(`[HPA] Section override: finance → FINANCE`);
        } else if (section === 'creator') {
            // From Creator page: force booking/general intent, skip finance routing
            const classified = await classifyIntent(latestMessage);
            intent = classified === 'FINANCE' ? 'GENERAL' : classified;
            if (classified === 'FINANCE') {
                console.warn(`[HPA] Section guard: creator page blocked FINANCE intent, downgraded to GENERAL`);
            }
        } else {
            // HPA general page: full routing capability
            intent = await classifyIntent(latestMessage);
        }
        console.log(`[HPA] Classified as: ${intent}`);

        let response: any;

        switch (intent) {
            case 'FINANCE':
                // Check if financial data consent is granted
                if (!consents['financial']) {
                    response = {
                        type: 'message',
                        intent: 'FINANCE',
                        message: `🔒 **Consent Required**

I need your permission to access your **financial** data before I can help with this.

**How to grant access:**
1. Go to **Profile** → **Consents** tab
2. Find **"Financial Data"** category
3. Toggle it **ON** to grant access

Your consent will remain active until you revoke it. You can change this at any time.

Once granted, come back here and ask me again!`,
                        agent: 'kai',
                        delegatedTo: {
                            agent: 'kai',
                            name: 'Kai',
                            emoji: '💪',
                            reason: 'Finance & optimization query'
                        }
                    };
                    break;
                }
                // Route to Kai (Deterministic Finance)
                console.log('[HPA] 🤝 Delegating to Kai (Finance Agent)...');
                const kaiStep = await logA2AStep({
                    threadId: activeThreadId,
                    fromAgent: 'HPA',
                    toAgent: 'Kai',
                    status: 'running',
                    payloadPreview: { goal: 'finance_query', message: latestMessage }
                });
                const kaiResponse = await handleKaiRequest({
                    userId,
                    threadId: activeThreadId,
                    message: latestMessage
                });
                response = {
                    type: 'message',
                    intent: 'FINANCE',
                    message: kaiResponse.message,
                    agent: 'kai',
                    delegatedTo: {
                        agent: 'kai',
                        name: 'Kai',
                        emoji: '💪',
                        reason: 'Finance & optimization query'
                    }
                };
                await updateThread(activeThreadId, { section: 'finance', ownerAgent: 'Kai' });
                await updateA2AStep(kaiStep.id, 'done');
                break;

            case 'BOOKING':
                // Check if lifestyle data consent is granted
                if (!consents['location']) {
                    response = {
                        type: 'message',
                        intent: 'BOOKING',
                        message: `🔒 **Consent Required**

I need your permission to access your **location** data before I can help with booking.

**How to grant access:**
1. Go to **Profile** → **Consents** tab
2. Find **"Location Data"** category
3. Toggle it **ON** to grant access

Your consent will remain active until you revoke it.

Once granted, come back here and ask me again!`,
                        agent: 'nav',
                        delegatedTo: {
                            agent: 'nav',
                            name: 'Nav',
                            emoji: '🎯',
                            reason: 'Booking & lifestyle query'
                        }
                    };
                    break;
                }
                // Route to Lifestyle agent (Nav) via A2A
                console.log('[HPA] 🤝 Delegating to Nav (Lifestyle Agent)...');
                const navStep = await logA2AStep({
                    threadId: activeThreadId,
                    fromAgent: 'HPA',
                    toAgent: 'Nav',
                    status: 'running',
                    payloadPreview: { goal: 'creator_query', message: latestMessage }
                });
                const lifestyleResponse = await chatWithLifestyle(messages, userId);
                response = {
                    ...lifestyleResponse,
                    intent: 'BOOKING',
                    agent: 'nav',
                    delegatedTo: {
                        agent: 'nav',
                        name: 'Nav',
                        emoji: '🎯',
                        reason: 'Booking & lifestyle query'
                    }
                };
                await updateThread(activeThreadId, { section: 'creator', ownerAgent: 'Nav' });
                await updateA2AStep(navStep.id, 'done');
                break;

            case 'MARKETPLACE':
                // Parse product search requirements using Gemini
                console.log('[HPA] 🛒 Processing marketplace query...');

                const searchParamsResponse = await gemini.invoke(`Extract product search parameters from this shopping query. Return ONLY valid JSON.

Query: "${latestMessage}"

Extract:
- productName: main product being searched for
- brand: specific brand if mentioned (null if not)
- category: product category (electronics, clothing, etc)
- sortBy: "price_high" if user wants highest/most expensive, "price_low" if cheapest, "rating" if best rated, null otherwise
- maxQuantity: number of items if specified, default 1

Example output: {"productName": "iPhone 15", "brand": "Apple", "category": "electronics", "sortBy": "price_high", "maxQuantity": 1}
JSON:`);

                let searchParams = { productName: '', brand: null, category: null, sortBy: null, maxQuantity: 1 };
                try {
                    const jsonMatch = (searchParamsResponse.content as string).match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        searchParams = JSON.parse(jsonMatch[0]);
                    }
                } catch (e) {
                    console.warn('[HPA] Could not parse search params, using defaults');
                }

                // Search the merchant API
                const MERCHANT_API = process.env.MERCHANT_API_URL || 'http://localhost:4001';
                let products: any[] = [];

                try {
                    const searchQuery = searchParams.productName || latestMessage;
                    const searchUrl = `${MERCHANT_API}/products/search?q=${encodeURIComponent(searchQuery)}`;
                    console.log('[HPA] Searching:', searchUrl);

                    const searchRes = await fetch(searchUrl);
                    if (searchRes.ok) {
                        const data = await searchRes.json() as { products?: any[] };
                        products = data.products || [];

                        // Sort based on user preference
                        if (searchParams.sortBy === 'price_high') {
                            products.sort((a, b) => b.price - a.price);
                        } else if (searchParams.sortBy === 'price_low') {
                            products.sort((a, b) => a.price - b.price);
                        } else if (searchParams.sortBy === 'rating') {
                            products.sort((a, b) => b.rating - a.rating);
                        }

                        // Take top results
                        products = products.slice(0, 5);
                    }
                } catch (err) {
                    console.error('[HPA] Merchant API error:', err);
                }

                if (products.length > 0) {
                    const sortDesc = searchParams.sortBy === 'price_high' ? ' (highest price first)' :
                        searchParams.sortBy === 'price_low' ? ' (lowest price first)' :
                            searchParams.sortBy === 'rating' ? ' (best rated)' : '';

                    response = {
                        type: 'product_search',
                        intent: 'MARKETPLACE',
                        message: `🛒 Found ${products.length} options for "${searchParams.productName || latestMessage}"${sortDesc}. Click "Add to Cart" to add items:`,
                        products: products,
                        searchQuery: searchParams.productName || latestMessage,
                        agent: 'hpa'
                    };
                } else {
                    response = {
                        type: 'message',
                        intent: 'MARKETPLACE',
                        message: `I couldn't find any products matching "${searchParams.productName || latestMessage}" in our marketplace. Try being more specific or check out our /marketplace page directly!`,
                        agent: 'hpa'
                    };
                }
                break;

            case 'SCHEDULE':
                // Calendar/Meeting scheduling
                const calendarService = await import('../services/google-calendar.service');
                const calendlyService = await import('../services/calendly.service');

                // Check if Google Calendar is connected
                const isCalendarConnected = calendarService.isUserAuthenticated(userId);
                const isCalendlyConfigured = calendlyService.isConfigured();

                // Try to extract meeting details from message
                const meetingDetails = await gemini.invoke(`Extract meeting details from this message. Return JSON only.

Message: "${latestMessage}"

Extract: title, date (YYYY-MM-DD), time (HH:MM), duration (minutes), attendees (emails as array)
Return null for unknown fields.

Example: {"title": "Team sync", "date": "2026-01-28", "time": "15:00", "duration": 30, "attendees": null}
JSON:`);

                let scheduleMessage = '';

                try {
                    const details = JSON.parse((meetingDetails.content as string).match(/\{[\s\S]*\}/)?.[0] || '{}');

                    if (isCalendarConnected && details.title && details.date && details.time) {
                        // Create event in Google Calendar
                        const startTime = new Date(`${details.date}T${details.time}:00`);
                        const endTime = new Date(startTime.getTime() + (details.duration || 30) * 60000);

                        const event = await calendarService.createEvent(userId, {
                            title: details.title,
                            startTime,
                            endTime,
                            attendees: details.attendees || [],
                            addMeetLink: true
                        });

                        if (event) {
                            scheduleMessage = `✅ **Meeting Scheduled!**\n\n📅 **${event.title}**\n🕐 ${event.start.toLocaleString()}\n${event.meetLink ? `🔗 Meet link: ${event.meetLink}` : ''}`;
                        } else {
                            scheduleMessage = '❌ Failed to create event. Please try again.';
                        }
                    } else if (isCalendlyConfigured) {
                        // Offer Calendly link
                        const calendlyLink = await calendlyService.getQuickSchedulingLink();
                        if (calendlyLink) {
                            scheduleMessage = `📅 **Schedule a meeting with me!**\n\n🔗 ${calendlyLink.url}\n\nClick the link to pick a time that works for you.`;
                        } else {
                            scheduleMessage = 'I can help you schedule meetings! Please tell me the meeting title, date, and time.';
                        }
                    } else if (!isCalendarConnected && calendarService.isConfigured()) {
                        // Need to connect calendar
                        scheduleMessage = `📅 To schedule meetings, I need access to your calendar.\n\n🔗 [Connect Google Calendar](/api/calendar/auth?userId=${userId})\n\nOnce connected, just tell me what to schedule!`;
                    } else {
                        scheduleMessage = `📅 I'd love to help you schedule meetings!\n\nPlease tell me:\n• Meeting title\n• Date and time\n• Any attendees\n\nExample: "Schedule a team sync tomorrow at 3pm with john@example.com"`;
                    }
                } catch (e) {
                    scheduleMessage = `📅 I'd love to help you schedule meetings!\n\nPlease tell me:\n• Meeting title\n• Date and time\n• Duration\n\nExample: "Schedule a 30 min meeting tomorrow at 3pm"`;
                }

                response = {
                    type: 'message',
                    intent: 'SCHEDULE',
                    message: scheduleMessage,
                    agent: 'hpa'
                };
                break;

            case 'GENERAL':
            default:
                // General query - use prompt envelope with memory context
                const { prompt, marketplaceItems } = await buildContextPackage({
                    threadId: activeThreadId,
                    agentId: 'HPA',
                    systemPrompt: HPA_SYSTEM_PROMPT,
                    userMessage: latestMessage,
                    outputSchema: '{"type":"text"}',
                    includeMarketplace: shouldIncludeMarketplace(latestMessage)
                });
                const generalResponse = await gemini.invoke(prompt);
                if (!incognito && marketplaceItems.length > 0) {
                    await Promise.all(
                        marketplaceItems.map(item =>
                            logMarketplaceRef({
                                threadId: activeThreadId,
                                agentId: 'HPA',
                                itemId: item.id
                            })
                        )
                    );
                }
                response = {
                    type: 'message',
                    intent: 'GENERAL',
                    message: generalResponse.content as string,
                    agent: 'hpa',
                    marketplaceRefs: marketplaceItems.map(item => ({
                        id: item.id,
                        label: item.label,
                        itemType: item.itemType
                    }))
                };
                break;
        }

        if (response?.message) {
            await addMessage({
                threadId: activeThreadId,
                agentId: response.agent === 'kai' ? 'Kai' : response.agent === 'nav' ? 'Nav' : 'HPA',
                role: 'assistant',
                content: response.message,
                incognito,
                embedForRetrieval: true
            });
        }

        if (!incognito) {
            const threadMessages = await getMessages(activeThreadId, 12);
            const totalMessageCount = await prisma.threadMessage.count({
                where: { threadId: activeThreadId }
            });
            const agentId = response.agent === 'kai' ? 'Kai' : response.agent === 'nav' ? 'Nav' : 'HPA';
            const scope = response.agent === 'kai' ? 'finance_only' : response.agent === 'nav' ? 'creator_only' : 'shared';

            if (totalMessageCount % 3 === 0) {
                await updateRollingSummary(
                    activeThreadId,
                    agentId,
                    threadMessages.map(m => ({ role: m.role, content: m.content }))
                );
            }

            if (totalMessageCount === 1 || totalMessageCount % 3 === 0) {
                await extractAndUpsertPinnedFacts({
                    threadId: activeThreadId,
                    agentId,
                    scope,
                    message: latestMessage,
                    incognito
                });
            }
        }

        res.json({
            ...response,
            threadId: activeThreadId,
            timestamp: new Date().toISOString()
        });

    } catch (error: any) {
        console.error('[HPA] Error:', error);
        res.status(500).json({
            type: 'error',
            error: error.message || 'Failed to process request',
            message: `Sorry, I encountered an error: ${error.message}`
        });
    }
});

/**
 * POST /api/hpa/search
 * Handle booking search submissions
 */
router.post('/search', async (req: Request, res: Response) => {
    try {
        const { bookingType, details, userId = 'demo_user' } = req.body;

        const result = await searchBookings(bookingType as BookingType, details, userId);

        res.json(result);
    } catch (error: any) {
        console.error('[HPA] Search error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/hpa/cart
 * Get user's shopping cart
 */
router.get('/cart', async (req: Request, res: Response) => {
    try {
        const userId = (req.query.userId as string) || 'demo_user';
        const { cartService } = await import('../services/cartService');
        const cart = cartService.getCart(userId);
        res.json({ cart });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/hpa/cart/add
 * Add item to cart
 */
router.post('/cart/add', async (req: Request, res: Response) => {
    try {
        const { userId = 'demo_user', product, quantity = 1 } = req.body;

        if (!product || !product.id || !product.name || !product.price) {
            return res.status(400).json({ error: 'Product details required' });
        }

        const { cartService } = await import('../services/cartService');
        const cart = cartService.addToCart(userId, product, quantity);

        res.json({
            success: true,
            cart,
            message: `Added "${product.name}" to cart`
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * DELETE /api/hpa/cart/remove
 * Remove item from cart
 */
router.delete('/cart/remove', async (req: Request, res: Response) => {
    try {
        const { userId = 'demo_user', itemId } = req.body;

        if (!itemId) {
            return res.status(400).json({ error: 'Item ID required' });
        }

        const { cartService } = await import('../services/cartService');
        const cart = cartService.removeFromCart(userId, itemId);

        res.json({ success: true, cart });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/hpa/cart/clear
 * Clear entire cart after successful payment
 */
router.post('/cart/clear', async (req: Request, res: Response) => {
    try {
        const { userId = 'demo_user' } = req.body;
        const { cartService } = await import('../services/cartService');
        const cart = cartService.clearCart(userId);

        res.json({
            success: true,
            message: 'Cart cleared successfully',
            cart
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/hpa/cart/checkout
 * Initiate checkout flow with AP2
 */
router.post('/cart/checkout', async (req: Request, res: Response) => {
    try {
        const { userId = 'demo_user' } = req.body;
        const { cartService } = await import('../services/cartService');
        const cart = cartService.getCart(userId);

        if (cart.items.length === 0) {
            return res.status(400).json({ error: 'Cart is empty' });
        }

        // Create AP2 payment intent
        const { ap2Service } = await import('../../../../packages/ap2/PaymentService');

        const { intent, mandate } = await ap2Service.createIntent({
            fromAgent: 'hpa',
            toAgent: 'merchant_demo',
            amount: cart.totalAmount,
            currency: cart.currency,
            description: `Shopping cart checkout - ${cart.items.length} item(s)`,
            metadata: {
                cartItems: cart.items.map(i => ({ id: i.productId, name: i.name, qty: i.quantity }))
            },
            userId
        });

        res.json({
            success: true,
            intentId: intent.id,
            cart,
            checkout: {
                amount: cart.totalAmount,
                currency: cart.currency,
                itemCount: cart.items.length,
                mandate: {
                    issuer: mandate.issuer,
                    proofType: mandate.proof.type
                }
            }
        });
    } catch (error: any) {
        console.error('[HPA] Checkout error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/hpa/cart/clear
 * Clear the cart
 */
router.post('/cart/clear', async (req: Request, res: Response) => {
    try {
        const { userId = 'demo_user' } = req.body;
        const { cartService } = await import('../services/cartService');
        const cart = cartService.clearCart(userId);
        res.json({ success: true, cart });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
