import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Go up from src/services -> src -> api root -> data
const DATA_FILE = path.join(__dirname, '../../data', 'users.json');

export interface UserAddress {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
}

export interface UserProfile {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    phone?: string;
    address?: UserAddress;
    connectedAccounts?: {
        google?: any;
        salesforce?: any;
        microsoft?: any;
        [key: string]: any;
    };
    createdAt: string;
}

import { encryptionService } from './encryption.service';

export class UserService {
    private async readUsers(): Promise<UserProfile[]> {
        try {
            console.log('Reading users from:', DATA_FILE);
            const data = await fs.readFile(DATA_FILE, 'utf-8');
            const users = JSON.parse(data);

            // Decrypt sensitive fields
            return users.map((user: UserProfile) =>
                encryptionService.decryptObject(user, ['phone', 'address', 'connectedAccounts'])
            );
        } catch (error) {
            console.error('Error reading users:', error);
            // If file doesn't exist, return empty array
            return [];
        }
    }

    private async writeUsers(users: UserProfile[]): Promise<void> {
        // Encrypt sensitive fields before writing
        const encryptedUsers = users.map(user =>
            encryptionService.encryptObject(user, ['phone', 'address', 'connectedAccounts'])
        );

        await fs.writeFile(DATA_FILE, JSON.stringify(encryptedUsers, null, 2), 'utf-8');
    }

    async getUserById(userId: string): Promise<UserProfile | undefined> {
        const users = await this.readUsers();
        return users.find(user => user.id === userId);
    }

    async updateUser(userId: string, updates: Partial<UserProfile>): Promise<UserProfile | null> {
        const users = await this.readUsers();
        const index = users.findIndex(user => user.id === userId);

        if (index === -1) return null;

        // Merge updates
        const updatedUser = { ...users[index], ...updates };
        users[index] = updatedUser;

        await this.writeUsers(users);
        return updatedUser;
    }
}


export const userService = new UserService();
