import { z } from "zod";

import { USER_LIMITS } from "#app/modules/users/user.constants";
import { normalizeEmail } from "#app/modules/users/user.repository";

const loginSchema = z.strictObject({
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
    .min(1, "Password is required.")
    .refine(
      (password) =>
        Buffer.byteLength(password, "utf8") <= USER_LIMITS.PASSWORD_MAX_BYTES,
      {
        message: `Password must not exceed ${USER_LIMITS.PASSWORD_MAX_BYTES} UTF-8 bytes.`,
      },
    ),
});

export default loginSchema;
