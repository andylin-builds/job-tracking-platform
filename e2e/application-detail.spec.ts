import { test, expect } from "@playwright/test";
import {
    applicationLabels,
    applicationMessages,
} from "@/constants/application";
import {
    createApplication,
    deleteApplication,
} from "./helpers/application";

test("找不到職缺時詳情頁顯示錯誤訊息", async ({ page }) => {
    await page.goto("/applications/2147483647");

    await expect(page.getByText("查無此職缺")).toBeVisible();
});

test("事件備註過長時詳情頁顯示欄位錯誤", async ({ page }) => {
    const company = `Event Validation Company ${Date.now()}`;

    try {
        await page.goto("/");
        const card = await createApplication(page, company);

        await card.getByRole("link", { name: "查看詳情" }).click();
        await expect(page).toHaveURL(/\/applications\/\d+$/);

        await page.getByLabel("新增事件：").selectOption("NOTE");
        await page
            .getByLabel("備註：", { exact: true })
            .fill("a".repeat(1001));
        await page.getByRole("button", { name: "新增事件" }).click();

        await expect(
            page.getByText(applicationMessages.notesTooLong),
        ).toBeVisible();
        await expect(
            page.getByRole("button", { name: "新增事件" }),
        ).toBeVisible();
    } finally {
        await deleteApplication(page, company);
    }
});

test("詳情頁可以編輯公司名稱與職位", async ({ page }) => {
    const originalCompany = `Edit Company ${Date.now()}`;
    const updatedCompany = `${originalCompany} Updated`;
    const updatedPosition = "Senior Frontend Engineer";

    try {
        await page.goto("/");
        const originalCard = await createApplication(page, originalCompany, {
            url: "https://example.com",
        });

        await originalCard.getByRole("link", { name: "查看詳情" }).click();
        await expect(page).toHaveURL(/\/applications\/\d+$/);
        await expect(
            page.getByRole("heading", { name: `公司名稱：${originalCompany}` }),
        ).toBeVisible();

        await page.getByRole("button", { name: "編輯" }).click();
        await page.getByLabel(applicationLabels.company).fill(updatedCompany);
        await page.getByLabel(applicationLabels.position).fill(updatedPosition);
        await page.getByRole("button", { name: "確認" }).click();

        await expect(
            page.getByRole("heading", { name: `公司名稱：${updatedCompany}` }),
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { name: `職位：${updatedPosition}` }),
        ).toBeVisible();
        await expect(
            page.getByRole("button", { name: "編輯" }),
        ).toBeVisible();
    } finally {
        await deleteApplication(page, originalCompany);
        await deleteApplication(page, updatedCompany);
    }
});

test("詳情頁公司名稱空白時顯示錯誤並保留編輯模式", async ({ page }) => {
    const company = `Validation Company ${Date.now()}`;

    try {
        await page.goto("/");
        const card = await createApplication(page, company);

        await card.getByRole("link", { name: "查看詳情" }).click();
        await expect(page).toHaveURL(/\/applications\/\d+$/);

        await page.getByRole("button", { name: "編輯" }).click();
        await page.getByLabel(applicationLabels.company).fill("");
        await page.getByRole("button", { name: "確認" }).click();

        await expect(
            page.getByText(applicationMessages.companyRequired),
        ).toBeVisible();
        await expect(
            page.getByRole("button", { name: "確認" }),
        ).toBeVisible();
        await expect(page.getByLabel(applicationLabels.company)).toHaveValue("");
    } finally {
        await deleteApplication(page, company);
    }
});

test("詳情頁取消編輯時保留原本資料", async ({ page }) => {
    const originalCompany = `Cancel Company ${Date.now()}`;
    const changedCompany = `${originalCompany} Changed`;
    const originalPosition = "Frontend Engineer";
    const changedPosition = "Backend Engineer";

    try {
        await page.goto("/");
        const card = await createApplication(page, originalCompany, {
            position: originalPosition,
        });

        await card.getByRole("link", { name: "查看詳情" }).click();
        await expect(page).toHaveURL(/\/applications\/\d+$/);

        await page.getByRole("button", { name: "編輯" }).click();
        await page.getByLabel(applicationLabels.company).fill(changedCompany);
        await page.getByLabel(applicationLabels.position).fill(changedPosition);
        await page.getByRole("button", { name: "取消" }).click();

        await expect(
            page.getByRole("heading", { name: `公司名稱：${originalCompany}` }),
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { name: `職位：${originalPosition}` }),
        ).toBeVisible();
        await expect(
            page.getByRole("heading", { name: `公司名稱：${changedCompany}` }),
        ).not.toBeVisible();
    } finally {
        await deleteApplication(page, originalCompany);
    }
});
