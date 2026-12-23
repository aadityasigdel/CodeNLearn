import cookieParser from "cookie-parser";
import { randomUUID } from "node:crypto";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { env } from "./config/env.js";
import { createErrorHandler } from "./middleware/errorHandler.js";
import { createAuthLimiter, createGeneralLimiter } from "./middleware/rateLimit.js";
import { prisma } from "./db/client.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createChallengesRouter } from "./routes/challenges.routes.js";
import { createLeaderboardRouter } from "./routes/leaderboard.routes.js";
import { createSubmissionsRouter } from "./routes/submissions.routes.js";
import { createStudySpaceRouter } from "./routes/studySpace.routes.js";
import { createUsersRouter } from "./routes/users.routes.js";
import { AppError, notFound } from "./utils/errors.js";
import { logger } from "./utils/logger.js";

// Assembles the Express app. Middleware order follows BACKEND_ARCHITECTURE.md section 3:
// helmet, cors, json body, request logging, general rate limit, routes, 404, error handler.
//
// `rateLimits` exists so tests can raise the thresholds (the real defaults are far too strict for a
// suite that signs in many times) and so the 429 behaviour can be tested with the real defaults.
export function createApp({ rateLimits = {} } = {}) {
    const app = express();

    // Number of reverse-proxy hops in front of the app, so rate limiting sees real client IPs.
    app.set("trust proxy", env.TRUST_PROXY);

    app.use(helmet());
    app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
    app.use("/api/study-space", express.json({ limit: "2mb" }));
    app.use(express.json({ limit: "100kb" }));
    app.use(cookieParser());
    app.use(pinoHttp({ logger, genReqId: () => randomUUID() }));
    app.use((req, res, next) => {
        res.setHeader("X-Request-Id", req.id);
        next();
    });
    app.use(createGeneralLimiter(rateLimits.general));

    app.get("/health", (_req, res) => {
        res.status(200).json({ status: "ok" });
    });

    app.get("/ready", async (_req, res, next) => {
        try {
            await prisma.$queryRaw`SELECT 1`;
            res.status(200).json({ status: "ready" });
        } catch {
            next(new AppError(503, "NOT_READY", "Database is unavailable"));
        }
    });

    const authLimiter = createAuthLimiter(rateLimits.auth);
    for (const prefix of ["/api", "/api/v1"]) {
        app.use(`${prefix}/auth`, createAuthRouter({ authLimiter }));
        app.use(`${prefix}/users`, createUsersRouter());
        app.use(`${prefix}/challenges`, createChallengesRouter());
        app.use(`${prefix}/submissions`, createSubmissionsRouter());
        app.use(`${prefix}/study-space`, createStudySpaceRouter());
        app.use(`${prefix}/leaderboard`, createLeaderboardRouter());
    }

    app.use((req, res, next) => next(notFound("Route not found")));
    app.use(createErrorHandler({ logger }));

    return app;
}
