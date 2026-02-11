/**
 * Google Calendar Service - OAuth2 + Event Management
 * 
 * Setup:
 * 1. Go to console.cloud.google.com
 * 2. Create project → Enable Google Calendar API
 * 3. Create OAuth 2.0 credentials (Web application)
 * 4. Add redirect URI: http://localhost:3001/api/calendar/callback
 * 5. Add to .env: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI
 */

import { google, calendar_v3 } from 'googleapis';

// OAuth2 Client
const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/calendar/callback'
);

// In-memory token storage (use Redis/DB in production)
const userTokens: Map<string, { access_token: string; refresh_token: string; expiry_date: number }> = new Map();

// Calendar scopes
const SCOPES = [
    'https://www.googleapis.com/auth/calendar',
    'https://www.googleapis.com/auth/calendar.events'
];

export interface CalendarEvent {
    id: string;
    title: string;
    description?: string;
    start: Date;
    end: Date;
    location?: string;
    attendees?: string[];
    meetLink?: string;
}

export interface CreateEventParams {
    title: string;
    description?: string;
    startTime: Date;
    endTime: Date;
    location?: string;
    attendees?: string[];
    addMeetLink?: boolean;
}

export interface TimeSlot {
    start: Date;
    end: Date;
    available: boolean;
}

/**
 * Check if Google Calendar API is configured
 */
