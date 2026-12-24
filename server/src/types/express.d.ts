import type { AuthenticationContext } from "#app/modules/auth/auth.types";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthenticationContext;
    }
  }
}

export {};
