import type {
  User,
  ApiSuccess,
  ApiAuthMode,
  ApiPaginatedResponse,
  PaginatedResult,
} from "@/types";

const baseUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export type LogoutScope = "current" | "all";

type AuthRequirement = boolean | ApiAuthMode;

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly errors?: Record<string, string[]>;
  readonly requestId?: string;

  constructor(
    message: string,
    status: number,
    code?: string,
    errors?: Record<string, string[]>,
    requestId?: string,
  ) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
    this.requestId = requestId;
  }
}

interface AuthResponse {
  user: Omit<User, "createdAt" | "updatedAt"> & {
    created_at: string;
    updated_at: string;
  };
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
}

let accessToken: string | null = null;
let currentUser: User | null = null;
let refreshPromise: Promise<User> | null = null;
let queue: Promise<unknown> = Promise.resolve();

const listeners = new Set<(user: User | null) => void>();

export function subscribeAuth(listener: (user: User | null) => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function publish(user: User | null): void {
  currentUser = user;
  listeners.forEach((listener) => listener(user));
}

function clearAuth(): void {
  accessToken = null;
  publish(null);
}

function acceptAuth(data: AuthResponse): User {
  const { created_at, updated_at, ...user } = data.user;

  accessToken = data.accessToken;
  const mapped: User = {
    ...user,
    createdAt: created_at,
    updatedAt: updated_at,
  };

  publish(mapped);
  return mapped;
}

// Serialize cookie-changing operations in this tab and,
// where supported, across tabs.
function serialize<T>(operation: () => Promise<T>): Promise<T> {
  const run = () =>
    navigator.locks
      ? navigator.locks.request(`greatskills-auth:${baseUrl}`, operation)
      : operation();

  const result = queue.then(run, run);
  queue = result.catch(() => undefined);

  return result;
}

async function requestEnvelope<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<ApiSuccess<T> | undefined> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  // Let the browser generate the multipart boundary.
  if (options.body instanceof FormData) {
    headers.delete("Content-Type");
  } else if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    headers.delete("Authorization");
  }

  let response: Response;

  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch (error: unknown) {
    if (options.signal?.aborted) {
      throw error;
    }

    throw new ApiError(
      "Unable to reach GreatSkills. Check your connection and try again.",
      0,
      "NETWORK_ERROR",
    );
  }

  if (response.status === 204) {
    return undefined;
  }

  const body = await response.json().catch((error: unknown) => {
    if (options.signal?.aborted) {
      throw error;
    }

    return null;
  });

  if (!response.ok || body?.success !== true) {
    throw new ApiError(
      body?.message || "Request failed. Please try again.",
      response.status,
      body?.code,
      body?.errors,
      body?.requestId,
    );
  }

  return body as ApiSuccess<T>;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const response = await requestEnvelope<T>(path, options, token);
  return response?.data as T;
}

async function refreshUnlocked(): Promise<User> {
  try {
    const response = await request<AuthResponse>("/auth/refresh", {
      method: "POST",
    });

    return acceptAuth(response);
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
      clearAuth();
    }

    throw error;
  }
}

export function refreshAuth(): Promise<User> {
  if (!refreshPromise) {
    refreshPromise = serialize(refreshUnlocked).finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function restoreAuth(): Promise<User | null> {
  if (currentUser) {
    return currentUser;
  }

  try {
    return await refreshAuth();
  } catch (error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }

    throw error;
  }
}

export function authenticate(
  path: "/auth/login" | "/auth/register",
  credentials: object,
): Promise<User> {
  return serialize(async () => {
    const response = await request<AuthResponse>(path, {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    return acceptAuth(response);
  });
}

export function endAuth(scope: LogoutScope = "current"): Promise<void> {
  return serialize(async () => {
    const endpoint = scope === "all" ? "/auth/logout-all" : "/auth/logout";

    if (!accessToken) {
      await refreshUnlocked();
    }

    try {
      await request<void>(endpoint, { method: "POST" }, accessToken);
    } catch (error: unknown) {
      if (
        !(error instanceof ApiError) ||
        error.status !== 401 ||
        error.code !== "TOKEN_EXPIRED"
      ) {
        throw error;
      }

      await refreshUnlocked();
      await request<void>(endpoint, { method: "POST" }, accessToken);
    }

    clearAuth();
  });
}

function resolveAuthMode(authenticated: AuthRequirement): ApiAuthMode {
  if (typeof authenticated === "boolean") {
    return authenticated ? "required" : "public";
  }

  return authenticated;
}

async function executeRequest<T>(
  operation: (token: string | null) => Promise<T>,
  authenticated: AuthRequirement,
): Promise<T> {
  const mode = resolveAuthMode(authenticated);

  // Public requests never send an access token.
  if (mode === "public") {
    return operation(null);
  }

  // Optional requests support both guests and authenticated users.
  if (mode === "optional" && !accessToken) {
    return operation(null);
  }

  // Protected requests require an authenticated session.
  if (mode === "required" && !accessToken) {
    await refreshAuth();
  }

  const usedToken = accessToken;

  try {
    return await operation(usedToken);
  } catch (error: unknown) {
    if (!(error instanceof ApiError) || error.status !== 401) {
      throw error;
    }

    if (error.code !== "TOKEN_EXPIRED") {
      if (accessToken === usedToken) clearAuth();
      throw error;
    }

    // Refresh only if another request has not already refreshed.
    if (accessToken === usedToken) {
      await refreshAuth();
    }

    if (!accessToken) throw error;

    // Retry once using the refreshed access token.
    return operation(accessToken);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  authenticated: AuthRequirement = false,
): Promise<T> {
  return executeRequest(
    (token) => request<T>(path, options, token),
    authenticated,
  );
}

export async function apiPaginatedRequest<T>(
  path: string,
  options: RequestInit = {},
  authenticated: AuthRequirement = false,
): Promise<PaginatedResult<T>> {
  return executeRequest(async (token) => {
    const response = await requestEnvelope<T[]>(path, options, token);
    const paginated = response as ApiPaginatedResponse<T> | undefined;

    if (!paginated || !Array.isArray(paginated.data) || !paginated.pagination) {
      throw new ApiError(
        "Invalid paginated API response.",
        502,
        "INVALID_API_RESPONSE",
        undefined,
        response?.requestId,
      );
    }

    return { items: paginated.data, pagination: paginated.pagination };
  }, authenticated);
}
