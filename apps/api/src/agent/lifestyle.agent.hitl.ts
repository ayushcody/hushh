/**
 * Lifestyle Agent with HITL Payment + Smart Booking Forms
 * Detects booking type, shows dynamic forms, returns search results
 */

import { agentRegistry } from '../services/registry.service';
import { gemini } from '../llm/gemini';
import {
    BookingType,
    BookingDetails,
    BookingSearchResult,
    BOOKING_KEYWORDS,
    BOOKING_FORM_SCHEMAS
} from '../../../../packages/contracts/bookingTypes';
import { logAuditEvent } from '../audit/AuditLogger';

interface BookingFormResponse {
    type: 'booking_form';
    bookingType: BookingType;
    prefilled: Record<string, any>;
    schema: typeof BOOKING_FORM_SCHEMAS[BookingType];
    message: string;
}

interface SearchResultsResponse {
    type: 'search_results';
    bookingType: BookingType;
    results: BookingSearchResult[];
    message: string;
}

interface PaymentResponse {
    type: 'payment_preview' | 'payment_complete' | 'message' | 'error';
    preview?: any;
    transaction?: any;
    message: string;
}

type LifestyleResponse = BookingFormResponse | SearchResultsResponse | PaymentResponse;

// Detect booking type from message
function detectBookingType(msg: string): BookingType | null {
    const lower = msg.toLowerCase();
    for (const [type, keywords] of Object.entries(BOOKING_KEYWORDS)) {
        if (keywords.some(kw => lower.includes(kw))) {
            return type as BookingType;
        }
    }
    // Check for generic "book" keyword
    if (lower.includes('book') || lower.includes('reserve')) {
        return null; // Will use Gemini to determine
    }
    return null;
}

// Use Gemini to extract booking details from message
async function extractBookingDetails(
    msg: string,
    bookingType: BookingType
): Promise<Record<string, any>> {
    const fieldNames = BOOKING_FORM_SCHEMAS[bookingType].map(f => f.name).join(', ');

    const response = await gemini.invoke(`Extract booking details from this message. Return ONLY a JSON object.

Message: "${msg}"
Booking Type: ${bookingType}
Expected Fields: ${fieldNames}

Return JSON with any fields you can extract. Use null for unknown fields.
Example format: {"to": "Mumbai", "date": null, "passengers": 2}

JSON:`);

    try {
        const content = response.content as string;
        // Extract JSON from response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
    } catch (e) {
        console.warn('[Lifestyle] Failed to parse Gemini JSON:', e);
    }
    return {};
}

// Import Amadeus service for real flight search
import { searchFlights, getAirportCode, FlightResult } from '../services/amadeus.service';

// Generate search results (real for flights, mock for others)
async function generateSearchResults(
    bookingType: BookingType,
    details: Record<string, any>
): Promise<BookingSearchResult[]> {
    // For flights, use Amadeus API
    if (bookingType === 'flight') {
        const origin = getAirportCode(details.from || details.origin || 'DEL');
        const destination = getAirportCode(details.to || details.destination || 'BOM');
        const departureDate = details.departureDate || details.date || new Date().toISOString().split('T')[0];

        console.log(`[Lifestyle] 🛫 Searching flights: ${origin} → ${destination} on ${departureDate}`);

        const flights = await searchFlights({
            origin,
            destination,
            departureDate,
            returnDate: details.returnDate,
            adults: details.passengers || 1,
            travelClass: details.class?.toUpperCase() || 'ECONOMY'
        });

        // Convert to BookingSearchResult format
        return flights.map(flight => ({
            id: flight.id,
            name: flight.name,
            provider: flight.provider,
            price: flight.price,
            currency: flight.currency,
            rating: flight.rating,
            image: flight.image,
            bookingUrl: flight.bookingUrl,
            details: {
                departure: flight.details.departure,
                arrival: flight.details.arrival,
                duration: flight.details.duration,
                stops: flight.details.stops.toString()
            }
        }));
    }

    // Mock data for other booking types
    const mockProviders: Record<BookingType, string[]> = {
        flight: [],  // Handled above
        hotel: ['Marriott', 'Taj Hotels', 'OYO', 'Airbnb'],
        restaurant: ['OpenTable', 'Zomato', 'Dineout', 'EazyDiner'],
        cab: ['Uber', 'Ola', 'Rapido', 'BlueSmart'],
        movie: ['BookMyShow', 'PVR', 'INOX', 'Cinepolis'],
        spa: ['Urban Company', 'Enrich', 'VLCC', 'O2 Spa']
    };

    const providers = mockProviders[bookingType] || ['Provider 1', 'Provider 2'];
    const basePrice = { hotel: 100, restaurant: 50, cab: 25, movie: 15, spa: 80 }[bookingType] || 50;

    return providers.slice(0, 4).map((provider, idx) => ({
        id: `${bookingType}_${Date.now()}_${idx}`,
        name: `${provider} - ${bookingType.charAt(0).toUpperCase() + bookingType.slice(1)}`,
        provider,
        price: Math.round(basePrice * (0.8 + Math.random() * 0.6)),
        currency: 'USD',
        rating: Math.round((3.5 + Math.random() * 1.5) * 10) / 10,
        image: `https://placehold.co/300x200/1a1a2e/ffffff?text=${provider}`,
        bookingUrl: `https://www.google.com/search?q=${provider}+${bookingType}+booking`,
        details: {
            destination: details.to || details.location || 'Various',
            date: details.departureDate || details.checkIn || details.date || 'Flexible'
        }
    }));
}

