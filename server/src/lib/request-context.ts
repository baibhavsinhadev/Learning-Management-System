import { AsyncLocalStorage } from "node:async_hooks";

import type { Logger } from "pino";

import { logger } from "#app/lib/logger";

export interface RequestContext {
  requestId: string;
  logger: Logger;
}

const requestContext = new AsyncLocalStorage<RequestContext>();

export function runWithRequestContext<T>(
  context: RequestContext,
  callback: () => T,
): T {
  return requestContext.run(context, callback);
}

export function getRequestContext(): RequestContext | undefined {
  return requestContext.getStore();
}

export function getCurrentRequestId(): string | undefined {
  return getRequestContext()?.requestId;
}

export function getLogger(): Logger {
  return getRequestContext()?.logger ?? logger;
}
