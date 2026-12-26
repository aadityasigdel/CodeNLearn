import { env } from "../config/env.js";
import { logger } from "../utils/logger.js";
import { createCacheService } from "./cacheService.js";

export const cache = createCacheService({
    redisUrl: env.REDIS_URL,
    maxEntries: env.CACHE_MAX_ENTRIES ?? 1000,
    defaultTtlMs: env.CACHE_TTL_MS ?? 30_000,
    logger,
});
