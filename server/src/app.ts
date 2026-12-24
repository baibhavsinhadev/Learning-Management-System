import express from "express";
import cookieParser from "cookie-parser";

import { env } from "#app/config/env";
import apiRouter from "#app/routes/index";

const app = express();

// Application settings
app.disable("x-powered-by");

// Request parsing
app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: false,
    limit: "1mb",
    parameterLimit: 100,
  }),
);

app.use(cookieParser());

// Root endpoint
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "GreatSkills API is running.",
    data: {
      api: env.API_PREFIX,
      health: `${env.API_PREFIX}/health`,
    },
  });
});

// Versioned API routes
app.use(env.API_PREFIX, apiRouter);

// Temporary not-found handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "The requested endpoint was not found.",
  });
});

export default app;
