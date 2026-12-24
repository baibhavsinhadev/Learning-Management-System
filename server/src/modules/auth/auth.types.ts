import type { z } from "zod";

import type { registerSchema } from "#app/modules/auth/auth.validation";
import type { UserDTO } from "#app/modules/users/user.types";

export type RegisterInput = z.output<typeof registerSchema>;
export type RegisterResponse = UserDTO;