export async function chatWithLifestyle(
    messages: Array<{ role: string; content: string }>,
    userId: string = 'default_user',
    context?: 'creator' | 'lifestyle'  // Optional context hint
): Promise<LifestyleResponse> {
    const lastMsg = messages[messages.length - 1]?.content || '';
    const lowerMsg = lastMsg.toLowerCase();

    console.log(`[Lifestyle] Chat Request: User=${userId}, Context=${context}, Msg="${lastMsg}"`);

    try {
        // === CREATOR CONTEXT QUERIES (No consent required) ===
        const creatorKeywords = ['revenue', 'earnings', 'brand', 'deal', 'data source', 'monetize',
            'income', 'payout', 'sponsor', 'pipeline', 'follow-up', 'price'];
        const isCreatorQuery = context === 'creator' || creatorKeywords.some(kw => lowerMsg.includes(kw));

        if (isCreatorQuery) {
            console.log('[Nav] 🎨 Creator context query detected');

            // Import creator context service
            const {
                getCreatorContext,
                getCurrentMonthEarnings,
                getTotalEarnings,
                getPendingBrandRequests,
                getActiveDataSources,
                getMonthlyRevenue,
                calculateFairRate,
                getBrandRequestDetails
            } = await import('../services/creatorContext.service');

            // Get full context for Gemini
            const creatorContext = await getCreatorContext(userId);

            // Format conversation history
            const history = messages.slice(0, -1).map(m =>
                `${m.role === 'user' ? 'User' : 'Nav'}: ${m.content}`
            ).join('\n');

            const response = await gemini.invoke(`You are **Nav**, a creator monetization and lifestyle agent.

**Your North Star:** Help creators maximize their data's value while maintaining privacy and control.

**Personality:**
- Female, warm, strategic
- Expert in creator economy, brand deals, data monetization
- Helps negotiate deals and optimize revenue

**Creator Dashboard Context:**
${creatorContext}

**Conversation History:**
${history}

**User Question:** "${lastMsg}"

**Instructions:**
- Answer based on the ACTUAL data above
- Use specific numbers from the context (₹ amounts, brand names, etc.)
- Be conversational but precise
- If asked about pricing a deal, use these formulas:
  - Base value = sum of monthly values for requested data sources
  - Fair range = 90% to 140% of base
  - Suggested price = 115% of base
- Keep responses under 4 sentences unless listing items
- Use emojis appropriately

Respond as Nav:`);

            return {
                type: 'message',
                message: response.content as string
            };
        }

        // Check if this is a form submission (has structured data)
        if (messages.length > 1) {
            const prevMsg = messages[messages.length - 2]?.content;
            if (prevMsg?.includes('BOOKING_SEARCH:')) {
                // This is a search request from form submission
                const searchData = JSON.parse(prevMsg.replace('BOOKING_SEARCH:', ''));
                console.log('[Lifestyle] Processing search:', searchData);

                const results = await generateSearchResults(searchData.type, searchData.details);
                return {
                    type: 'search_results',
                    bookingType: searchData.type,
                    results,
                    message: `🔍 Found ${results.length} options for your ${searchData.type} booking!`
                };
            }
        }

        // Detect booking intent
        let bookingType = detectBookingType(lowerMsg);

        // If booking detected, show form
        if (bookingType || lowerMsg.includes('book') || lowerMsg.includes('reserve')) {
            // If type not detected, use Gemini to determine
            if (!bookingType) {
                const typeResponse = await gemini.invoke(`What type of booking is this message about?
Message: "${lastMsg}"
Options: flight, hotel, restaurant, cab, movie, spa
Reply with ONLY the single word type, nothing else.`);
                const detectedType = (typeResponse.content as string).toLowerCase().trim();
                if (['flight', 'hotel', 'restaurant', 'cab', 'movie', 'spa'].includes(detectedType)) {
                    bookingType = detectedType as BookingType;
                } else {
                    bookingType = 'hotel'; // Default fallback
                }
            }

            console.log(`[Lifestyle] 📋 Detected booking type: ${bookingType}`);

            // Extract any pre-filled details from message
            const prefilled = await extractBookingDetails(lowerMsg, bookingType);
            console.log('[Lifestyle] Pre-filled details:', prefilled);

            const schema = BOOKING_FORM_SCHEMAS[bookingType];
            const emoji = { flight: '✈️', hotel: '🏨', restaurant: '🍽️', cab: '🚕', movie: '🎬', spa: '💆' }[bookingType];

            return {
                type: 'booking_form',
                bookingType,
                prefilled,
                schema,
                message: `${emoji} Great! Let me help you book a ${bookingType}. Fill in the details below:`
            };
        }

        // General lifestyle query - use Gemini
        console.log('[Lifestyle] 🤖 Using Gemini for general query...');

        const response = await gemini.invoke(`You are Nav, a friendly lifestyle assistant AI. You help users book flights, hotels, restaurants, cabs, movies, and spa services.

User: "${lastMsg}"

Respond helpfully. If they want to book something, encourage them to tell you what they need. Keep it under 3 sentences. Use emojis.`);

        return {
            type: 'message',
            message: response.content as string
        };

    } catch (error: any) {
        console.error('[Lifestyle] Error:', error);
        return {
            type: 'message',
            message: `I'd love to help! 🎯 Try saying:\n• "Book a flight to Mumbai"\n• "Find me a hotel in Goa"\n• "Reserve dinner for 4 tonight"`
        };
    }
}

