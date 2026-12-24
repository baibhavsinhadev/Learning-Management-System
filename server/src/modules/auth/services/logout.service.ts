import { getLogger } from "#app/lib/request-context";

import {
  revokeOwnedSession,
  revokeAllUserSessions,
} from "#app/modules/sessions/session.repository";

import type { LogoutAllResponse } from "#app/modules/sessions/session.types";

export async function logout(userId: string, sessionId: string): Promise<void> {
  const revoked = await revokeOwnedSession(sessionId, userId);

  getLogger().info(
    {
      event: "auth.logout.completed",
      userId,
      sessionId,
      revoked,
    },
    "Current session logout completed.",
  );
}

export async function logoutAll(userId: string): Promise<LogoutAllResponse> {
  const revokedCount = await revokeAllUserSessions(userId);

  getLogger().info(
    {
      event: "auth.logout_all.completed",
      userId,
      revokedCount,
    },
    "All user sessions logout completed.",
  );

  return {
    revokedCount,
  };
}
