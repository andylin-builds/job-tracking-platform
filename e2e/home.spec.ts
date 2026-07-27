import { test, expect } from "@playwright/test";
import { applicationLabels } from "@/constants/application";

test("首頁可以正常開啟", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "我的求職追蹤" }))
        .toBeVisible();
});

test("首頁顯示新增表單與搜尋控制項", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByLabel(applicationLabels.company)).toBeVisible();
    await expect(page.getByLabel(applicationLabels.position)).toBeVisible();
    await expect(page.getByRole("searchbox", { name: "搜尋" })).toBeVisible();
    await expect(page.getByRole("button", { name: "新增職缺" })).toBeVisible();
});

test("首頁可以輸入搜尋文字", async ({ page }) => {
    await page.goto("/");

    const searchbox = page.getByRole("searchbox", { name: "搜尋" });
    await searchbox.fill("Frontend");

    await expect(searchbox).toHaveValue("Frontend");
});

test("搜尋公司名稱時只顯示符合條件的職缺", async ({ page }) => {
    const firstCompany = `Search A ${Date.now()}`;
    const secondCompany = `Search B ${Date.now()}`;

    const createApplication = async (company: string) => {
        await page.getByLabel(applicationLabels.company).fill(company);
        await page.getByLabel(applicationLabels.position).fill("Frontend Engineer");
        await page.getByLabel(applicationLabels.url).fill("https://example.com");
        await page.getByRole("button", { name: "新增職缺" }).click();

        await expect(
            page.getByRole("article").filter({ hasText: company }),
        ).toBeVisible();
    };

    const firstCard = page
        .getByRole("article")
        .filter({ hasText: firstCompany });
    const secondCard = page
        .getByRole("article")
        .filter({ hasText: secondCompany });

    try {
        await page.goto("/");
        await createApplication(firstCompany);
        await createApplication(secondCompany);

        const searchbox = page.getByRole("searchbox", { name: "搜尋" });
        await searchbox.fill(firstCompany);

        await expect(firstCard).toBeVisible();
        await expect(secondCard).not.toBeVisible();

        await searchbox.clear();
        await expect(firstCard).toBeVisible();
        await expect(secondCard).toBeVisible();
    } finally {
        await page.goto("/");

        if (await firstCard.count() > 0) {
            await firstCard.getByRole("button", { name: "刪除職缺" }).click();
        }

        if (await secondCard.count() > 0) {
            await secondCard.getByRole("button", { name: "刪除職缺" }).click();
        }
    }
});