/**
 * Process booking form submission and return search results
 */
export async function searchBookings(
    bookingType: BookingType,
    details: Record<string, any>,
    userId: string = 'default_user'
): Promise<SearchResultsResponse> {
    console.log(`[Lifestyle] Searching for ${bookingType}:`, details);

    const results = await generateSearchResults(bookingType, details);

    return {
        type: 'search_results',
        bookingType,
        results,
        message: `🔍 Found ${results.length} options for you!`
    };
}

/**
 * Confirm payment from preview (existing functionality)
 */
export async function confirmPaymentFromPreview(
    previewId: string,
    userId: string,
    confirmationMethod: 'web' | 'voice' = 'web'
): Promise<{ success: boolean; message: string; transaction?: any }> {
    try {
        const { ap2Service } = await import('../../../../packages/ap2/PaymentService');

        console.log(`[Lifestyle HITL] Confirming payment: ${previewId}`);

        const { transaction } = await ap2Service.confirmPayment({
            previewId,
            userId,
            paymentMethod: 'card',
            agentId: 'lifestyle_agent',
            confirmationMethod
        });

        // Log to audit trail
        logAuditEvent({
            userId,
            agentId: 'lifestyle_agent',
            type: 'EXECUTION_CONFIRMED',
            data: {
                action: 'payment_capture',
                amount: transaction.amount,
                transactionId: transaction.id,
                method: confirmationMethod
            }
        });

        return {
            success: true,
            transaction,
            message: `✅ **Booking Confirmed!**\n\n**ID:** ${transaction.id}\n**Amount:** $${transaction.amount}`
        };
    } catch (error: any) {
        return {
            success: false,
            message: `❌ Booking failed: ${error.message}`
        };
    }
}
