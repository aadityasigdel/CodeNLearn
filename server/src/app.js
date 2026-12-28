import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { randomUUID } from "node:crypto";
import pinoHttp from "pino-http";
import { cache } from "./cache/index.js";
import { env } from "./config/env.js";
import { prisma } from "./db/client.js";
import { createErrorHandler } from "./middleware/errorHandler.js";
import {
    createAuthLimiter,
    createGeneralLimiter,
    createLoginAccountLimiter,
    createRefreshLimiter,
} from "./middleware/rateLimit.js";
import {
    buildHelmetMiddleware,
    createRequestTimeout,
    extraSecurityHeaders,
    requireMetricsAuth,
    sanitizeQueryParams,
} from "./middleware/security.js";
import { createAuditLogsRouter } from "./routes/auditLogs.routes.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createChallengesRouter } from "./routes/challenges.routes.js";
import { createCoursesRouter } from "./routes/courses.routes.js";
import { createExecutionRouter } from "./routes/execution.routes.js";
import { createAssessmentsRouter } from "./routes/assessments.routes.js";
import { createHintsRouter } from "./routes/hints.routes.js";
import { createLeaderboardRouter } from "./routes/leaderboard.routes.js";
import { createStudySpaceRouter } from "./routes/studySpace.routes.js";
import { createSubmissionsRouter } from "./routes/submissions.routes.js";
import { createUsersRouter } from "./routes/users.routes.js";
import { AppError, notFound } from "./utils/errors.js";
import { logger } from "./utils/logger.js";

// Assembles the Express app with hardened security, dual-mode caching, distributed-ready rate limiting,
// request timeouts, ETag support, and structured observability.
export function createApp({ rateLimits = {} } = {}) {
    const app = express();

    app.disable("x-powered-by");
    app.set("trust proxy", env.TRUST_PROXY);

    app.use(buildHelmetMiddleware());
    app.use(extraSecurityHeaders);
    // Allow Chrome Private Network Access (loopback testing) strictly for allowlisted CORS origins.
    app.use((req, res, next) => {
        const origin = req.get("origin");
        if (
            req.get("access-control-request-private-network") === "true" &&
            origin &&
            env.CORS_ORIGIN.includes(origin)
        ) {
            res.setHeader("Access-Control-Allow-Private-Network", "true");
        }
        next();
    });
    app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
    app.use(createRequestTimeout());
    app.use(["/api/study-space", "/api/v1/study-space"], express.json({ limit: "2mb" }));
    app.use(express.json({ limit: "100kb" }));
    app.use(cookieParser());
    app.use(sanitizeQueryParams);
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
            const started = process.hrtime.bigint();
            await prisma.$queryRaw`SELECT 1`;
            const latencyMs = Number(process.hrtime.bigint() - started) / 1_000_000;
            const cacheStatus = await cache.ping();
            res.setHeader("X-DB-Latency-Ms", latencyMs.toFixed(2));
            res.setHeader("X-Cache-Mode", cacheStatus.mode);
            res.status(200).json({ status: "ready" });
        } catch {
            next(new AppError(503, "NOT_READY", "Database is unavailable"));
        }
    });

    app.get("/metrics", requireMetricsAuth, (_req, res) => {
        res.set("Cache-Control", "no-store").json({
            uptime_seconds: Math.floor(process.uptime()),
            memory: process.memoryUsage(),
            cache: cache.getStats(),
        });
    });

    const authLimiter = createAuthLimiter(rateLimits.auth);
    const refreshLimiter = createRefreshLimiter(
        rateLimits.refresh ?? (rateLimits.auth?.limit ? { limit: rateLimits.auth.limit } : undefined),
    );
    const loginAccountLimiter = createLoginAccountLimiter(
        rateLimits.loginAccount ?? (rateLimits.auth?.limit ? { limit: rateLimits.auth.limit } : undefined),
    );

    for (const prefix of ["/api", "/api/v1"]) {
        app.use(
            `${prefix}/auth`,
            createAuthRouter({ authLimiter, refreshLimiter, loginAccountLimiter }),
        );
        app.use(`${prefix}/users`, createUsersRouter());
        app.use(`${prefix}/challenges`, createChallengesRouter());
        app.use(`${prefix}/courses`, createCoursesRouter());
        app.use(`${prefix}/execution-jobs`, createExecutionRouter());
        app.use(`${prefix}/assessments`, createAssessmentsRouter());
        app.use(`${prefix}/hints`, createHintsRouter());
        app.use(`${prefix}/submissions`, createSubmissionsRouter());
        app.use(`${prefix}/study-space`, createStudySpaceRouter());
        app.use(`${prefix}/leaderboard`, createLeaderboardRouter());
        app.use(`${prefix}/audit-logs`, createAuditLogsRouter());
    }

    app.use((_req, _res, next) => next(notFound("Route not found")));
    app.use(createErrorHandler({ logger }));

    return app;
}
