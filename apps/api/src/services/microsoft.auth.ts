import * as msal from '@azure/msal-node';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const CLIENT_ID = process.env.MICROSOFT_CLIENT_ID;
const CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET;
const REDIRECT_URI = process.env.MICROSOFT_REDIRECT_URI || 'http://localhost:3001/api/auth/microsoft/callback';
const TENANT_ID = process.env.MICROSOFT_TENANT_ID || 'common'; // 'common' for multi-tenant apps

export class MicrosoftAuthService {
    private cca: msal.ConfidentialClientApplication;

    constructor() {
        if (!CLIENT_ID || !CLIENT_SECRET) {
            console.warn('[MicrosoftAuth] Missing MICROSOFT_CLIENT_ID or MICROSOFT_CLIENT_SECRET');
        }

        const config: msal.Configuration = {
            auth: {
                clientId: CLIENT_ID || '',
                clientSecret: CLIENT_SECRET || '',
                authority: `https://login.microsoftonline.com/${TENANT_ID}`,
            }
        };

        this.cca = new msal.ConfidentialClientApplication(config);
    }

    /**
     * Generate the URL to redirect the user to for Microsoft login
     */
    async getAuthUrl(scopes: string[] = ['user.read', 'mail.read', 'calendars.read']): Promise<string> {
        const authCodeUrlParameters = {
            scopes: scopes,
            redirectUri: REDIRECT_URI,
        };

        try {
            return await this.cca.getAuthCodeUrl(authCodeUrlParameters);
        } catch (error) {
            console.error('[MicrosoftAuth] Error generating auth url:', error);
            throw new Error('Failed to generate Microsoft auth URL');
        }
    }

    /**
     * Exchange the authorization code for access/refresh tokens
     */
    async acquireTokenByCode(code: string, scopes: string[] = ['user.read', 'mail.read', 'calendars.read']) {
        const tokenRequest = {
            code: code,
            scopes: scopes,
            redirectUri: REDIRECT_URI,
        };

        try {
            const response = await this.cca.acquireTokenByCode(tokenRequest);
            return response;
        } catch (error) {
            console.error('[MicrosoftAuth] Error acquiring token:', error);
            throw error;
        }
    }
}

// Singleton instance
export const microsoftAuthService = new MicrosoftAuthService();
