import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Comunidades, pastorais e clero (E8)", () => {
  test("rotas públicas de comunidades, pastorais e párocos respondem 200 e passam no axe", async ({
    page,
    request,
  }) => {
    await request.post("/api/e2e/seed");

    for (const route of [
      "/comunidades",
      "/comunidades/igreja-matriz",
      "/pastorais",
      "/a-paroquia/paroco",
    ]) {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);

      const axe = await new AxeBuilder({ page }).analyze();
      expect(
        axe.violations.filter(
          (v) => v.impact === "serious" || v.impact === "critical",
        ),
      ).toEqual([]);
    }
  });
});
