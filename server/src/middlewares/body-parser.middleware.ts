import express from "express";

import { env } from "#app/config/env";

import { JSON_CONTENT_TYPES } from "#app/constants/security.constants";

export const jsonBodyParser = express.json({
  type: JSON_CONTENT_TYPES,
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
