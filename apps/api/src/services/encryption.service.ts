import crypto from 'node:crypto';
import dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Algorithm: AES-256-GCM (Authenticated Encryption)
const ALGORITHM = 'aes-256-gcm';

// Key: 32 bytes (256 bits)
// Access the secret key from environment or use a fallback for dev/demo
const SECRET_KEY = process.env.VAULT_SECRET_KEY
    ? Buffer.from(process.env.VAULT_SECRET_KEY, 'hex')
    : crypto.createHash('sha256').update('hushh-demo-secret-key-do-not-use-in-prod').digest();

if (SECRET_KEY.length !== 32) {
    throw new Error(`Invalid secret key length: ${SECRET_KEY.length} bytes. Expected 32 bytes.`);
}

export class EncryptionService {
    /**
     * Encrypt a text string
     */
    encrypt(text: string): string {
        try {
            // IV: 12 bytes (96 bits) for GCM
            const iv = crypto.randomBytes(12);

            const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);

            let encrypted = cipher.update(text, 'utf8', 'hex');
            encrypted += cipher.final('hex');

            const authTag = cipher.getAuthTag();

            // Format: iv:authTag:encrypted
            return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
        } catch (error) {
            console.error('Encryption failed:', error);
            throw new Error('Failed to encrypt data');
        }
    }

    /**
     * Decrypt an encrypted string
     */
    decrypt(encryptedText: string): string {
        try {
            const [ivHex, authTagHex, encryptedHex] = encryptedText.split(':');

            if (!ivHex || !authTagHex || !encryptedHex) {
                throw new Error('Invalid encrypted format');
            }

            const iv = Buffer.from(ivHex, 'hex');
            const authTag = Buffer.from(authTagHex, 'hex');

            const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
            decipher.setAuthTag(authTag);

            let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
            decrypted += decipher.final('utf8');

            return decrypted;
        } catch (error) {
            console.error('Decryption failed:', error);
            // In demo mode, we might encounter manually edited or bad data
            // Return empty string or throw depending on needs
            return '';
        }
    }

    /**
     * Helper to encrypt object properties
     */
    encryptObject<T extends object>(obj: T, fieldsToEncrypt: (keyof T)[]): T {
        const encrypted = { ...obj };

        for (const field of fieldsToEncrypt) {
            const value = encrypted[field];
            if (value && typeof value === 'string') {
                // @ts-ignore
                encrypted[field] = this.encrypt(value);
            } else if (value && typeof value === 'object') {
                // Encrypt whole JSON object as string
                // @ts-ignore
                encrypted[field] = this.encrypt(JSON.stringify(value));
            }
        }

        return encrypted;
    }

    /**
     * Helper to decrypt object properties
     */
    decryptObject<T extends object>(obj: T, fieldsToEncrypt: (keyof T)[]): T {
        const decrypted = { ...obj };

        for (const field of fieldsToEncrypt) {
            const value = decrypted[field];
            if (value && typeof value === 'string' && value.includes(':')) {
                try {
                    const decryptedText = this.decrypt(value);

                    // Try to parse as JSON if it looks like an object/array
                    if (decryptedText.startsWith('{') || decryptedText.startsWith('[')) {
                        try {
                            // @ts-ignore
                            decrypted[field] = JSON.parse(decryptedText);
                        } catch {
                            // @ts-ignore
                            decrypted[field] = decryptedText;
                        }
                    } else {
                        // @ts-ignore
                        decrypted[field] = decryptedText;
                    }
                } catch (e) {
                    console.warn(`Failed to decrypt field ${String(field)}`);
                }
            }
        }

        return decrypted;
    }
}

export const encryptionService = new EncryptionService();
