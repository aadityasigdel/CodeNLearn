import { createApp } from "./app.js";
import { cache } from "./cache/index.js";
import { env } from "./config/env.js";
import { closeDatabase } from "./db/client.js";
import { purgeExpiredRefreshTokens } from "./services/auth.service.js";
import { logger } from "./utils/logger.js";

const TOKEN_CLEANUP_INTERVAL_MS = 6 * 60 * 60 * 1000;

const app = createApp();
const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV, cacheMode: cache.getStats().mode }, "API listening");
});

const cleanupTimer = setInterval(async () => {
    try {
        const deleted = await purgeExpiredRefreshTokens();
        if (deleted > 0) logger.info({ deleted }, "Purged expired refresh tokens");
    } catch (err) {
        logger.warn({ err: err.message }, "Refresh token cleanup run failed");
    }
}, TOKEN_CLEANUP_INTERVAL_MS);
cleanupTimer.unref();

function shutdown(signal) {
    logger.info({ signal }, "Shutting down");
    clearInterval(cleanupTimer);
    server.close(async () => {
        await Promise.allSettled([cache.close(), closeDatabase()]);
        process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
