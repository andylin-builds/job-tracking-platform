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
