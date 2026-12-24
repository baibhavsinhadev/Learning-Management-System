import express from "express";

import { env } from "#app/config/env";

export const jsonBodyParser = express.json({
  limit: env.REQUEST_BODY_LIMIT,
  strict: true,
  inflate: false,
});

export const urlEncodedBodyParser = express.urlencoded({
  extended: false,
  limit: env.REQUEST_BODY_LIMIT,
  parameterLimit: 100,
  inflate: false,
});
