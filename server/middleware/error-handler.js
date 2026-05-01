import { ApiError } from "../utils/api-error.js";

export function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({
      error: {
        message: `A record with that ${field} already exists.`,
      },
    });
  }

  if (err?.name === "ValidationError") {
    return res.status(400).json({
      error: {
        message: "Validation failed.",
        details: Object.values(err.errors).map((issue) => issue.message),
      },
    });
  }

  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const payload = {
    error: {
      message: statusCode === 500 ? "Internal server error." : err.message,
    },
  };

  if (err instanceof ApiError && err.details) {
    payload.error.details = err.details;
  }

  if (process.env.NODE_ENV !== "production" && statusCode === 500) {
    payload.error.details = err.stack;
  }

  res.status(statusCode).json(payload);
}
