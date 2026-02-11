/**
 * Voice Service
 * Handles voice confirmation for HITL payment flow
 */

export interface VoiceCommand {
    command: string;
    confidence: number;
    intent: 'confirm' | 'cancel' | 'unknown';
}

/**
 * Parse voice command for payment confirmation
 */
export function parseVoiceCommand(transcript: string): VoiceCommand {
    const normalized = transcript.toLowerCase().trim();

    // Confirmation patterns
    const confirmPatterns = [
        'confirm',
        'yes',
        'do it',
        'proceed',
        'go ahead',
        'approve',
        'ok',
        'okay',
        'sure',
        'confirm payment'
    ];

    // Cancellation patterns
    const cancelPatterns = [
        'cancel',
        'no',
        'stop',
        'don\'t',
        'abort',
        'reject',
        'nevermind',
        'never mind'
    ];

    // Check confirmation
    for (const pattern of confirmPatterns) {
        if (normalized.includes(pattern)) {
            return {
                command: transcript,
                confidence: 0.9,
                intent: 'confirm'
            };
        }
    }

    // Check cancellation
    for (const pattern of cancelPatterns) {
        if (normalized.includes(pattern)) {
            return {
                command: transcript,
                confidence: 0.9,
                intent: 'cancel'
            };
        }
    }

    return {
        command: transcript,
        confidence: 0.0,
        intent: 'unknown'
    };
}

/**
 * Voice confirmation handler
 */
export async function handleVoiceConfirmation(
    transcript: string,
    previewId: string
): Promise<{ success: boolean; message: string }> {
    const command = parseVoiceCommand(transcript);

    if (command.intent === 'confirm') {
        return {
            success: true,
            message: 'Payment confirmed via voice. Processing...'
        };
    } else if (command.intent === 'cancel') {
        return {
            success: false,
            message: 'Payment cancelled as requested.'
        };
    } else {
        return {
            success: false,
            message: 'Command not recognized. Please say "confirm" or "cancel".'
        };
    }
}

/**
 * Generate voice prompts for payment states
 */
export function generateVoicePrompt(state: 'preview' | 'processing' | 'complete' | 'failed', data?: any): string {
    switch (state) {
        case 'preview':
            return `I've prepared a payment of ${data.amount} rupees for ${data.description}. Kai has approved. Say "confirm" to proceed, or "cancel" to stop.`;

        case 'processing':
            return `Processing your payment of ${data.amount} rupees. Please wait...`;

        case 'complete':
            return `Payment complete! Your ${data.description} has been booked. Transaction ID is ${data.transactionId}. You can say "details" to hear more.`;

        case 'failed':
            return `Payment failed. ${data.error}. Would you like to try again?`;

        default:
            return 'Voice command not recognized.';
    }
}
