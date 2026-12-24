import type { z } from "zod";

import type { UserDTO } from "#app/modules/users/user.types";
import type registerSchema from "#app/modules/auth/validation/register.validation";
import type loginSchema from "#app/modules/auth/validation/login.validation";

export type RegisterInput = z.output<typeof registerSchema>;
export type RegisterResponse = UserDTO;

export type LoginInput = z.output<typeof loginSchema>;
export type LoginResponse = UserDTO;
