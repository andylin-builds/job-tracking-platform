import { test, expect } from "@playwright/test";
import { applicationLabels } from "@/constants/application";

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
