import type { z } from "zod";

import type { UserDTO } from "#app/modules/users/user.types";
import type registerSchema from "#app/modules/auth/validation/register.validation";
import type loginSchema from "#app/modules/auth/validation/login.validation";

export type RegisterInput = z.output<typeof registerSchema>;
export type RegisterResponse = UserDTO;

export type LoginInput = z.output<typeof loginSchema>;
export type LoginResponse = UserDTO;

export interface AccessTokenPayload {
  sub: string;
  sid: string;
  jti: string;
  type: "access";
  iat: number;
  exp: number;
}

export interface RefreshTokenPayload {
  sub: string;
  sid: string;
  jti: string;
  type: "refresh";
  iat: number;
  exp: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthenticatedResponse {
  user: UserDTO;
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
}

export interface AuthenticationResult {
  response: AuthenticatedResponse;
  refreshToken: string;
  refreshExpiresAt: Date;
}

export interface AuthenticationContext {
  readonly userId: string;
  readonly sessionId: string;
  readonly user: Readonly<UserDTO>;
}
