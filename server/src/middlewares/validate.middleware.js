import { AppError } from "../utils/appError.js";

export function validate(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const flattened = result.error.flatten();
      return next(
        new AppError(400, "Validation failed", flattened.fieldErrors),
      );
    }

    req.validated = result.data;
    return next();
  };
}
