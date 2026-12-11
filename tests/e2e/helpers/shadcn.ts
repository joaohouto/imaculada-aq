import type { Page } from "@playwright/test";

export async function selectShadcnOption(
  page: Page,
  triggerSelector: string,
  optionLabel: string,
): Promise<void> {
  await page.locator(triggerSelector).click();
  await page.getByRole("option", { name: optionLabel, exact: true }).click();
}
