export const AUTH_MESSAGES = {
  INVALID_CREDENTIALS: "Invalid email or password.",
  REGISTRATION_SUCCESS: "Account created successfully.",
  LOGIN_SUCCESS: "Login successful.",
} as const;

export const TOKEN_TYPES = {
  ACCESS: "access",
  REFRESH: "refresh",
} as const;

export const JWT_CONFIG = {
  ALGORITHM: "HS256",
  ISSUER: "greatskills-api",
  AUDIENCE: "greatskills-client",
} as const;

export const AUTH_COOKIES = {
  REFRESH_TOKEN: "greatskills_refresh_token",
} as const;

export const AUTH_SCHEME = "Bearer";

export const AUTH_LIMITS = {
  ACCESS_TOKEN_MAX_LENGTH: 4096,
} as const;
