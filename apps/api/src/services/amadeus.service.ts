/**
 * Amadeus Self-Service API - Flight Search
 * Provides real flight search data
 * 
 * Setup:
 * 1. Sign up at developers.amadeus.com
 * 2. Create an app to get API Key + Secret
 * 3. Add to .env: AMADEUS_CLIENT_ID, AMADEUS_CLIENT_SECRET
 */

import Amadeus from 'amadeus';

// Initialize Amadeus client
const amadeus = new Amadeus({
    clientId: process.env.AMADEUS_CLIENT_ID || '',
    clientSecret: process.env.AMADEUS_CLIENT_SECRET || '',
    hostname: process.env.NODE_ENV === 'production' ? 'production' : 'test'
});

export interface FlightSearchParams {
    origin: string;          // IATA airport code (e.g., 'DEL', 'BOM')
    destination: string;     // IATA airport code
    departureDate: string;   // YYYY-MM-DD
    returnDate?: string;     // YYYY-MM-DD (for round trips)
    adults?: number;         // Default: 1
    travelClass?: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS' | 'FIRST';
    maxResults?: number;     // Default: 10
}

export interface FlightResult {
    id: string;
    name: string;
    provider: string;  // Airline name
    price: number;
    currency: string;
    rating?: number;
    image?: string;
    bookingUrl: string;
    details: {
        departure: string;
        arrival: string;
        duration: string;
        stops: number;
        flightNumber: string;
    };
}

// Common city to IATA code mapping
const CITY_TO_IATA: Record<string, string> = {
    // India
    'mumbai': 'BOM', 'delhi': 'DEL', 'bangalore': 'BLR', 'bengaluru': 'BLR',
    'chennai': 'MAA', 'kolkata': 'CCU', 'hyderabad': 'HYD', 'pune': 'PNQ',
    'ahmedabad': 'AMD', 'goa': 'GOI', 'jaipur': 'JAI', 'lucknow': 'LKO',
    'kochi': 'COK', 'cochin': 'COK', 'trivandrum': 'TRV', 'guwahati': 'GAU',
    // International
    'new york': 'JFK', 'nyc': 'JFK', 'los angeles': 'LAX', 'la': 'LAX',
    'london': 'LHR', 'paris': 'CDG', 'dubai': 'DXB', 'singapore': 'SIN',
    'hong kong': 'HKG', 'tokyo': 'NRT', 'bangkok': 'BKK', 'sydney': 'SYD',
    'san francisco': 'SFO', 'chicago': 'ORD', 'toronto': 'YYZ', 'frankfurt': 'FRA'
};

// Airline code to name mapping
const AIRLINE_NAMES: Record<string, string> = {
    '6E': 'IndiGo', 'AI': 'Air India', 'SG': 'SpiceJet', 'UK': 'Vistara',
    'G8': 'Go First', 'I5': 'AirAsia India', 'QP': 'Akasa Air',
    'EK': 'Emirates', 'EY': 'Etihad', 'QR': 'Qatar Airways', '9W': 'Jet Airways',
    'BA': 'British Airways', 'LH': 'Lufthansa', 'AF': 'Air France',
    'AA': 'American Airlines', 'UA': 'United Airlines', 'DL': 'Delta',
    'SQ': 'Singapore Airlines', 'TG': 'Thai Airways', 'CX': 'Cathay Pacific'
};

/**
 * Get IATA airport code from city name
 */
export function getAirportCode(city: string): string {
    const normalized = city.toLowerCase().trim();

    // If already an IATA code (3 letters), return as-is
    if (/^[A-Z]{3}$/i.test(normalized)) {
        return normalized.toUpperCase();
    }

    return CITY_TO_IATA[normalized] || city.toUpperCase().slice(0, 3);
}

/**
 * Get airline name from carrier code
 */
function getAirlineName(code: string): string {
    return AIRLINE_NAMES[code] || code;
}

/**
 * Parse ISO duration to human readable
 */
function parseDuration(isoDuration: string): string {
    const match = isoDuration.match(/PT(\d+H)?(\d+M)?/);
    if (!match) return isoDuration;

    const hours = match[1] ? parseInt(match[1]) : 0;
    const minutes = match[2] ? parseInt(match[2]) : 0;

    if (hours && minutes) return `${hours}h ${minutes}m`;
    if (hours) return `${hours}h`;
    return `${minutes}m`;
}

