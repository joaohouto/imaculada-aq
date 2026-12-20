import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Tour Virtual 360°", () => {
  test("atalho na Home leva para /tour-360 em tela cheia sem header/footer e passa no axe", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Tour 360°" }).first().click();
    await expect(page).toHaveURL(/\/tour-360$/);

    await expect(page.locator("header")).toHaveCount(0);
    await expect(page.locator("footer")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Voltar" })).toBeVisible();

    const axe = await new AxeBuilder({ page }).analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);
  });
});
