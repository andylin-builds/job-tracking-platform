import { applicationMessages } from "@/constants/application";
import { z } from "zod";

export const applicationEventTypeSchema = z.enum([
    "APPLIED",
    "FOLLOW_UP",
    "INTERVIEW",
    "NOTE",
]);

export const createApplicationEventSchema = z.object({
    type: applicationEventTypeSchema,
    note: z.string().trim().max(1000, applicationMessages.notesTooLong).nullable().optional(),
});
