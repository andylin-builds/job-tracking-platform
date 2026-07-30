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

test("填寫表單 → POST API → PostgreSQL 儲存 → 首頁顯示新職缺", async ({ page }) => {
    const company = `E2E Company ${Date.now()}`;
    await page.goto("/");
    await page.getByLabel(applicationLabels.company).fill(company);
    await page.getByLabel(applicationLabels.position).fill("Frontend Engineer");
    await page.getByLabel(applicationLabels.url).fill("https://example.com");
    await page.getByRole("button", { name: "新增職缺" }).click();

    const card = page.getByRole("article").filter({ hasText: company });
    await expect(card).toBeVisible();

    // 清理測試資料，避免污染本機資料庫
    await card.getByRole("button", { name: "刪除職缺" }).click();
    await expect(card).not.toBeVisible();
});

test("新增職缺 → 修改 status → 確認狀態更新 → 開啟詳情頁 → 新增事件 → 刪除事件", async ({ page }) => {
    const company = `E2E Company ${Date.now()}`;
    const card = page.getByRole("article").filter({ hasText: company });

    try {
        await page.goto("/");
        await page.getByLabel(applicationLabels.company).fill(company);
        await page.getByLabel(applicationLabels.position).fill("Frontend Engineer");
        await page.getByLabel(applicationLabels.url).fill("https://example.com");
        await page.getByRole("button", { name: "新增職缺" }).click();
        await expect(card).toBeVisible();

        // 狀態更新：要選擇職缺卡片裡的 select，不是新增表單的 select
        const statusSelect = card.getByLabel("更新職缺狀態：");
        await statusSelect.selectOption("APPLIED");
        await expect(statusSelect).toHaveValue("APPLIED");
        await expect(card).toContainText("已投遞");

        // 開啟詳情頁
        await card.getByRole("link", { name: "查看詳情" }).click();
        await expect(page).toHaveURL(/\/applications\/\d+$/);

        // 新增事件
        const note = `E2E 測試事件 ${Date.now()}`;
        await page.getByLabel("新增事件：").selectOption("INTERVIEW");
        await page.getByLabel("備註：").fill(note);
        await page.getByRole("button", { name: "新增事件" }).click();

        const eventCard = page.getByRole("article").filter({ hasText: note });
        await expect(eventCard).toBeVisible();
        await expect(eventCard).toContainText("面試");

        // 刪除事件
        page.once("dialog", async (dialog) => {
            await dialog.accept();
        });
        await eventCard.getByRole("button", { name: "刪除" }).click();
        await expect(eventCard).not.toBeVisible();
    } finally {
        // 即使測試中途失敗，也嘗試清理測試職缺
        await page.goto("/");
        if (await card.count() > 0) {
            await card.getByRole("button", { name: "刪除職缺" }).click();
            await expect(card).not.toBeVisible();
        }
    }
});

test("建立一筆 SAVED 職缺 -> 建立一筆 APPLIED 職缺 -> 點擊「已投遞」-> 確認 APPLIED 顯示 -> 確認 SAVED 隱藏 -> 點擊「全部」-> 確認兩筆重新顯示", async ({ page }) => {
    const savedCompany = `E2E Company ${Date.now()}`;
    const appliedCompany = `E2E CompanyB ${Date.now()}`;

    const savedCard = page.getByRole("article").filter({ hasText: savedCompany });
    const appliedCard = page.getByRole("article").filter({ hasText: appliedCompany });

    try {
        await page.goto("/");

        await page.getByLabel(applicationLabels.company).fill(savedCompany);
        await page.getByLabel(applicationLabels.position).fill("FrontEnd Engineer");
        await page.getByRole("button", { name: "新增職缺" }).click();
        await expect(savedCard).toBeVisible();

        await page.getByLabel(applicationLabels.company).fill(appliedCompany);
        await page.getByLabel(applicationLabels.position).fill("FrontEnd Engineer");
        await page
            .getByLabel(applicationLabels.status, { exact: true })
            .selectOption("APPLIED");
        await page.getByRole("button", { name: "新增職缺" }).click();
        await expect(appliedCard).toBeVisible();

        await page.getByRole("button", { name: "已投遞" }).click();
        await expect(appliedCard).toBeVisible();
        await expect(savedCard).not.toBeVisible();

        await page.getByRole("button", { name: "全部" }).click();
        await expect(appliedCard).toBeVisible();
        await expect(savedCard).toBeVisible();
    } finally {
        await page.goto("/");
        if (await savedCard.count() > 0) {
            await savedCard.getByRole("button", { name: "刪除職缺" }).click();
            await expect(savedCard).not.toBeVisible();
        }
        if (await appliedCard.count() > 0) {
            await appliedCard.getByRole("button", { name: "刪除職缺" }).click();
            await expect(appliedCard).not.toBeVisible();
        }
    }
});
