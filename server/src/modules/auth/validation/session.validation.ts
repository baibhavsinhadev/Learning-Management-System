import { z } from "zod";

const sessionParamsSchema = z.strictObject({
  sessionId: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Invalid session identifier.")
    .transform((value) => value.toLowerCase()),
});

export default sessionParamsSchema;
