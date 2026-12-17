import { AppError } from "../utils/errors.js";

// validate({ body, query, params }) parses each part of the request against a Zod schema BEFORE any
// controller or Prisma call runs (NFR-B01). A failure becomes a 400 VALIDATION_ERROR.
//
// - `req.body` is replaced with the parsed (trimmed / normalized / unknown-key-checked) value.
// - Express 5 makes `req.query` a read-only getter, so parsed query and params are exposed as
//   `req.valid.query` and `req.valid.params` instead of being written back.
// - Zod issue messages describe the rule that failed and never echo the submitted value,
//   so a rejected password is never reflected into the response.

function toProblems(location, zodError) {
    return zodError.issues.map((issue) => ({
        location,
        path: issue.path.join("."),
        message: issue.message,
    }));
}

export function validate({ body, query, params } = {}) {
    return function validateRequest(req, res, next) {
        const problems = [];
        req.valid = {};

        if (body) {
            const result = body.safeParse(req.body);
            if (result.success) req.body = result.data;
            else problems.push(...toProblems("body", result.error));
        }
        if (query) {
            const result = query.safeParse(req.query);
            if (result.success) req.valid.query = result.data;
            else problems.push(...toProblems("query", result.error));
        }
        if (params) {
            const result = params.safeParse(req.params);
            if (result.success) req.valid.params = result.data;
            else problems.push(...toProblems("params", result.error));
        }

        if (problems.length > 0) {
            return next(new AppError(400, "VALIDATION_ERROR", "Request validation failed", problems));
        }
        return next();
    };
}
