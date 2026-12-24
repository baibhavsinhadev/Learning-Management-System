import { createServer } from "node:http";

import app from "./app.js";
import { env } from "#app/config/env";

const server = createServer(app);
let isShuttingDown = false;

server.listen(env.PORT, () => {
  console.log("GreatSkills API started successfully.");
  console.log(`Environment: ${env.NODE_ENV}`);
  console.log(`Server: http://localhost:${env.PORT}`);
  console.log(`API: http://localhost:${env.PORT}${env.API_PREFIX}`);
});

server.on("error", (error) => {
  console.error("HTTP server error:", error);
  process.exit(1);
});

function shutdown(signal: string): void {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Shutting down server...`);

  const forceShutdown = setTimeout(() => {
    console.error("Graceful shutdown timed out.");
    process.exit(1);
  }, 10_000);

  forceShutdown.unref();

  server.close((error) => {
    clearTimeout(forceShutdown);

    if (error) {
      console.error("Server shutdown failed:", error);
      process.exit(1);
    }

    console.log("HTTP server closed successfully.");
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
