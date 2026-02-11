import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import dotenv from 'dotenv';
import { resolve } from 'path';

// Load environment variables
const cwd = process.cwd();
const basePath = cwd.endsWith('apps/api') ? cwd : resolve(cwd, 'apps/api');
dotenv.config({ path: resolve(cwd, '.env.local') });
dotenv.config({ path: resolve(basePath, '.env') });

const envUrl = process.env.DATABASE_URL;
const isValidEnvUrl = envUrl && envUrl !== 'undefined' && envUrl !== 'null' && envUrl !== '';
const resolvedUrl = isValidEnvUrl ?
    (envUrl!.startsWith('file:') ? `file:${resolve(basePath, envUrl!.replace('file:', '').replace(/^\.\//, ''))}` : envUrl!) :
    `file:${resolve(basePath, 'dev.db')}`;

process.env.DATABASE_URL = resolvedUrl;

const globalForPrisma = global as unknown as { prisma: PrismaClient };

// Correct way for Prisma 7: pass Config, not Client
const adapter = new PrismaLibSql({
    url: resolvedUrl,
    authToken: process.env.LIB_SQL_AUTH_TOKEN
});

console.log('[DB] Prisma Client initializing with adapter (using config)...');
export const prisma = globalForPrisma.prisma || new PrismaClient({
    adapter: adapter as any
});

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
