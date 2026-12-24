import type { ErrorCode } from "#app/constants/error.constants";

export type ErrorDetails = Record<string, string[]>;

export interface AppErrorOptions {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: ErrorDetails;
  isOperational?: boolean;
  cause?: unknown;
}
