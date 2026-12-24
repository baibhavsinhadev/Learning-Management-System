import type { RequestHandler } from "express";

export const noCacheMiddleware: RequestHandler = (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store, private");
  next();
};
