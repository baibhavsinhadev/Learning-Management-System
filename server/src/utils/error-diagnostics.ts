import { isDevelopment } from "#app/config/env";

interface ErrorDiagnostics {
  errorType: string;
  stackFrames?: string[];
}

export function getErrorDiagnostics(error: unknown): ErrorDiagnostics {
  if (!(error instanceof Error)) {
    return {
      errorType: "UnknownError",
    };
  }

  const diagnostics: ErrorDiagnostics = {
    errorType: error.name,
  };

  if (isDevelopment && error.stack) {
    diagnostics.stackFrames = error.stack
      .split("\n")
      .filter((line) => /^\s+at\s/.test(line))
      .slice(0, 10)
      .map((line) => line.trim());
  }

  return diagnostics;
}
