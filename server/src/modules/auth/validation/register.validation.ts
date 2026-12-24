import { z } from "zod";

import { REGISTRATION_ROLES } from "#app/constants/roles.constants";

import { USER_LIMITS } from "#app/modules/users/user.constants";
import { normalizeEmail } from "#app/modules/users/user.repository";

const registerSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(
      USER_LIMITS.NAME_MIN_LENGTH,
      "Name must contain at least 2 characters.",
    )
    .max(USER_LIMITS.NAME_MAX_LENGTH, "Name must not exceed 100 characters."),

  email: z
    .string()
    .trim()
    .transform(normalizeEmail)
    .pipe(
      z
        .email("Please enter a valid email address.")
        .max(USER_LIMITS.EMAIL_MAX_LENGTH),
    ),

  password: z
    .string()
    .refine(
      (password) => [...password].length >= USER_LIMITS.PASSWORD_MIN_LENGTH,
      {
        message: `Password must contain at least ${USER_LIMITS.PASSWORD_MIN_LENGTH} characters.`,
      },
    )
    .refine(
      (password) =>
        Buffer.byteLength(password, "utf8") <= USER_LIMITS.PASSWORD_MAX_BYTES,
      {
        message: `Password must not exceed ${USER_LIMITS.PASSWORD_MAX_BYTES} UTF-8 bytes.`,
      },
    ),

  role: z.enum(REGISTRATION_ROLES, {
    error: "Role must be student or instructor.",
  }),
});

export default registerSchema;
