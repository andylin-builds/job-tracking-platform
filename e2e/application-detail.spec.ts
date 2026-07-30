import { test, expect } from "@playwright/test";
import {
    applicationLabels,
    applicationMessages,
} from "@/constants/application";

test("找不到職缺時詳情頁顯示錯誤訊息", async ({ page }) => {
    await page.goto("/applications/2147483647");

    await expect(page.getByText("查無此職缺")).toBeVisible();
});

test("詳情頁可以編輯公司名稱與職位", async ({ page }) => {
    const originalCompany = `Edit Company ${Date.now()}`;
    const updatedCompany = `${originalCompany} Updated`;
    const updatedPosition = "Senior Frontend Engineer";

    const originalCard = page
        .getByRole("article")
        .filter({ hasText: originalCompany });
    const updatedCard = page
        .getByRole("article")
        .filter({ hasText: updatedCompany });

    try {
        await page.goto("/");
        await page.getByLabel(applicationLabels.company).fill(originalCompany);
        await page.getByLabel(applicationLabels.position).fill("Frontend Engineer");
        await page.getByLabel(applicationLabels.url).fill("https://example.com");
        await page.getByRole("button", { name: "新增職缺" }).click();
        await expect(originalCard).toBeVisible();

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
        await page.goto("/");

        if (await updatedCard.count() > 0) {
            await updatedCard.getByRole("button", { name: "刪除職缺" }).click();
            await expect(updatedCard).not.toBeVisible();
        } else if (await originalCard.count() > 0) {
            await originalCard.getByRole("button", { name: "刪除職缺" }).click();
            await expect(originalCard).not.toBeVisible();
        }
    }
});

test("詳情頁公司名稱空白時顯示錯誤並保留編輯模式", async ({ page }) => {
    const company = `Validation Company ${Date.now()}`;

    const card = page
        .getByRole("article")
        .filter({ hasText: company });

    try {
        await page.goto("/");
        await page.getByLabel(applicationLabels.company).fill(company);
        await page.getByLabel(applicationLabels.position).fill("Frontend Engineer");
        await page.getByRole("button", { name: "新增職缺" }).click();
        await expect(card).toBeVisible();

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
        await page.goto("/");

        if (await card.count() > 0) {
            await card.getByRole("button", { name: "刪除職缺" }).click();
            await expect(card).not.toBeVisible();
        }
    }
});

test("詳情頁取消編輯時保留原本資料", async ({ page }) => {
    const originalCompany = `Cancel Company ${Date.now()}`;
    const changedCompany = `${originalCompany} Changed`;
    const originalPosition = "Frontend Engineer";
    const changedPosition = "Backend Engineer";

    const card = page
        .getByRole("article")
        .filter({ hasText: originalCompany });

    try {
        await page.goto("/");
        await page.getByLabel(applicationLabels.company).fill(originalCompany);
        await page.getByLabel(applicationLabels.position).fill(originalPosition);
        await page.getByRole("button", { name: "新增職缺" }).click();
        await expect(card).toBeVisible();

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
        await page.goto("/");

        if (await card.count() > 0) {
            await card.getByRole("button", { name: "刪除職缺" }).click();
            await expect(card).not.toBeVisible();
        }
    }
});
