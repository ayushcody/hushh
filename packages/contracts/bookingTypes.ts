/**
 * Booking Types - Shared contracts for booking forms
 */

export type BookingType = 'flight' | 'hotel' | 'restaurant' | 'cab' | 'movie' | 'spa';

// Flight Booking
export interface FlightBookingDetails {
    from: string;
    to: string;
    departureDate: string;
    returnDate?: string;
    tripType: 'one-way' | 'round-trip';
    passengers: number;
    class: 'economy' | 'business' | 'first';
}

// Hotel Booking
export interface HotelBookingDetails {
    location: string;
    checkIn: string;
    checkOut: string;
    guests: number;
    rooms: number;
    roomType: 'standard' | 'deluxe' | 'suite';
}

// Restaurant Booking
export interface RestaurantBookingDetails {
    location: string;
    date: string;
    time: string;
    partySize: number;
    cuisine?: string;
    specialRequests?: string;
}

// Cab Booking
export interface CabBookingDetails {
    pickup: string;
    dropoff: string;
    date: string;
    time: string;
    carType: 'economy' | 'premium' | 'suv';
}

// Movie Booking
export interface MovieBookingDetails {
    movieName: string;
    theater?: string;
    date: string;
    time: string;
    seats: number;
}

// Spa Booking
export interface SpaBookingDetails {
    location: string;
    serviceType: string;
    date: string;
    time: string;
    duration: number; // in minutes
}

// Union type for all booking details
export type BookingDetails =
    | { type: 'flight'; details: Partial<FlightBookingDetails> }
    | { type: 'hotel'; details: Partial<HotelBookingDetails> }
    | { type: 'restaurant'; details: Partial<RestaurantBookingDetails> }
    | { type: 'cab'; details: Partial<CabBookingDetails> }
    | { type: 'movie'; details: Partial<MovieBookingDetails> }
    | { type: 'spa'; details: Partial<SpaBookingDetails> };

// Search Result
export interface BookingSearchResult {
    id: string;
    name: string;
    provider: string;
    price: number;
    currency: string;
    rating?: number;
    image?: string;
    bookingUrl: string;
    details: Record<string, string>;
}

// Form field definition for dynamic rendering
export interface FormField {
    name: string;
    label: string;
    type: 'text' | 'date' | 'time' | 'number' | 'select';
    placeholder?: string;
    options?: { value: string; label: string }[];
    required?: boolean;
    defaultValue?: string | number;
}

// Form schema per booking type
export const BOOKING_FORM_SCHEMAS: Record<BookingType, FormField[]> = {
    flight: [
        { name: 'from', label: 'From', type: 'text', placeholder: 'Departure city', required: true },
        { name: 'to', label: 'To', type: 'text', placeholder: 'Destination city', required: true },
        { name: 'departureDate', label: 'Departure', type: 'date', required: true },
        { name: 'returnDate', label: 'Return', type: 'date', required: false },
        {
            name: 'tripType', label: 'Trip Type', type: 'select', options: [
                { value: 'one-way', label: 'One Way' },
                { value: 'round-trip', label: 'Round Trip' }
            ], required: true, defaultValue: 'round-trip'
        },
        { name: 'passengers', label: 'Passengers', type: 'number', defaultValue: 1, required: true },
        {
            name: 'class', label: 'Class', type: 'select', options: [
                { value: 'economy', label: 'Economy' },
                { value: 'business', label: 'Business' },
                { value: 'first', label: 'First Class' }
            ], required: true, defaultValue: 'economy'
        }
    ],
    hotel: [
        { name: 'location', label: 'Location', type: 'text', placeholder: 'City or hotel name', required: true },
        { name: 'checkIn', label: 'Check-in', type: 'date', required: true },
        { name: 'checkOut', label: 'Check-out', type: 'date', required: true },
        { name: 'guests', label: 'Guests', type: 'number', defaultValue: 2, required: true },
        { name: 'rooms', label: 'Rooms', type: 'number', defaultValue: 1, required: true },
        {
            name: 'roomType', label: 'Room Type', type: 'select', options: [
                { value: 'standard', label: 'Standard' },
                { value: 'deluxe', label: 'Deluxe' },
                { value: 'suite', label: 'Suite' }
            ], defaultValue: 'standard'
        }
    ],
    restaurant: [
        { name: 'location', label: 'Location', type: 'text', placeholder: 'Area or restaurant name', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'time', label: 'Time', type: 'time', required: true },
        { name: 'partySize', label: 'Party Size', type: 'number', defaultValue: 2, required: true },
        { name: 'cuisine', label: 'Cuisine', type: 'text', placeholder: 'Italian, Indian, etc.' }
    ],
    cab: [
        { name: 'pickup', label: 'Pickup', type: 'text', placeholder: 'Pickup address', required: true },
        { name: 'dropoff', label: 'Drop-off', type: 'text', placeholder: 'Destination', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'time', label: 'Time', type: 'time', required: true },
        {
            name: 'carType', label: 'Car Type', type: 'select', options: [
                { value: 'economy', label: 'Economy' },
                { value: 'premium', label: 'Premium' },
                { value: 'suv', label: 'SUV' }
            ], defaultValue: 'economy'
        }
    ],
    movie: [
        { name: 'movieName', label: 'Movie', type: 'text', placeholder: 'Movie name', required: true },
        { name: 'theater', label: 'Theater', type: 'text', placeholder: 'Preferred theater' },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'time', label: 'Show Time', type: 'time', required: true },
        { name: 'seats', label: 'Seats', type: 'number', defaultValue: 2, required: true }
    ],
    spa: [
        { name: 'location', label: 'Location', type: 'text', placeholder: 'Spa or area', required: true },
        { name: 'serviceType', label: 'Service', type: 'text', placeholder: 'Massage, facial, etc.', required: true },
        { name: 'date', label: 'Date', type: 'date', required: true },
        { name: 'time', label: 'Time', type: 'time', required: true },
        { name: 'duration', label: 'Duration (min)', type: 'number', defaultValue: 60 }
    ]
};

// Booking type detection keywords
export const BOOKING_KEYWORDS: Record<BookingType, string[]> = {
    flight: ['flight', 'fly', 'airplane', 'plane', 'airline', 'airways'],
    hotel: ['hotel', 'stay', 'accommodation', 'room', 'resort', 'lodge', 'airbnb'],
    restaurant: ['restaurant', 'dinner', 'lunch', 'breakfast', 'dining', 'eat', 'food', 'table'],
    cab: ['cab', 'taxi', 'uber', 'ola', 'ride', 'drop', 'pickup'],
    movie: ['movie', 'film', 'cinema', 'theatre', 'show', 'tickets'],
    spa: ['spa', 'massage', 'wellness', 'facial', 'relaxation', 'therapy']
};
