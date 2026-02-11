import { apiUrl } from '../config/api';

export async function runAgent(message: string) {
    const res = await fetch(apiUrl('/api/agent/run'), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-user-id': 'user_demo' // Explicitly claiming identity for PoC
        },
        body: JSON.stringify({ message }),
    });

    if (!res.ok) {
        throw new Error(`API error: ${res.statusText}`);
    }

    return res.json();
}
