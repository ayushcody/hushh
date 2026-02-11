import express from 'express';
import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid';

import { googleAuthService } from '../services/google.auth';
import { salesforceAuthService } from '../services/salesforce.auth';
import { userService } from '../services/user.service';

const router = express.Router();

// Service configurations
const SERVICES = ['google', 'spotify', 'linkedin', 'instagram', 'plaid', 'twitter', 'salesforce'];

// 1. Connect Route - Initiates OAuth flow
router.get('/:service/connect', (req, res) => {
    const { service } = req.params;

    if (!SERVICES.includes(service)) {
        return res.status(400).json({ error: 'Invalid service' });
    }

    // Handle Google
    if (service === 'google') {
        const url = googleAuthService.getAuthUrl();
        return res.redirect(url);
    }

    // Handle Salesforce
    if (service === 'salesforce') {
        const url = salesforceAuthService.getAuthUrl();
        return res.redirect(url);
    }

    // ... handle other services similarly or mock them for now ...
    const hasCredentials = process.env[`${service.toUpperCase()}_CLIENT_ID`];

    if (hasCredentials) {
        res.status(501).json({ message: `Real connection for ${service} not yet implemented on backend.` });
    } else {
        res.status(400).json({
            error: 'Missing Credentials',
            message: `Please add ${service.toUpperCase()}_CLIENT_ID and secret to .env`
        });
    }
});

// 2. Callback Route - Handles OAuth redirect
router.get('/:service/callback', async (req, res) => {
    const { service } = req.params;
    const { code } = req.query;

    if (!code) {
        return res.redirect(`http://localhost:3000/profile?error=no_code`);
    }

    try {
        if (service === 'google') {
            const tokens = await googleAuthService.getTokens(code as string);
            const userProfile = await googleAuthService.getUserProfile(tokens);

            await userService.updateUser('user_demo', {
                connectedAccounts: {
                    google: {
                        tokens,
                        profile: userProfile,
                        connectedAt: new Date().toISOString()
                    }
                }
            });

            return res.redirect('http://localhost:3000/profile?success=google_connected');
        }

        if (service === 'salesforce') {
            const tokens = await salesforceAuthService.authorize(code as string);

            // Note: Tokens will be encrypted when written to disk by userService
            await userService.updateUser('user_demo', {
                connectedAccounts: {
                    salesforce: {
                        tokens,
                        connectedAt: new Date().toISOString()
                    }
                }
            });

            return res.redirect('http://localhost:3000/profile?success=salesforce_connected');
        }

        res.redirect('http://localhost:3000/profile?error=service_not_supported');
    } catch (error) {
        console.error(`Auth error for ${service}:`, error);
        res.redirect(`http://localhost:3000/profile?error=auth_failed`);
    }
});


// 3. Plaid: Create Link Token
router.post('/plaid/create_link_token', async (req, res) => {
    try {
        const { userId } = req.body;

        // Ensure we have Plaid credentials
        if (!process.env.PLAID_CLIENT_ID || !process.env.PLAID_SECRET) {
            return res.status(400).json({
                error: 'Missing Plaid Config',
                message: 'PLAID_CLIENT_ID and PLAID_SECRET must be set in .env'
            });
        }

        const plaidClient = new PlaidApi(new Configuration({
            basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
            baseOptions: {
                headers: {
                    'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
                    'PLAID-SECRET': process.env.PLAID_SECRET,
                },
            },
        }));

        const response = await plaidClient.linkTokenCreate({
            user: { client_user_id: userId || 'user_good' },
            client_name: 'Hushh Agent',
            products: [Products.Transactions, Products.Auth],
            country_codes: [CountryCode.Us],
            language: 'en',
        });

        res.json(response.data);
    } catch (error: any) {
        console.error('Plaid Create Link Token Error:', error.response?.data || error.message);
        res.status(500).json({ error: error.message });
    }
});

// 4. Plaid: Exchange Public Token
router.post('/plaid/exchange_public_token', async (req, res) => {
    try {
        const { public_token } = req.body;

        const plaidClient = new PlaidApi(new Configuration({
            basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
            baseOptions: {
                headers: {
                    'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
                    'PLAID-SECRET': process.env.PLAID_SECRET,
                },
            },
        }));

        const response = await plaidClient.itemPublicTokenExchange({
            public_token,
        });

        const accessToken = response.data.access_token;
        const itemId = response.data.item_id;

        // In a real app, save these to the DB associated with the user
        console.log('Plaid Access Token:', accessToken);
        console.log('Plaid Item ID:', itemId);

        res.json({ public_token_exchange: 'complete', item_id: itemId });
    } catch (error: any) {
        console.error('Plaid Exchange Token Error:', error.response?.data || error.message);
        res.status(500).json({ error: error.message });
    }
});

export default router;
