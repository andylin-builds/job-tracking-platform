import {
    apiErrorMessages,
    applicationFields,
} from "@/constants/application";
import { expect, test } from "@playwright/test";

test("POST 欄位錯誤時回傳 400 與欄位問題", async ({ request }) => {
    const response = await request.post("/api/applications", {
        data: {
            company: "",
            position: "Frontend Engineer",
        },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();
    expect(body.error).toBe(apiErrorMessages.invalidInput);
    expect(body.issues[0].path).toEqual([applicationFields.company]);
});

test("查詢不存在的職缺時回傳 404", async ({ request }) => {
    const response = await request.get("/api/applications/2147483647");

    expect(response.status()).toBe(404);
});

test("不允許的 status 轉換時回傳 409", async ({ request }) => {
    const company = `API E2E Company ${Date.now()}`;
    let applicationId: number | undefined;

    try {
        const createResponse = await request.post("/api/applications", {
            data: {
                company,
                position: "Frontend Engineer",
            },
        });

        expect(createResponse.status()).toBe(201);
        const createdApplication = await createResponse.json();
        applicationId = createdApplication.id;

        const appliedResponse = await request.patch(
            `/api/applications/${applicationId}`,
            { data: { status: "APPLIED" } },
        );
        expect(appliedResponse.status()).toBe(200);

        const invalidResponse = await request.patch(
            `/api/applications/${applicationId}`,
            { data: { status: "SAVED" } },
        );

        expect(invalidResponse.status()).toBe(409);
        const body = await invalidResponse.json();
        expect(body.error).toBe(apiErrorMessages.invalidStatusTransition);
    } finally {
        if (applicationId !== undefined) {
            const deleteResponse = await request.delete(
                `/api/applications/${applicationId}`,
            );
            expect([200, 204, 404]).toContain(deleteResponse.status());
        }
    }
});

test("事件備註超過 1000 字時回傳 400", async ({ request }) => {
    const company = `Event API E2E Company ${Date.now()}`;
    let applicationId: number | undefined;

    try {
        const createResponse = await request.post("/api/applications", {
            data: {
                company,
                position: "Frontend Engineer",
            },
        });

        expect(createResponse.status()).toBe(201);
        const createdApplication = await createResponse.json();
        applicationId = createdApplication.id;

        const eventResponse = await request.post(
            `/api/applications/${applicationId}/events`,
            {
                data: {
                    type: "NOTE",
                    note: "a".repeat(1001),
                },
            },
        );

        expect(eventResponse.status()).toBe(400);

        const body = await eventResponse.json();
        expect(body.error).toBe(apiErrorMessages.invalidInput);
        expect(body.issues[0].path).toEqual(["note"]);
    } finally {
        if (applicationId !== undefined) {
            const deleteResponse = await request.delete(
                `/api/applications/${applicationId}`,
            );
            expect([200, 204, 404]).toContain(deleteResponse.status());
        }
    }
});
