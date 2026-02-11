import React, { useEffect, useState } from 'react';
import { apiUrl } from '../../config/api';
import { usePlaidLink, PlaidLinkOptions, PlaidLinkOnSuccess } from 'react-plaid-link';
import { useDataMode } from '../../context/DataModeContext';

interface PlaidConnectProps {
    onSuccess?: () => void;
}

export default function PlaidConnect({ onSuccess }: PlaidConnectProps) {
    const [token, setToken] = useState<string | null>(null);
    const { mode, connectService } = useDataMode();
    const [loading, setLoading] = useState(false);

    // 1. Fetch Link Token from Backend
    useEffect(() => {
        // Only fetch if in "real" mode and not already connected?
        // Actually for Plaid Link we always need a token to open the modal

        const createLinkToken = async () => {
            if (mode !== 'real') return;

            try {
                const response = await fetch(apiUrl('/api/auth/plaid/create_link_token'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: 'demo_user_123' }) // Replace with actual user ID
                });
                const data = await response.json();
                setToken(data.link_token);
            } catch (err) {
                console.error('Error creating Plaid Link Token:', err);
            }
        };

        createLinkToken();
    }, [mode]);

    const onPlaidSuccess: PlaidLinkOnSuccess = async (public_token, metadata) => {
        setLoading(true);
        try {
            // Send public_token to backend to exchange for access_token
            await fetch(apiUrl('/api/auth/plaid/exchange_public_token'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ public_token }),
            });

            // Notify context
            // In a real app we'd verify connection status from backend
            // Here we manually trigger the context update for UI
            // But context update expects serviceId
            // We can perhaps add a specific method or just reload?
            // For now, let's just alert success

            alert('Bank linked successfully!');
            if (onSuccess) onSuccess();

        } catch (err) {
            console.error('Error exchanging token:', err);
            alert('Failed to link bank account');
        } finally {
            setLoading(false);
        }
    };

    const config: PlaidLinkOptions = {
        token: token,
        onSuccess: onPlaidSuccess,
    };

    const { open, ready } = usePlaidLink(config);

    const handleConnect = () => {
        if (mode === 'demo') {
            connectService('plaid'); // Use demo mock connection
        } else {
            if (ready) {
                open();
            } else {
                if (!token) alert('Initializing secure connection... please wait or check console if API keys are missing.');
            }
        }
    };

    return (
        <button
            onClick={handleConnect}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={mode === 'real' && !ready}
        >
            {loading ? 'Connecting...' : (mode === 'demo' ? 'Connect (Demo)' : 'Connect Bank (Real)')}
        </button>
    );
}
