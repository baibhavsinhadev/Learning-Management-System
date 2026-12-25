import { z } from "zod";

export const updateLectureProgressSchema = z.strictObject({
  completed: z.boolean(),
});
