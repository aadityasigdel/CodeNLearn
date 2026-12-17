// Operational (expected) error with an HTTP status and a stable machine-readable code.
// Anything that is NOT an AppError is treated as an unexpected 500 by the error handler.
export class AppError extends Error {
    constructor(status, code, message, details) {
        super(message);
        this.name = "AppError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

export const unauthenticated = (message = "Authentication required") =>
    new AppError(401, "UNAUTHENTICATED", message);

export const forbidden = (message = "You do not have permission to perform this action") =>
    new AppError(403, "FORBIDDEN", message);

export const notFound = (message = "Resource not found") => new AppError(404, "NOT_FOUND", message);

export const conflict = (message = "Resource already exists") => new AppError(409, "CONFLICT", message);
