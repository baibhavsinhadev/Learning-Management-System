import cors from "cors";

import { env } from "#app/config/env";

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin || origin === env.CLIENT_URL) {
      callback(null, true);
      return;
    }

    callback(null, false);
  },

  credentials: true,
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],

  exposedHeaders: [
    "X-Request-ID",
    "RateLimit",
    "RateLimit-Policy",
    "Retry-After",
  ],

  maxAge: 600,
  optionsSuccessStatus: 204,
});
