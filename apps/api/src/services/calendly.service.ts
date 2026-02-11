/**
 * Calendly API Service - Scheduling Links & Availability
 * 
 * Setup:
 * 1. Login at developer.calendly.com
 * 2. Create app → Get Personal Access Token
 * 3. Add to .env: CALENDLY_ACCESS_TOKEN, CALENDLY_USER_URI
 */

import axios, { AxiosInstance } from 'axios';

const CALENDLY_API_BASE = 'https://api.calendly.com';

// Create axios instance for Calendly API
function createCalendlyClient(): AxiosInstance {
    return axios.create({
        baseURL: CALENDLY_API_BASE,
        headers: {
            'Authorization': `Bearer ${process.env.CALENDLY_ACCESS_TOKEN}`,
            'Content-Type': 'application/json'
        }
    });
}

export interface CalendlyEventType {
    id: string;
    uri: string;
    name: string;
    description?: string;
    duration: number;  // minutes
    schedulingUrl: string;
    color: string;
    active: boolean;
}

export interface CalendlyScheduledEvent {
    id: string;
    uri: string;
    name: string;
    status: 'active' | 'canceled';
    startTime: Date;
    endTime: Date;
    location?: {
        type: string;
        location?: string;
        joinUrl?: string;
    };
    invitees: Array<{
        name: string;
        email: string;
    }>;
    cancelUrl?: string;
    rescheduleUrl?: string;
}

export interface TimeSlot {
    startTime: Date;
    status: 'available' | 'unavailable';
}

/**
 * Check if Calendly API is configured
 */
export function isConfigured(): boolean {
    return !!(process.env.CALENDLY_ACCESS_TOKEN);
}

/**
 * Get current user info
 */
export async function getCurrentUser(): Promise<{ uri: string; name: string; email: string } | null> {
    if (!isConfigured()) {
        console.warn('[Calendly] API not configured');
        return null;
    }

    try {
        const client = createCalendlyClient();
        const response = await client.get('/users/me');

        const user = response.data.resource;
        return {
            uri: user.uri,
            name: user.name,
            email: user.email
        };
    } catch (error: any) {
        console.error('[Calendly] Get user failed:', error.response?.data?.message || error.message);
        return null;
    }
}

/**
 * Get all event types (meeting types)
 */
export async function getEventTypes(): Promise<CalendlyEventType[]> {
    if (!isConfigured()) {
        return [];
    }

    try {
        const client = createCalendlyClient();
        const userUri = process.env.CALENDLY_USER_URI || (await getCurrentUser())?.uri;

        if (!userUri) {
            console.error('[Calendly] User URI not available');
            return [];
        }

        const response = await client.get('/event_types', {
            params: {
                user: userUri,
                active: true
            }
        });

        return (response.data.collection || []).map((et: any) => ({
            id: et.uri.split('/').pop(),
            uri: et.uri,
            name: et.name,
            description: et.description_plain,
            duration: et.duration,
            schedulingUrl: et.scheduling_url,
            color: et.color,
            active: et.active
        }));
    } catch (error: any) {
        console.error('[Calendly] Get event types failed:', error.response?.data?.message || error.message);
        return [];
    }
}

/**
 * Get scheduled events
 */
export async function getScheduledEvents(
    startTime?: Date,
    endTime?: Date
): Promise<CalendlyScheduledEvent[]> {
    if (!isConfigured()) {
        return [];
    }

    try {
        const client = createCalendlyClient();
        const userUri = process.env.CALENDLY_USER_URI || (await getCurrentUser())?.uri;

        if (!userUri) {
            return [];
        }

        const params: Record<string, string> = {
            user: userUri,
            status: 'active'
        };

        if (startTime) params.min_start_time = startTime.toISOString();
        if (endTime) params.max_start_time = endTime.toISOString();

        const response = await client.get('/scheduled_events', { params });

        return (response.data.collection || []).map((event: any) => ({
            id: event.uri.split('/').pop(),
            uri: event.uri,
            name: event.name,
            status: event.status,
            startTime: new Date(event.start_time),
            endTime: new Date(event.end_time),
            location: event.location,
            invitees: [],  // Would need separate API call
            cancelUrl: event.cancel_url,
            rescheduleUrl: event.reschedule_url
        }));
    } catch (error: any) {
        console.error('[Calendly] Get scheduled events failed:', error.response?.data?.message || error.message);
        return [];
    }
}

/**
 * Create a single-use scheduling link
 */
export async function createSchedulingLink(
    eventTypeUri: string,
    maxEventCount: number = 1
): Promise<string | null> {
    if (!isConfigured()) {
        return null;
    }

    try {
        const client = createCalendlyClient();

        const response = await client.post('/scheduling_links', {
            max_event_count: maxEventCount,
            owner: eventTypeUri,
            owner_type: 'EventType'
        });

        const bookingUrl = response.data.resource.booking_url;
        console.log(`[Calendly] Created scheduling link: ${bookingUrl}`);
        return bookingUrl;
    } catch (error: any) {
        console.error('[Calendly] Create scheduling link failed:', error.response?.data?.message || error.message);
        return null;
    }
}

/**
 * Get available times for an event type
 */
export async function getAvailableTimes(
    eventTypeUri: string,
    startTime: Date,
    endTime: Date
): Promise<TimeSlot[]> {
    if (!isConfigured()) {
        return [];
    }

    try {
        const client = createCalendlyClient();

        const response = await client.get('/event_type_available_times', {
            params: {
                event_type: eventTypeUri,
                start_time: startTime.toISOString(),
                end_time: endTime.toISOString()
            }
        });

        return (response.data.collection || []).map((slot: any) => ({
            startTime: new Date(slot.start_time),
            status: slot.status
        }));
    } catch (error: any) {
        console.error('[Calendly] Get available times failed:', error.response?.data?.message || error.message);
        return [];
    }
}

/**
 * Cancel a scheduled event
 */
export async function cancelEvent(eventUri: string, reason?: string): Promise<boolean> {
    if (!isConfigured()) {
        return false;
    }

    try {
        const client = createCalendlyClient();

        await client.post(`${eventUri}/cancellation`, {
            reason: reason || 'Canceled by HPA agent'
        });

        console.log(`[Calendly] Event canceled: ${eventUri}`);
        return true;
    } catch (error: any) {
        console.error('[Calendly] Cancel event failed:', error.response?.data?.message || error.message);
        return false;
    }
}

/**
 * Get a quick scheduling link for the first available event type
 */
export async function getQuickSchedulingLink(): Promise<{ url: string; name: string } | null> {
    try {
        const eventTypes = await getEventTypes();

        if (eventTypes.length === 0) {
            console.warn('[Calendly] No active event types found');
            return null;
        }

        const firstEventType = eventTypes[0];
        return {
            url: firstEventType.schedulingUrl,
            name: firstEventType.name
        };
    } catch (error) {
        console.error('[Calendly] Get quick link failed:', error);
        return null;
    }
}
