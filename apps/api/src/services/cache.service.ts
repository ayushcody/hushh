type CacheEntry<T> = {
    value: T;
    expiresAt: number;
};

const cache = new Map<string, CacheEntry<any>>();

function nowMs() {
    return Date.now();
}

function isExpired(entry: CacheEntry<any>) {
    return entry.expiresAt <= nowMs();
}

export function cacheGet<T>(key: string): T | null {
    const entry = cache.get(key);
    if (!entry) return null;
    if (isExpired(entry)) {
        cache.delete(key);
        return null;
    }
    return entry.value as T;
}

export function cacheSet<T>(key: string, value: T, ttlMs: number) {
    cache.set(key, { value, expiresAt: nowMs() + ttlMs });
}

export async function cacheGetOrSet<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
    const cached = cacheGet<T>(key);
    if (cached !== null) return cached;
    const value = await loader();
    cacheSet(key, value, ttlMs);
    return value;
}

export function cacheDelete(key: string) {
    cache.delete(key);
}

export function cacheDeleteByPrefix(prefix: string) {
    for (const key of cache.keys()) {
        if (key.startsWith(prefix)) {
            cache.delete(key);
        }
    }
}
