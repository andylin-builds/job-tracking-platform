import { z } from "zod";

export const applicationEventTypeSchema = z.enum([
    "APPLIED",
    "FOLLOW_UP",
    "INTERVIEW",
    "NOTE",
]);

export const createApplicationEventSchema = z.object({
    type: applicationEventTypeSchema,
    note: z.string().trim().max(1000, "內容過長，請保持在 1000 字以內").nullable().optional(),
});
