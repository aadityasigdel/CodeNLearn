import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./db/client.js";
import { logger } from "./utils/logger.js";

// Process entrypoint. config/env.js has already validated the environment (and exited if it was invalid)
// by the time this line runs.
const app = createApp();
const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, "API listening");
});

function shutdown(signal) {
    logger.info({ signal }, "Shutting down");
    // Stop accepting connections, let in-flight requests finish, then release the database pool.
    server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
    });
    // Do not hang forever on a stuck connection.
    setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
