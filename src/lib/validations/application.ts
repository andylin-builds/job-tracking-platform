import { z } from "zod";
import { applicationMessages as messages, } from "@/constants/application";

export const jobStatusSchema = z.enum([
    "SAVED",
    "APPLIED",
    "INTERVIEWING",
    "OFFERED",
    "REJECTED",
    "WITHDRAWN",
]);

export const createApplicationSchema = z.object({
    company: z.string().trim().min(1, messages.companyRequired),
    position: z.string().trim().min(1, messages.positionRequired),
    url: z.url(messages.invalidUrl).nullable().optional(),
    status: jobStatusSchema.default("SAVED"),
    notes: z.string().trim().max(1000, messages.notesTooLong).nullable().optional(),
    appliedAt: z.coerce.date({ error: messages.invalidDate }).nullable().optional(),
    nextActionAt: z.coerce.date({ error: messages.invalidDate }).nullable().optional(),
});

export const updateApplicationSchema = z.object({
    company: z.string().trim().min(1, messages.companyRequired).optional(),
    position: z.string().trim().min(1, messages.positionRequired).optional(),
    url: z.url(messages.invalidUrl).nullable().optional(),
    status: jobStatusSchema.optional(),
    notes: z.string().trim().max(1000, messages.notesTooLong).nullable().optional(),
    appliedAt: z.coerce.date({ error: messages.invalidDate }).nullable().optional(),
    nextActionAt: z.coerce.date({ error: messages.invalidDate }).nullable().optional(),
}).refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    { message: messages.emptyUpdate, }
);
