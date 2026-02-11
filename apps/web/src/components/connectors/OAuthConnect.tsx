import React from 'react';
import { API_BASE_URL } from '../../config/api';
import { useDataMode } from '../../context/DataModeContext';

interface OAuthConnectProps {
    serviceId: string;
    authUrl: string;
    onSuccess?: () => void;
}

export default function OAuthConnect({ serviceId, authUrl, onSuccess }: OAuthConnectProps) {
    const { mode, connectService } = useDataMode();

    const handleConnect = () => {
        if (mode === 'demo') {
            connectService(serviceId);
        } else {
            // Real mode: Redirect to backend auth endpoint
            // The backend will handle the redirect to the provider
            // OR return an error/instruction if keys are missing
            window.location.href = `${API_BASE_URL}${authUrl}`;
        }
    };

    return (
        <button
            onClick={handleConnect}
            className={`px-4 py-2 rounded-lg transition text-sm font-medium ${mode === 'demo'
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-text-primary'
                    : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
                }`}
        >
            {mode === 'demo' ? 'Connect (Demo)' : 'Connect (Real)'}
        </button>
    );
}
