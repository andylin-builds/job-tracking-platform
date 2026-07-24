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
    status: jobStatusSchema.default("SAVED"),
    notes: z.string().trim().max(1000, "內容過長，請保持在 1000 字以內").nullable().optional(),
    appliedAt: z.coerce.date({ error: "日期格式不正確" }).nullable().optional(),
    nextActionAt: z.coerce.date({ error: "日期格式不正確" }).nullable().optional(),
});

export const updateApplicationSchema = z.object({
    company: z.string().trim().min(1, "公司名稱不可空白").optional(),
    position: z.string().trim().min(1, "職位不可空白").optional(),
    url: z.url("請輸入完整網址，例如 https://example.com").nullable().optional(),
    status: jobStatusSchema.optional(),
    notes: z.string().trim().max(1000, "內容過長，請保持在 1000 字以內").nullable().optional(),
    appliedAt: z.coerce.date({ error: "日期格式不正確" }).nullable().optional(),
    nextActionAt: z.coerce.date({ error: "日期格式不正確" }).nullable().optional(),
}).refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    { message: "至少需要更新一個欄位", }
);
