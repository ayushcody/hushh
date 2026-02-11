/**
 * Calendar Routes - Google Calendar OAuth + Event Management
 */

import { Router, Request, Response } from 'express';
import * as calendarService from '../services/google-calendar.service';
import * as calendlyService from '../services/calendly.service';

const router = Router();

/**
 * GET /api/calendar/status
 * Check if calendar services are configured
 */
router.get('/status', (req: Request, res: Response) => {
    res.json({
        googleCalendar: {
            configured: calendarService.isConfigured(),
            message: calendarService.isConfigured()
                ? 'Google Calendar is ready for OAuth'
                : 'Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env'
        },
        calendly: {
            configured: calendlyService.isConfigured(),
            message: calendlyService.isConfigured()
                ? 'Calendly is connected'
                : 'Add CALENDLY_ACCESS_TOKEN to .env'
        }
    });
});

/**
 * GET /api/calendar/auth
 * Start Google OAuth flow
 */
router.get('/auth', (req: Request, res: Response) => {
    const userId = (req.query.userId as string) || 'demo_user';

    if (!calendarService.isConfigured()) {
        return res.status(503).json({
            error: 'Google Calendar not configured',
            message: 'Please add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your .env file'
        });
    }

    const authUrl = calendarService.getAuthUrl(userId);
    res.redirect(authUrl);
});

/**
 * GET /api/calendar/callback
 * Handle OAuth callback from Google
 */
router.get('/callback', async (req: Request, res: Response) => {
    const { code, state: userId } = req.query;

    if (!code || typeof code !== 'string') {
        return res.status(400).send('Authorization code missing');
    }

    const success = await calendarService.getTokensFromCode(code, userId as string || 'demo_user');

    if (success) {
        // Redirect back to the app with success message
        res.redirect('/finance?calendar=connected');
    } else {
        res.status(500).send('Failed to complete authorization. Please try again.');
    }
});

/**
 * GET /api/calendar/events
 * List upcoming calendar events
 */
router.get('/events', async (req: Request, res: Response) => {
    const userId = (req.query.userId as string) || 'demo_user';
    const maxResults = parseInt(req.query.max as string) || 10;

    if (!calendarService.isUserAuthenticated(userId)) {
        return res.status(401).json({
            error: 'Not authenticated',
            message: 'Please complete OAuth flow first',
            authUrl: `/api/calendar/auth?userId=${userId}`
        });
    }

    try {
        const events = await calendarService.listEvents(userId, new Date(), undefined, maxResults);
        res.json({ events, count: events.length });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/calendar/events
 * Create a new calendar event
 */
router.post('/events', async (req: Request, res: Response) => {
    const { userId = 'demo_user', title, description, startTime, endTime, location, attendees, addMeetLink } = req.body;

    if (!calendarService.isUserAuthenticated(userId)) {
        return res.status(401).json({
            error: 'Not authenticated',
            authUrl: `/api/calendar/auth?userId=${userId}`
        });
    }

    if (!title || !startTime || !endTime) {
        return res.status(400).json({ error: 'title, startTime, and endTime are required' });
    }

    try {
        const event = await calendarService.createEvent(userId, {
            title,
            description,
            startTime: new Date(startTime),
            endTime: new Date(endTime),
            location,
            attendees,
            addMeetLink
        });

        if (event) {
            res.json({
                success: true,
                event,
                message: `✅ Meeting "${title}" scheduled!`
            });
        } else {
            res.status(500).json({ error: 'Failed to create event' });
        }
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/calendar/availability
 * Get free/busy slots
 */
router.get('/availability', async (req: Request, res: Response) => {
    const userId = (req.query.userId as string) || 'demo_user';
    const startDate = req.query.start ? new Date(req.query.start as string) : new Date();
    const endDate = req.query.end
        ? new Date(req.query.end as string)
        : new Date(startDate.getTime() + 24 * 60 * 60 * 1000); // Default: next 24 hours
    const slotDuration = parseInt(req.query.duration as string) || 30;

    if (!calendarService.isUserAuthenticated(userId)) {
        return res.status(401).json({
            error: 'Not authenticated',
            authUrl: `/api/calendar/auth?userId=${userId}`
        });
    }

    try {
        const slots = await calendarService.getAvailability(userId, startDate, endDate, slotDuration);
        const freeSlots = slots.filter(s => s.available);

        res.json({
            slots,
            freeSlots,
            summary: `${freeSlots.length} available slots out of ${slots.length}`
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// ============ CALENDLY ROUTES ============

/**
 * GET /api/calendar/calendly/event-types
 * List Calendly event types (meeting types)
 */
router.get('/calendly/event-types', async (req: Request, res: Response) => {
    if (!calendlyService.isConfigured()) {
        return res.status(503).json({
            error: 'Calendly not configured',
            message: 'Add CALENDLY_ACCESS_TOKEN to .env'
        });
    }

    try {
        const eventTypes = await calendlyService.getEventTypes();
        res.json({ eventTypes });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/calendar/calendly/scheduling-link
 * Get a scheduling link
 */
router.get('/calendly/scheduling-link', async (req: Request, res: Response) => {
    if (!calendlyService.isConfigured()) {
        return res.status(503).json({
            error: 'Calendly not configured'
        });
    }

    try {
        const link = await calendlyService.getQuickSchedulingLink();

        if (link) {
            res.json({
                success: true,
                schedulingUrl: link.url,
                eventType: link.name,
                message: `📅 Book a meeting: ${link.name}`
            });
        } else {
            res.status(404).json({ error: 'No active event types found in Calendly' });
        }
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/calendar/calendly/scheduled-events
 * List scheduled Calendly events
 */
router.get('/calendly/scheduled-events', async (req: Request, res: Response) => {
    if (!calendlyService.isConfigured()) {
        return res.status(503).json({ error: 'Calendly not configured' });
    }

    try {
        const startTime = req.query.start ? new Date(req.query.start as string) : undefined;
        const endTime = req.query.end ? new Date(req.query.end as string) : undefined;

        const events = await calendlyService.getScheduledEvents(startTime, endTime);
        res.json({ events, count: events.length });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
