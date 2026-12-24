import type { UserAccountSource, UserDTO } from "#app/modules/users/user.types";

export function toUserDTO(user: UserAccountSource): UserDTO {
  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    created_at: user.created_at.toISOString(),
    updated_at: user.updated_at.toISOString(),
  };
}
