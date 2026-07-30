import { expect, type Locator, type Page } from "@playwright/test";
import { applicationLabels } from "@/constants/application";
import type { JobStatus } from "@/types/JobApplication";

type CreateApplicationOptions = {
    position?: string;
    status?: JobStatus;
    url?: string;
};

export function getApplicationCard(page: Page, company: string): Locator {
    return page.getByRole("article").filter({
        has: page.getByRole("heading", {
            name: `公司：${company}`,
            exact: true,
        }),
    });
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

    const applicationId = await page.evaluate(async (targetCompany) => {
        const response = await fetch("/api/applications");
        const applications: { id: number; company: string; }[] =
            await response.json();

        return applications.find(
            (application) => application.company === targetCompany,
        )?.id ?? null;
    }, company);

    if (applicationId !== null) {
        const deleteStatus = await page.evaluate(async (id) => {
            const response = await fetch(`/api/applications/${id}`, {
                method: "DELETE",
            });
            return response.status;
        }, applicationId);

        expect([200, 204]).toContain(deleteStatus);
        await page.reload();
    }

    await expect(getApplicationCard(page, company)).not.toBeVisible();
}
