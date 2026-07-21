import { z } from "zod";

export const jobStatusSchema = z.enum([
    "SAVED",
    "APPLIED",
    "INTERVIEWING",
    "OFFERED",
    "REJECTED",
    "WITHDRAWN",
]);

export const createApplicationSchema = z.object({
    company: z.string().trim().min(1, "公司名稱不可空白"),
    position: z.string().trim().min(1, "職位不可空白"),
    url: z.url("請輸入完整網址，例如 https://example.com").nullable().optional(),
    status: jobStatusSchema.default('SAVED')
});

export const updateApplicationStatusSchema = z.object({
    status: jobStatusSchema
});
