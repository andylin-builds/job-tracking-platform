import { describe, expect, it } from "vitest";
import { createApplicationSchema, updateApplicationSchema } from "./application";


describe("application", () => {
    const createValidApplication = () => ({
        company: "OpenABC",
        position: "Frontend",
        url: "https://example.com",
    });

    it("company 空白時失敗", () => {
        const newApplication = {
            ...createValidApplication(),
            company: "",
            url: "",
        };
        const result = createApplicationSchema.safeParse(newApplication);
        expect(result.success).toBe(false);

        if (result.success) {
            expect(result.data.status).toBe("SAVED");
        }
    });

    it("position 空白時失敗", () => {
        const newApplication = {
            ...createValidApplication(),
            position: "",
            url: "",
        };
        const result = createApplicationSchema.safeParse(newApplication);
        expect(result.success).toBe(false);

        if (result.success) {
            expect(result.data.status).toBe("SAVED");
        }
    });

    it("url 欄位字串格式不是網址時失敗", () => {
        const application = {
            ...createValidApplication(),
            url: "not-a-url",
        };

        const result = createApplicationSchema.safeParse(application);

        expect(result.success).toBe(false);
    });

    it("status 欄位格式不是 JobStatus 時失敗", () => {
        const newApplication = {
            ...createValidApplication(),
            status: "HELLO",
        };
        const result = createApplicationSchema.safeParse(newApplication);
        expect(result.success).toBe(false);

        if (result.success) {
            expect(result.data.status).toBe("SAVED");
        }
    });

    it("正常資料", () => {
        const newApplication = {
            ...createValidApplication(),
        };
        newApplication.company = "OpenABC";
        newApplication.position = "Frontend";
        newApplication.url = "https://example.com";

        const result = createApplicationSchema.safeParse(newApplication);
        expect(result.success).toBe(true);
        if (!result.success) {
            console.log(result.error.issues);
        }
        if (result.success) {
            expect(result.data.status).toBe("SAVED");
        }
    });

    it("可以更新公司與職位", () => {
        const updateApplication = {
            company: "open",
            position: "back",
        };

        const result = updateApplicationSchema.safeParse(updateApplication);
        expect(result.success).toBe(true);

        if (!result.success) {
            console.log(result.error.issues);
        }
        if (result.success) {
            expect(result.data).toEqual({
                company: "open",
                position: "back",
            });
        }
    });

    it("空物件更新時失敗", () => {
        const updateApplication = {};

        const result = updateApplicationSchema.safeParse(updateApplication);
        expect(result.success).toBe(false);
    });

    it("錯誤網址更新時失敗", () => {
        const updateApplication = {
            ...createValidApplication(),
            url: "abbbb.ccc"
        };
        const result = updateApplicationSchema.safeParse(updateApplication);
        expect(result.success).toBe(false);
    });

    it("可以只更新 status", () => {
        const updateApplication = {
            status: "OFFERED"
        };
        const result = updateApplicationSchema.safeParse(updateApplication);
        expect(result.success).toBe(true);

        if (result.success) {
            expect(result.data).toEqual({
                status: "OFFERED"
            });
        }
    });
});
