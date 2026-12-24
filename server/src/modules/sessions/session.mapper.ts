import type {
  SessionDTO,
  SessionListSource,
} from "#app/modules/sessions/session.types";

export function toSessionDTO(
  session: SessionListSource,
  currentSessionId: string,
): SessionDTO {
  const sessionId = session._id.toString();

  return {
    _id: sessionId,
    created_at: session.created_at.toISOString(),
    lastUsedAt: session.lastUsedAt?.toISOString() ?? null,
    expiresAt: session.expiresAt.toISOString(),
    isCurrent: sessionId === currentSessionId,
  };
}
