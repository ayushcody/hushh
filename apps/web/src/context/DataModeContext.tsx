import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type DataMode = 'demo' | 'real';

interface ConnectorStatus {
    id: string;
    name: string;
    connected: boolean;
    lastSync?: Date;
    error?: string;
}

interface DataModeContextType {
    mode: DataMode;
    setMode: (mode: DataMode) => void;
    connectors: Record<string, ConnectorStatus>;
    connectService: (serviceId: string) => Promise<void>;
    disconnectService: (serviceId: string) => void;
}

const DataModeContext = createContext<DataModeContextType | undefined>(undefined);

// OAuth configuration for each service
// OAuth configuration for each service
import { FaGoogle, FaSpotify, FaLinkedin, FaInstagram, FaUniversity, FaTwitter } from 'react-icons/fa';

export const OAUTH_CONFIG: Record<string, {
    name: string;
    icon: React.ReactNode;
    authUrl: string;
    scopes: string[];
    docsUrl: string;
}> = {
    google: {
        name: 'Google',
        icon: <FaGoogle className="text-red-500" />,
        authUrl: '/api/auth/google/connect',
        scopes: ['gmail.readonly', 'calendar.readonly'],
        docsUrl: 'https://console.cloud.google.com/'
    },
    spotify: {
        name: 'Spotify',
        icon: <FaSpotify className="text-green-500" />,
        authUrl: '/api/auth/spotify/connect',
        scopes: ['user-read-recently-played', 'user-top-read'],
        docsUrl: 'https://developer.spotify.com/dashboard'
    },
    linkedin: {
        name: 'LinkedIn',
        icon: <FaLinkedin className="text-blue-600" />,
        authUrl: '/api/auth/linkedin/connect',
        scopes: ['r_liteprofile', 'r_emailaddress'],
        docsUrl: 'https://www.linkedin.com/developers/'
    },
    instagram: {
        name: 'Instagram',
        icon: <FaInstagram className="text-pink-500" />,
        authUrl: '/api/auth/instagram/connect',
        scopes: ['user_profile', 'user_media'],
        docsUrl: 'https://developers.facebook.com/'
    },
    plaid: {
        name: 'Bank (Plaid)',
        icon: <FaUniversity className="text-slate-400" />,
        authUrl: '/api/auth/plaid/connect',
        scopes: ['transactions', 'accounts'],
        docsUrl: 'https://dashboard.plaid.com/'
    },
    twitter: {
        name: 'Twitter/X',
        icon: <FaTwitter className="text-sky-500" />,
        authUrl: '/api/auth/twitter/connect',
        scopes: ['tweet.read', 'users.read'],
        docsUrl: 'https://developer.twitter.com/'
    },
    salesforce: {
        name: 'Salesforce',
        icon: <span className="text-blue-500 font-bold">☁️</span>,
        authUrl: '/api/auth/salesforce/connect',
        scopes: ['api', 'id', 'web', 'refresh_token'],
        docsUrl: 'https://help.salesforce.com/s/articleView?id=sf.remoteaccess_oauth_web_server_flow.htm'
    },
    hubspot: {
        name: 'HubSpot',
        icon: <span className="text-orange-600 font-bold">🟠</span>,
        authUrl: '/api/auth/hubspot/connect',
        scopes: ['crm.objects.contacts.read', 'crm.objects.companies.read', 'crm.objects.deals.read'],
        docsUrl: 'https://developers.hubspot.com/docs/api/oauth/tokens'
    },
    microsoft: {
        name: 'Microsoft 365',
        icon: <span className="text-orange-500 font-bold">OFFICE</span>,
        authUrl: '/api/auth/microsoft/connect',
        scopes: ['User.Read', 'Mail.Read', 'Calendars.Read'],
        docsUrl: 'https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app'
    }
};

export function DataModeProvider({ children }: { children: ReactNode }) {
    const [mode, setModeState] = useState<DataMode>(() => {
        const saved = localStorage.getItem('hushh_data_mode');
        return (saved as DataMode) || 'demo';
    });

    const [connectors, setConnectors] = useState<Record<string, ConnectorStatus>>(() => {
        const saved = localStorage.getItem('hushh_connectors');
        return saved ? JSON.parse(saved) : {};
    });

    // Persist mode to localStorage
    useEffect(() => {
        localStorage.setItem('hushh_data_mode', mode);
    }, [mode]);

    // Persist connectors to localStorage
    useEffect(() => {
        localStorage.setItem('hushh_connectors', JSON.stringify(connectors));
    }, [connectors]);

    const setMode = (newMode: DataMode) => {
        setModeState(newMode);
    };

    const connectService = async (serviceId: string) => {
        const config = OAUTH_CONFIG[serviceId];
        if (!config) return;

        // In real mode, this would redirect to OAuth flow
        // For now, simulate connection for demo purposes
        if (mode === 'demo') {
            // Simulate successful connection in demo mode
            setConnectors(prev => ({
                ...prev,
                [serviceId]: {
                    id: serviceId,
                    name: config.name,
                    connected: true,
                    lastSync: new Date()
                }
            }));
            return;
        }

        // Real mode - would redirect to OAuth
        // window.location.href = config.authUrl;

        // For now, show instructions
        alert(`To connect ${config.name} in Real Mode:\n\n1. Get API credentials from:\n${config.docsUrl}\n\n2. Add credentials to .env.local\n\n3. Restart the server`);
    };

    const disconnectService = (serviceId: string) => {
        setConnectors(prev => {
            const updated = { ...prev };
            if (updated[serviceId]) {
                updated[serviceId] = {
                    ...updated[serviceId],
                    connected: false,
                    lastSync: undefined
                };
            }
            return updated;
        });
    };

    return (
        <DataModeContext.Provider value={{ mode, setMode, connectors, connectService, disconnectService }}>
            {children}
        </DataModeContext.Provider>
    );
}

export function useDataMode() {
    const context = useContext(DataModeContext);
    if (!context) {
        throw new Error('useDataMode must be used within DataModeProvider');
    }
    return context;
}
