import { expect, type Locator, type Page } from "@playwright/test";
import { applicationLabels } from "@/constants/application";
import type { JobStatus } from "@/types/JobApplication";

type CreateApplicationOptions = {
    position?: string;
    status?: JobStatus;
    url?: string;
};

export function getApplicationCard(page: Page, company: string): Locator {
    return page.getByRole("article").filter({ hasText: company });
}

export async function createApplication(
    page: Page,
    company: string,
    options: CreateApplicationOptions = {},
): Promise<Locator> {
    const position = options.position ?? "Frontend Engineer";

    await page.getByLabel(applicationLabels.company).fill(company);
    await page.getByLabel(applicationLabels.position).fill(position);

    if (options.url) {
        await page.getByLabel(applicationLabels.url).fill(options.url);
    }

    if (options.status) {
        await page
            .getByLabel(applicationLabels.status, { exact: true })
            .selectOption(options.status);
    }

    await page.getByRole("button", { name: "新增職缺" }).click();

    const card = getApplicationCard(page, company);
    await expect(card).toBeVisible();
    return card;
}

export async function deleteApplication(page: Page, company: string): Promise<void> {
    await page.goto("/");

    const card = getApplicationCard(page, company);
    if (await card.count() > 0) {
        await card.getByRole("button", { name: "刪除職缺" }).click();
        await expect(card).not.toBeVisible();
    }
}