export function isConfigured(): boolean {
    return !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/**
 * Generate OAuth2 authorization URL
 */
export function getAuthUrl(userId: string): string {
    return oauth2Client.generateAuthUrl({
        access_type: 'offline',
        scope: SCOPES,
        prompt: 'consent',
        state: userId  // Pass userId to identify user on callback
    });
}

/**
 * Exchange authorization code for tokens
 */
export async function getTokensFromCode(code: string, userId: string): Promise<boolean> {
    try {
        const { tokens } = await oauth2Client.getToken(code);

        if (!tokens.access_token || !tokens.refresh_token) {
            throw new Error('Invalid tokens received');
        }

        userTokens.set(userId, {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            expiry_date: tokens.expiry_date || Date.now() + 3600000
        });

        console.log(`[Calendar] Tokens stored for user: ${userId}`);
        return true;
    } catch (error: any) {
        console.error('[Calendar] Token exchange failed:', error.message);
        return false;
    }
}

/**
 * Get authenticated calendar instance for user
 */
function getCalendarClient(userId: string): calendar_v3.Calendar | null {
    const tokens = userTokens.get(userId);

    if (!tokens) {
        console.warn(`[Calendar] No tokens for user: ${userId}`);
        return null;
    }

    oauth2Client.setCredentials(tokens);
    return google.calendar({ version: 'v3', auth: oauth2Client });
}

/**
 * Check if user is authenticated
 */
export function isUserAuthenticated(userId: string): boolean {
    return userTokens.has(userId);
}

/**
 * List upcoming events
 */
export async function listEvents(
    userId: string,
    timeMin: Date = new Date(),
    timeMax?: Date,
    maxResults: number = 10
): Promise<CalendarEvent[]> {
    const calendar = getCalendarClient(userId);

    if (!calendar) {
        return [];
    }

    try {
        const response = await calendar.events.list({
            calendarId: 'primary',
            timeMin: timeMin.toISOString(),
            timeMax: timeMax?.toISOString(),
            maxResults,
            singleEvents: true,
            orderBy: 'startTime'
        });

        return (response.data.items || []).map(event => ({
            id: event.id || '',
            title: event.summary || 'Untitled',
            description: event.description || '',
            start: new Date(event.start?.dateTime || event.start?.date || ''),
            end: new Date(event.end?.dateTime || event.end?.date || ''),
            location: event.location || '',
            attendees: event.attendees?.map(a => a.email || '') || [],
            meetLink: event.hangoutLink || undefined
        }));
    } catch (error: any) {
        console.error('[Calendar] List events failed:', error.message);
        return [];
    }
}

/**
 * Create a new calendar event
 */
export async function createEvent(
    userId: string,
    params: CreateEventParams
): Promise<CalendarEvent | null> {
    const calendar = getCalendarClient(userId);

    if (!calendar) {
        console.error('[Calendar] User not authenticated');
        return null;
    }

    try {
        const eventData: calendar_v3.Schema$Event = {
            summary: params.title,
            description: params.description,
            location: params.location,
            start: {
                dateTime: params.startTime.toISOString(),
                timeZone: 'Asia/Kolkata'
            },
            end: {
                dateTime: params.endTime.toISOString(),
                timeZone: 'Asia/Kolkata'
            },
            attendees: params.attendees?.map(email => ({ email })),
            conferenceData: params.addMeetLink ? {
                createRequest: {
                    requestId: `meet_${Date.now()}`,
                    conferenceSolutionKey: { type: 'hangoutsMeet' }
                }
            } : undefined
        };

        const response = await calendar.events.insert({
            calendarId: 'primary',
            requestBody: eventData,
            conferenceDataVersion: params.addMeetLink ? 1 : 0
        });

        const event = response.data;
        console.log(`[Calendar] Event created: ${event.summary} (${event.id})`);

        return {
            id: event.id || '',
            title: event.summary || params.title,
            description: event.description || '',
            start: new Date(event.start?.dateTime || event.start?.date || params.startTime),
            end: new Date(event.end?.dateTime || event.end?.date || params.endTime),
            location: event.location || '',
            attendees: event.attendees?.map(a => a.email || '') || [],
            meetLink: event.hangoutLink || undefined
        };
    } catch (error: any) {
        console.error('[Calendar] Create event failed:', error.message);
        return null;
    }
}

/**
 * Get free/busy availability for a time range
 */
export async function getAvailability(
    userId: string,
    startDate: Date,
    endDate: Date,
    slotDuration: number = 30 // minutes
): Promise<TimeSlot[]> {
    const calendar = getCalendarClient(userId);

    if (!calendar) {
        return [];
    }

    try {
        const response = await calendar.freebusy.query({
            requestBody: {
                timeMin: startDate.toISOString(),
                timeMax: endDate.toISOString(),
                items: [{ id: 'primary' }]
            }
        });

        const busySlots = response.data.calendars?.primary?.busy || [];
        const slots: TimeSlot[] = [];

        // Generate slots for the time range
        let current = new Date(startDate);
        while (current < endDate) {
            const slotEnd = new Date(current.getTime() + slotDuration * 60000);

            // Check if slot overlaps with any busy period
            const isBusy = busySlots.some(busy => {
                const busyStart = new Date(busy.start || '');
                const busyEnd = new Date(busy.end || '');
                return current < busyEnd && slotEnd > busyStart;
            });

            slots.push({
                start: new Date(current),
                end: new Date(slotEnd),
                available: !isBusy
            });

            current = slotEnd;
        }

        return slots;
    } catch (error: any) {
        console.error('[Calendar] Get availability failed:', error.message);
        return [];
    }
}

/**
 * Delete an event
 */
export async function deleteEvent(userId: string, eventId: string): Promise<boolean> {
    const calendar = getCalendarClient(userId);

    if (!calendar) {
        return false;
    }

    try {
        await calendar.events.delete({
            calendarId: 'primary',
            eventId
        });
        console.log(`[Calendar] Event deleted: ${eventId}`);
        return true;
    } catch (error: any) {
        console.error('[Calendar] Delete event failed:', error.message);
        return false;
    }
}

/**
 * Update an event
 */
export async function updateEvent(
    userId: string,
    eventId: string,
    updates: Partial<CreateEventParams>
): Promise<CalendarEvent | null> {
    const calendar = getCalendarClient(userId);

    if (!calendar) {
        return null;
    }

    try {
        const eventData: calendar_v3.Schema$Event = {
            summary: updates.title,
            description: updates.description,
            location: updates.location,
            start: updates.startTime ? {
                dateTime: updates.startTime.toISOString(),
                timeZone: 'Asia/Kolkata'
            } : undefined,
            end: updates.endTime ? {
                dateTime: updates.endTime.toISOString(),
                timeZone: 'Asia/Kolkata'
            } : undefined,
            attendees: updates.attendees?.map(email => ({ email }))
        };

        const response = await calendar.events.patch({
            calendarId: 'primary',
            eventId,
            requestBody: eventData
        });

        const event = response.data;
        return {
            id: event.id || '',
            title: event.summary || '',
            description: event.description || '',
            start: new Date(event.start?.dateTime || event.start?.date || ''),
            end: new Date(event.end?.dateTime || event.end?.date || ''),
            location: event.location || '',
            attendees: event.attendees?.map(a => a.email || '') || [],
            meetLink: event.hangoutLink || undefined
        };
    } catch (error: any) {
        console.error('[Calendar] Update event failed:', error.message);
        return null;
    }
}
