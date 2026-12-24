import type { RequestHandler } from "express";

import type {
  RequestValidationSchema,
  ValidatedRequestData,
} from "#app/types/validation.types";

export function validate(schemas: RequestValidationSchema): RequestHandler {
  return async (req, res, next) => {
    const validated: ValidatedRequestData = {
      ...res.locals.validated,
    };

    if (schemas.body) {
      validated.body = await schemas.body.parseAsync(req.body);
    }

    if (schemas.query) {
      validated.query = await schemas.query.parseAsync(req.query);
    }

    if (schemas.params) {
      validated.params = await schemas.params.parseAsync(req.params);
    }

    res.locals.validated = validated;
    next();
  };
}