/**
 * Search for flights using Amadeus API
 */
export async function searchFlights(params: FlightSearchParams): Promise<FlightResult[]> {
    const {
        origin,
        destination,
        departureDate,
        returnDate,
        adults = 1,
        travelClass = 'ECONOMY',
        maxResults = 10
    } = params;

    // Check if API is configured
    if (!process.env.AMADEUS_CLIENT_ID || !process.env.AMADEUS_CLIENT_SECRET) {
        console.warn('[Amadeus] API not configured, using demo mode');
        return generateDemoFlights(origin, destination, departureDate);
    }

    try {
        console.log(`[Amadeus] Searching flights: ${origin} → ${destination} on ${departureDate}`);

        const response = await amadeus.shopping.flightOffersSearch.get({
            originLocationCode: origin,
            destinationLocationCode: destination,
            departureDate,
            ...(returnDate && { returnDate }),
            adults: adults.toString(),
            travelClass,
            max: maxResults.toString()
        });

        const offers = response.data || [];
        console.log(`[Amadeus] Found ${offers.length} flight offers`);

        return offers.map((offer: any, idx: number) => {
            const firstSegment = offer.itineraries[0]?.segments[0];
            const lastSegment = offer.itineraries[0]?.segments.slice(-1)[0];
            const carrierCode = firstSegment?.carrierCode || 'XX';
            const totalStops = (offer.itineraries[0]?.segments.length || 1) - 1;

            return {
                id: offer.id || `flight_${Date.now()}_${idx}`,
                name: `${getAirlineName(carrierCode)} - Flight ${firstSegment?.number || ''}`,
                provider: getAirlineName(carrierCode),
                price: parseFloat(offer.price?.total || 0),
                currency: offer.price?.currency || 'USD',
                rating: 4.0 + Math.random() * 0.9,  // Simulated rating
                image: `https://placehold.co/300x200/1a1a2e/ffffff?text=${getAirlineName(carrierCode)}`,
                bookingUrl: `https://www.google.com/travel/flights?q=flights+${origin}+to+${destination}`,
                details: {
                    departure: firstSegment?.departure?.at || '',
                    arrival: lastSegment?.arrival?.at || '',
                    duration: parseDuration(offer.itineraries[0]?.duration || 'PT0H'),
                    stops: totalStops,
                    flightNumber: `${carrierCode}${firstSegment?.number || ''}`
                }
            };
        });

    } catch (error: any) {
        console.error('[Amadeus] Flight search failed:', error.description || error.message);

        // Fall back to demo data on error
        return generateDemoFlights(origin, destination, departureDate);
    }
}

/**
 * Generate demo flights when API is not available
 */
function generateDemoFlights(origin: string, destination: string, date: string): FlightResult[] {
    const airlines = ['IndiGo', 'Air India', 'SpiceJet', 'Vistara'];
    const basePrice = 150;

    return airlines.map((airline, idx) => ({
        id: `demo_flight_${Date.now()}_${idx}`,
        name: `${airline} - Flight`,
        provider: airline,
        price: Math.round(basePrice * (0.8 + Math.random() * 0.8)),
        currency: 'USD',
        rating: 3.5 + Math.random() * 1.5,
        image: `https://placehold.co/300x200/1a1a2e/ffffff?text=${airline}`,
        bookingUrl: `https://www.google.com/travel/flights?q=flights+${origin}+to+${destination}`,
        details: {
            departure: `${date}T${6 + idx * 3}:00:00`,
            arrival: `${date}T${8 + idx * 3}:30:00`,
            duration: `2h 30m`,
            stops: idx % 2,
            flightNumber: `${airline.slice(0, 2).toUpperCase()}${100 + idx * 50}`
        }
    }));
}

/**
 * Search airports/cities by keyword
 */
export async function searchLocations(keyword: string): Promise<Array<{ iataCode: string; name: string; city: string }>> {
    if (!process.env.AMADEUS_CLIENT_ID) {
        return [];
    }

    try {
        const response = await amadeus.referenceData.locations.get({
            keyword,
            subType: 'CITY,AIRPORT'
        });

        return (response.data || []).slice(0, 5).map((loc: any) => ({
            iataCode: loc.iataCode,
            name: loc.name,
            city: loc.address?.cityName || loc.name
        }));
    } catch (error) {
        console.error('[Amadeus] Location search failed:', error);
        return [];
    }
}
