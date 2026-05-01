import { ApiError } from "../utils/api-error.js";

export function validate(schema) {
  return function validateRequest(req, _res, next) {
    const parsed = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!parsed.success) {
      const details = parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
      return next(new ApiError(400, "Validation failed.", details));
    }

    req.validated = parsed.data;
    if (parsed.data.body) req.body = parsed.data.body;
    if (parsed.data.params) req.params = parsed.data.params;
    next();
  };
}
