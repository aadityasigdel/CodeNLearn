import pino from "pino";
import { env } from "../config/env.js";

// Structured JSON logging (BACKEND_ARCHITECTURE.md section 6).
// pino-http never logs request bodies, so passwords and tokens in /api/auth/* bodies are never written.
// The redaction list below is defence in depth: credentials in headers and any body that is ever attached
// to a log object are censored explicitly.
export const logger = pino({
    level: env.NODE_ENV === "test" ? "silent" : "info",
    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            'res.headers["set-cookie"]',
            "req.body",
            "*.password",
            "*.passwordHash",
            "*.password_hash",
            "*.token",
            "*.refreshToken",
            "*.accessToken",
        ],
        censor: "[REDACTED]",
    },
});
