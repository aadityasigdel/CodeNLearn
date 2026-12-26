import { LruCache } from "./lruCache.js";
import { RedisClient } from "./redisClient.js";

// Unified cache + single-flight stampede protection service.
// Default mode uses a bounded in-memory LRU cache. When `redisUrl` is supplied, uses Redis as
// the shared backing store while failing open to the local LRU/database on transient Redis errors.

export function createCacheService({
    redisUrl,
    maxEntries = 1000,
    defaultTtlMs = 30_000,
    keyPrefix = "cnl:",
    logger,
} = {}) {
    const memory = new LruCache({ maxEntries, defaultTtlMs });
    const redis = redisUrl ? new RedisClient(redisUrl, { logger }) : null;
    const inFlight = new Map();
    const counters = { singleFlightCoalesced: 0, redisErrors: 0 };

    function fullKey(key) {
        return `${keyPrefix}${key}`;
    }

    async function getJson(key) {
        const namespaced = fullKey(key);
        if (redis) {
            try {
                const raw = await redis.get(namespaced);
                if (raw !== null) {
                    memory.stats.hits += 1;
                    return JSON.parse(raw);
                }
                memory.stats.misses += 1;
                return undefined;
            } catch (err) {
                counters.redisErrors += 1;
                logger?.warn({ err: err.message, key: namespaced }, "Redis GET failed; falling back to local LRU");
            }
        }
        return memory.get(namespaced);
    }

    async function setJson(key, value, ttlMs = defaultTtlMs) {
        const namespaced = fullKey(key);
        memory.set(namespaced, value, ttlMs);
        if (redis) {
            try {
                await redis.set(namespaced, JSON.stringify(value), ttlMs);
            } catch (err) {
                counters.redisErrors += 1;
                logger?.warn({ err: err.message, key: namespaced }, "Redis SET failed");
            }
        }
        return value;
    }

    async function del(...keys) {
        const fullKeys = keys.map(fullKey);
        for (const k of fullKeys) memory.del(k);
        if (redis && fullKeys.length > 0) {
            try {
                await redis.del(...fullKeys);
            } catch (err) {
                counters.redisErrors += 1;
                logger?.warn({ err: err.message }, "Redis DEL failed");
            }
        }
    }

    async function getNamespaceVersion(namespace) {
        const key = fullKey(`ns:${namespace}`);
        if (redis) {
            try {
                const raw = await redis.get(key);
                if (raw !== null) return Number(raw) || 1;
                await redis.set(key, "1", null);
                return 1;
            } catch (err) {
                counters.redisErrors += 1;
                logger?.warn({ err: err.message, namespace }, "Redis namespace lookup failed");
            }
        }
        const local = memory.get(key);
        if (local !== undefined) return Number(local) || 1;
        memory.set(key, 1, null);
        return 1;
    }

    async function bumpNamespaceVersion(namespace) {
        const key = fullKey(`ns:${namespace}`);
        // Also clear matching local entries so local fallback never serves stale data.
        memory.delByPrefix(`${keyPrefix}${namespace}:`);
        if (redis) {
            try {
                const next = await redis.incr(key);
                memory.set(key, next, null);
                return next;
            } catch (err) {
                counters.redisErrors += 1;
                logger?.warn({ err: err.message, namespace }, "Redis namespace bump failed");
            }
        }
        return memory.incrCounter(key);
    }

    // Coalesces concurrent requests for the same cold key onto a single loader call (anti-stampede).
    async function getOrSet(key, ttlMs, loader) {
        const cached = await getJson(key);
        if (cached !== undefined) return cached;

        if (inFlight.has(key)) {
            counters.singleFlightCoalesced += 1;
            return inFlight.get(key);
        }

        const promise = (async () => {
            try {
                const fresh = await loader();
                await setJson(key, fresh, ttlMs);
                return fresh;
            } finally {
                inFlight.delete(key);
            }
        })();

        inFlight.set(key, promise);
        return promise;
    }

    async function incrementRateWindow(key, windowMs) {
        const namespaced = fullKey(`rl:${key}`);
        if (redis) {
            try {
                const count = await redis.incr(namespaced);
                let ttl = await redis.pttl(namespaced);
                if (count === 1 || ttl < 0) {
                    await redis.pexpire(namespaced, windowMs);
                    ttl = windowMs;
                }
                return { totalHits: count, resetTime: new Date(Date.now() + Math.max(0, ttl)) };
            } catch (err) {
                counters.redisErrors += 1;
                logger?.warn({ err: err.message }, "Redis rate-limit fallback to memory");
            }
        }
        const { count, resetTime } = memory.incrWithWindow(namespaced, windowMs);
        return { totalHits: count, resetTime };
    }

    async function decrementRateKey(key) {
        const namespaced = fullKey(`rl:${key}`);
        if (redis) {
            try {
                await redis.decr(namespaced);
                return;
            } catch {
                counters.redisErrors += 1;
            }
        }
        memory.decr(namespaced);
    }

    async function resetRateKey(key) {
        const namespaced = fullKey(`rl:${key}`);
        memory.del(namespaced);
        if (redis) {
            try {
                await redis.del(namespaced);
            } catch {
                counters.redisErrors += 1;
            }
        }
    }

    async function ping() {
        if (!redis) return { mode: "memory", ok: true };
        try {
            const pong = await redis.ping();
            return { mode: "redis", ok: pong === "PONG" };
        } catch (err) {
            return { mode: "redis", ok: false, error: err.message };
        }
    }

    function getStats() {
        return {
            mode: redis ? "redis+memory-fallback" : "memory",
            ...memory.getStats(),
            ...counters,
        };
    }

    async function clearAll() {
        memory.clear();
        inFlight.clear();
    }

    async function close() {
        if (redis) await redis.close();
    }

    return {
        getJson,
        setJson,
        del,
        getNamespaceVersion,
        bumpNamespaceVersion,
        getOrSet,
        incrementRateWindow,
        decrementRateKey,
        resetRateKey,
        ping,
        getStats,
        clearAll,
        close,
    };
}
