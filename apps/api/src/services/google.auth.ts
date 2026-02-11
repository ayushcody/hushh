import { google } from 'googleapis';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/auth/google/callback';

export class GoogleAuthService {
    private oauth2Client;

    constructor() {
        if (!CLIENT_ID || !CLIENT_SECRET) {
            console.warn('[GoogleAuth] Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET');
        }

        this.oauth2Client = new google.auth.OAuth2(
            CLIENT_ID,
            CLIENT_SECRET,
            REDIRECT_URI
        );
    }

    /**
     * Generate the URL to redirect the user to for Google login
     */
    getAuthUrl(scopes: string[] = ['email', 'profile']): string {
        return this.oauth2Client.generateAuthUrl({
            access_type: 'offline', // Get refresh token
            scope: scopes,
            include_granted_scopes: true,
            prompt: 'consent', // Force consent prompt to ensure we get refresh token
        });
    }

    /**
     * Exchange the authorization code for access/refresh tokens
     */
    async getTokens(code: string) {
        const { tokens } = await this.oauth2Client.getToken(code);
        return tokens;
    }

    /**
     * Set credentials for subsequent requests
     */
    setCredentials(tokens: any) {
        this.oauth2Client.setCredentials(tokens);
    }

    /**
     * Get user profile info
     */
    async getUserProfile(tokens?: any) {
        if (tokens) {
            this.setCredentials(tokens);
        }

        const oauth2 = google.oauth2({
            auth: this.oauth2Client,
            version: 'v2',
        });

        const { data } = await oauth2.userinfo.get();
        return data;
    }

    /**
     * Get the configured redirect URI
     */
    getRedirectUri() {
        return REDIRECT_URI;
    }
}

// Singleton instance
export const googleAuthService = new GoogleAuthService();
