import { z } from "zod";
export const lessonProgressBody = z.object({ lessonId: z.string().uuid(), completed: z.boolean() }).strict();
