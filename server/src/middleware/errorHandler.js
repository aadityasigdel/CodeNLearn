import { AppError } from "../utils/errors.js";
import { logger as defaultLogger } from "../utils/logger.js";

// Centralized error -> JSON mapping (BACKEND_ARCHITECTURE.md section 3, NFR-B05).
// Every error leaves the API as { error: { code, message, details? } }.
// A stack trace is NEVER put in a response body, in any environment: this is deliberately stricter than
// NFR-B05 (which only requires it in production) so a deployment that forgets NODE_ENV cannot leak one.

function mapError(err) {
    if (err instanceof AppError) {
        return { status: err.status, code: err.code, message: err.message, details: err.details };
    }
    // Raised by express.json() before any route runs.
    if (err?.type === "entity.parse.failed") {
        return { status: 400, code: "INVALID_JSON", message: "Request body is not valid JSON" };
    }
    if (err?.type === "entity.too.large") {
        return { status: 413, code: "PAYLOAD_TOO_LARGE", message: "Request body is too large" };
    }
    return { status: 500, code: "INTERNAL_ERROR", message: "Internal server error" };
}

// Prisma error messages can embed the failing query's arguments (for example a password hash on a failed
// user create), so Prisma errors are logged by name and code only.
function describeForLog(err) {
    if (typeof err?.name === "string" && err.name.startsWith("PrismaClient")) {
        return { name: err.name, code: err.code, clientVersion: err.clientVersion };
    }
    return err;
}

export function createErrorHandler({ logger = defaultLogger } = {}) {
    // Express identifies an error handler by its four-argument signature, so `next` must stay declared.
    // eslint-disable-next-line no-unused-vars
    return function errorHandler(err, req, res, next) {
        if (res.headersSent) {
            return next(err);
        }

        const { status, code, message, details } = mapError(err);

        if (status >= 500) {
            (req.log ?? logger).error({ err: describeForLog(err) }, "Unhandled error");
        }

        res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });
    };
}
