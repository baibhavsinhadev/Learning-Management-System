export const SESSION_MODEL_NAME = "Session";
export const SESSION_COLLECTION = "sessions";

export const SESSION_REVOCATION_REASONS = {
  LOGOUT: "logout",
  TOKEN_REUSE: "token_reuse",
  ACCOUNT_DISABLED: "account_disabled",
  PASSWORD_CHANGED: "password_changed",
  ADMIN_REVOKED: "admin_revoked",
} as const;

export type SessionRevocationReason =
  (typeof SESSION_REVOCATION_REASONS)[keyof typeof SESSION_REVOCATION_REASONS];
