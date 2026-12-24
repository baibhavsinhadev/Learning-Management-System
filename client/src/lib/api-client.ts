import type { User } from "@/types";

const baseUrl = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"
).replace(/\/$/, "");

export type LogoutScope = "current" | "all";

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code?: string,
    errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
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

function publish(user: User | null) {
  currentUser = user;
  listeners.forEach((listener) => listener(user));
}

function clearAuth() {
  accessToken = null;
  publish(null);
}

function acceptAuth(data: AuthResponse): User {
  const { created_at, updated_at, ...user } = data.user;
  accessToken = data.accessToken;
  const mapped = { ...user, createdAt: created_at, updatedAt: updated_at };
  publish(mapped);
  return mapped;
}

// Serialize cookie-changing operations in this tab and, where supported, across tabs.
function serialize<T>(operation: () => Promise<T>): Promise<T> {
  const run = () =>
    navigator.locks
      ? navigator.locks.request(`greatskills-auth:${baseUrl}`, operation)
      : operation();
  const result = queue.then(run, run);
  queue = result.catch(() => undefined);
  return result;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "Unable to reach GreatSkills. Check your connection and try again.",
      0,
    );
  }
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.success !== true) {
    throw new ApiError(
      body?.message || "Request failed. Please try again.",
      response.status,
      body?.code,
      body?.errors,
    );
  }
  return body.data as T;
}

async function refreshUnlocked(): Promise<User> {
  try {
    return acceptAuth(
      await request<AuthResponse>("/auth/refresh", { method: "POST" }),
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) clearAuth();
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
  if (currentUser) return currentUser;
  try {
    return await refreshAuth();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export function authenticate(
  path: "/auth/login" | "/auth/register",
  credentials: object,
): Promise<User> {
  return serialize(async () =>
    acceptAuth(
      await request<AuthResponse>(path, {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    ),
  );
}

// Protected API calls retry once after an expired access token, never after a network failure.
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false,
): Promise<T> {
  if (!authenticated) return request<T>(path, options);
  if (!accessToken) await refreshAuth();
  const usedToken = accessToken;
  try {
    return await request<T>(path, options, usedToken);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    if (error.code !== "TOKEN_EXPIRED") {
      if (accessToken === usedToken) clearAuth();
      throw error;
    }
    if (accessToken === usedToken) await refreshAuth();
    return request<T>(path, options, accessToken);
  }
}

export function endAuth(scope: LogoutScope = "current"): Promise<void> {
  return serialize(async () => {
    const endpoint = scope === "all" ? "/auth/logout-all" : "/auth/logout";
    if (!accessToken) {
      await refreshUnlocked();
    }

    try {
      await request<void>(endpoint, { method: "POST" }, accessToken);
    } catch (error) {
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
