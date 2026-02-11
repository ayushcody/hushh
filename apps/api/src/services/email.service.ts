/**
 * Email Service - Transaction Receipts
 * Sends email confirmations with VDC proof
 */

import nodemailer from 'nodemailer';
import type { Transaction, PaymentMandate, IntentMandate, CartMandate } from '../../../../packages/ap2';

interface EmailReceipt {
    to: string;
    transaction: Transaction;
    intentMandate: IntentMandate;
    cartMandate: CartMandate;
    paymentMandate: PaymentMandate;
}

/**
 * Initialize email transporter
 */
const createTransporter = () => {
    // For development: Use Ethereal (fake SMTP)
    // For production: Use SendGrid, AWS SES, or similar
    if (process.env.NODE_ENV === 'production') {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASSWORD
            }
        });
    } else {
        // Development mode - logs to console
        return nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            auth: {
                user: process.env.ETHEREAL_USER || 'test@ethereal.email',
                pass: process.env.ETHEREAL_PASS || 'test'
            }
        });
    }
};

/**
 * Generate HTML receipt email
 */
const generateReceiptHTML = (data: EmailReceipt): string => {
    const { transaction, intentMandate, cartMandate, paymentMandate } = data;

    return `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px 20px;
            border-radius: 8px 8px 0 0;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
        }
        .content {
            background: white;
            padding: 30px 20px;
            border: 1px solid #e0e0e0;
        }
        .amount {
            text-align: center;
            font-size: 48px;
            font-weight: bold;
            color: #667eea;
            margin: 20px 0;
        }
        .details {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #e0e0e0;
        }
        .detail-row:last-child {
            border-bottom: none;
        }
        .label {
            font-weight: 600;
            color: #666;
        }
        .value {
            color: #333;
        }
        .vdc-section {
            background: #e8f5e9;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #4caf50;
            margin: 20px 0;
        }
        .vdc-title {
            font-weight: 600;
            color: #2e7d32;
            margin-bottom: 10px;
        }
        .vdc-item {
            font-size: 12px;
            color: #555;
            padding: 4px 0;
            font-family: monospace;
        }
        .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 14px;
            border-radius: 0 0 8px 8px;
            background: #f8f9fa;
        }
        .button {
            display: inline-block;
            padding: 12px 24px;
            background: #667eea;
            color: white;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>✅ Payment Successful</h1>
        <p>Your transaction has been completed</p>
    </div>
    
    <div class="content">
        <div class="amount">
            ₹${transaction.amount.toLocaleString()}
        </div>
        
        <div class="details">
            <div class="detail-row">
                <span class="label">Transaction ID</span>
                <span class="value">${transaction.id}</span>
            </div>
            <div class="detail-row">
                <span class="label">Status</span>
                <span class="value">${transaction.status.toUpperCase()}</span>
            </div>
            <div class="detail-row">
                <span class="label">Date</span>
                <span class="value">${new Date(transaction.timestamp).toLocaleString()}</span>
            </div>
            <div class="detail-row">
                <span class="label">Payment Method</span>
                <span class="value">${transaction.metadata?.paymentMethod || 'UPI'}</span>
            </div>
        </div>
        
        <div class="vdc-section">
            <div class="vdc-title">🔒 Verifiable Credentials (W3C)</div>
            <div class="vdc-item">✓ Intent Mandate: ${intentMandate.issuer}</div>
            <div class="vdc-item">✓ Cart Mandate: ${cartMandate.issuer}</div>
            <div class="vdc-item">✓ Payment Mandate: ${paymentMandate.issuer}</div>
            <p style="font-size: 12px; color: #666; margin-top: 10px;">
                All mandates are cryptographically signed and verifiable on blockchain.
            </p>
        </div>
        
        <center>
            <a href="${process.env.APP_URL || 'http://localhost:3000'}/transactions/${transaction.id}" class="button">
                View Transaction Details
            </a>
        </center>
    </div>
    
    <div class="footer">
        <p>This is an automated receipt from Hushh Agents</p>
        <p>Questions? Contact support@hushh.ai</p>
    </div>
</body>
</html>
    `;
};

/**
 * Send transaction receipt email
 */
export async function sendTransactionReceipt(data: EmailReceipt): Promise<{ success: boolean; messageId?: string }> {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: process.env.SMTP_FROM || '"Hushh Agents" <receipts@hushh.ai>',
            to: data.to,
            subject: `Payment Confirmation - ₹${data.transaction.amount} - ${data.transaction.id}`,
            html: generateReceiptHTML(data),
            text: `
Payment Successful!

Amount: ₹${data.transaction.amount}
Transaction ID: ${data.transaction.id}
Status: ${data.transaction.status}
Date: ${new Date(data.transaction.timestamp).toLocaleString()}

Verifiable Credentials:
- Intent Mandate: ${data.intentMandate.issuer}
- Cart Mandate: ${data.cartMandate.issuer}
- Payment Mandate: ${data.paymentMandate.issuer}

View details: ${process.env.APP_URL}/transactions/${data.transaction.id}

This is an automated receipt from Hushh Agents.
            `.trim()
        };

        const info = await transporter.sendMail(mailOptions);

        console.log('[Email] Receipt sent:', info.messageId);
        if (process.env.NODE_ENV !== 'production') {
            console.log('[Email] Preview URL:', nodemailer.getTestMessageUrl(info));
        }

        return { success: true, messageId: info.messageId };
    } catch (error: any) {
        console.error('[Email] Failed to send receipt:', error);
        return { success: false };
    }
}

/**
 * Send payment preview notification
 */
export async function sendPaymentPreviewNotification(
    to: string,
    previewId: string,
    amount: number,
    expiresAt: Date
): Promise<void> {
    try {
        const transporter = createTransporter();

        const mailOptions = {
            from: process.env.SMTP_FROM || '"Hushh Agents" <notifications@hushh.ai>',
            to,
            subject: `Action Required: Confirm ₹${amount} Payment`,
            html: `
                <h2>Payment Ready for Confirmation</h2>
                <p>Your payment of <strong>₹${amount}</strong> is ready.</p>
                <p>Click below to confirm:</p>
                <a href="${process.env.APP_URL}/confirm/${previewId}" style="display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px;">
                    Confirm Payment
                </a>
                <p style="color: #666; margin-top: 20px;">
                    This preview expires at ${expiresAt.toLocaleString()}
                </p>
            `,
            text: `
Payment Ready for Confirmation

Amount: ₹${amount}
Confirm: ${process.env.APP_URL}/confirm/${previewId}
Expires: ${expiresAt.toLocaleString()}
            `.trim()
        };

        await transporter.sendMail(mailOptions);
        console.log('[Email] Preview notification sent to', to);
    } catch (error: any) {
        console.error('[Email] Failed to send preview notification:', error);
    }
}
