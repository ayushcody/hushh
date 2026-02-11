import jsforce from 'jsforce';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const CLIENT_ID = process.env.SALESFORCE_CLIENT_ID;
const CLIENT_SECRET = process.env.SALESFORCE_CLIENT_SECRET;
const REDIRECT_URI = process.env.SALESFORCE_REDIRECT_URI || 'http://localhost:3001/api/auth/salesforce/callback';
const LOGIN_URL = process.env.SALESFORCE_LOGIN_URL || 'https://login.salesforce.com';

export class SalesforceAuthService {
    private oauth2;

    constructor() {
        if (!CLIENT_ID || !CLIENT_SECRET) {
            console.warn('[SalesforceAuth] Missing SALESFORCE_CLIENT_ID or SALESFORCE_CLIENT_SECRET');
        }

        this.oauth2 = new jsforce.OAuth2({
            clientId: CLIENT_ID,
            clientSecret: CLIENT_SECRET,
            redirectUri: REDIRECT_URI,
            loginUrl: LOGIN_URL
        });
    }

    /**
     * Generate the URL to redirect the user to for Salesforce login
     */
    getAuthUrl(): string {
        return this.oauth2.getAuthorizationUrl({
            scope: 'api id web refresh_token',
        });
    }

    /**
     * Exchange the authorization code for access/refresh tokens
     */
    async authorize(code: string) {
        const conn = new jsforce.Connection({ oauth2: this.oauth2 });
        const userInfo = await conn.authorize(code);

        return {
            accessToken: conn.accessToken,
            refreshToken: conn.refreshToken,
            instanceUrl: conn.instanceUrl,
            userId: userInfo.id,
            orgId: userInfo.organizationId,
        };
    }

    /**
     * Get a connection using stored tokens
     */
    getConnection(params: { accessToken: string; instanceUrl: string; refreshToken?: string }) {
        return new jsforce.Connection({
            oauth2: this.oauth2,
            accessToken: params.accessToken,
            instanceUrl: params.instanceUrl,
            refreshToken: params.refreshToken,
        });
    }
}

// Singleton instance
export const salesforceAuthService = new SalesforceAuthService();
