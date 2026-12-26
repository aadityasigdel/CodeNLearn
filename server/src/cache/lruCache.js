// Zero-dependency bounded LRU cache with per-entry TTL and atomic integer counters.
// Preserves O(1) get/set/delete using JavaScript Map insertion ordering.

export class LruCache {
    constructor({ maxEntries = 1000, defaultTtlMs = 30_000, now = () => Date.now() } = {}) {
        this.maxEntries = Math.max(1, maxEntries);
        this.defaultTtlMs = Math.max(1, defaultTtlMs);
        this.now = now;
        this.store = new Map();
        this.stats = { hits: 0, misses: 0, sets: 0, evictions: 0 };
    }

    #readEntry(key) {
        const entry = this.store.get(key);
        if (!entry) return null;
        if (entry.expiresAt !== null && entry.expiresAt <= this.now()) {
            this.store.delete(key);
            return null;
        }
        // Promote recently accessed entry to MRU tail.
        this.store.delete(key);
        this.store.set(key, entry);
        return entry;
    }

    get(key) {
        const entry = this.#readEntry(key);
        if (!entry) {
            this.stats.misses += 1;
            return undefined;
        }
        this.stats.hits += 1;
        return entry.value;
    }

    set(key, value, ttlMs = this.defaultTtlMs) {
        if (this.store.has(key)) {
            this.store.delete(key);
        } else if (this.store.size >= this.maxEntries) {
            const oldestKey = this.store.keys().next().value;
            if (oldestKey !== undefined) {
                this.store.delete(oldestKey);
                this.stats.evictions += 1;
            }
        }
        const expiresAt = ttlMs === null ? null : this.now() + Math.max(1, ttlMs);
        this.store.set(key, { value, expiresAt });
        this.stats.sets += 1;
        return value;
    }

    del(key) {
        return this.store.delete(key);
    }

    delByPrefix(prefix) {
        let removed = 0;
        for (const key of this.store.keys()) {
            if (key.startsWith(prefix)) {
                this.store.delete(key);
                removed += 1;
            }
        }
        return removed;
    }

    incrWithWindow(key, windowMs) {
        const entry = this.#readEntry(key);
        const now = this.now();
        if (!entry) {
            const expiresAt = now + Math.max(1, windowMs);
            this.store.set(key, { value: 1, expiresAt });
            return { count: 1, resetTime: new Date(expiresAt), remainingMs: windowMs };
        }
        const nextCount = (Number(entry.value) || 0) + 1;
        entry.value = nextCount;
        const remainingMs = entry.expiresAt === null ? windowMs : Math.max(0, entry.expiresAt - now);
        return {
            count: nextCount,
            resetTime: entry.expiresAt === null ? undefined : new Date(entry.expiresAt),
            remainingMs,
        };
    }

    decr(key) {
        const entry = this.#readEntry(key);
        if (!entry) return;
        const next = Math.max(0, (Number(entry.value) || 0) - 1);
        entry.value = next;
    }

    incrCounter(key) {
        const entry = this.#readEntry(key);
        const next = entry ? (Number(entry.value) || 0) + 1 : 2;
        this.set(key, next, null);
        return next;
    }

    clear() {
        this.store.clear();
    }

    getStats() {
        return {
            ...this.stats,
            size: this.store.size,
            maxEntries: this.maxEntries,
        };
    }
}
