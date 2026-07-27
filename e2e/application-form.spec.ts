import {
    applicationLabels,
    applicationMessages as message,
} from "@/constants/application";
import { test, expect } from "@playwright/test";


test("公司名稱空白時顯示錯誤", async ({ page }) => {
    await page.goto("/");

    await page.getByLabel(applicationLabels.position).fill("Frontend Engineer");
    await page.getByRole("button", { name: "新增職缺" }).click();

    await expect(page.getByText(message.companyRequired)).toBeVisible();
});

test("公司和職位正常但網址錯誤時顯示網址錯誤", async ({ page }) => {
    await page.goto("/");

    await page.getByLabel(applicationLabels.company).fill("OpenAI");
    await page.getByLabel(applicationLabels.position).fill("FrontEnd Engineer");
    await page.getByLabel(applicationLabels.url).fill("abbcdefg");

    await page.getByRole("button", { name: "新增職缺" }).click();

    await expect(page.getByText(message.invalidUrl)).toBeVisible();
});

test("職位空白時顯示錯誤", async ({ page }) => {
    await page.goto("/");

    await page.getByLabel(applicationLabels.company).fill("OpenAI");
    await page.getByRole("button", { name: "新增職缺" }).click();

    await expect(page.getByText(message.positionRequired)).toBeVisible();
});

test("備註超過長度限制時顯示錯誤", async ({ page }) => {
    await page.goto("/");

    await page.getByLabel(applicationLabels.company).fill("OpenAI");
    await page.getByLabel(applicationLabels.position).fill("Frontend Engineer");
    await page.getByLabel(applicationLabels.notes).fill("a".repeat(1001));
    await page.getByRole("button", { name: "新增職缺" }).click();

    await expect(page.getByText(message.notesTooLong)).toBeVisible();
});
