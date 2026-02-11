/**
 * Supabase Client Configuration
 * Initialize with env vars or fallback to localStorage-only mode
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Access Vite env vars (need to cast for TypeScript)
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;

// Check if Supabase is configured
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Create client only if configured
export const supabase: SupabaseClient | null = isSupabaseConfigured
    ? createClient(supabaseUrl!, supabaseAnonKey!)
    : null;

// Log connection status
if (isSupabaseConfigured) {
    console.log('[Supabase] Connected to:', supabaseUrl);
} else {
    console.warn('[Supabase] Not configured - using localStorage fallback');
    console.warn('[Supabase] Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local');
}

export default supabase;
