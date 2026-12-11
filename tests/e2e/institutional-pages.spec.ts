import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PUBLIC_INSTITUTIONAL_ROUTES = [
  "/a-paroquia/historia",
  "/a-paroquia/matriz",
  "/abinc",
  "/sacramentos",
  "/sacramentos/batismo",
  "/sacramentos/confissao",
  "/contato",
  "/privacidade",
] as const;

test.describe("Institucional estático, contato e SEO (E2)", () => {
  for (const route of PUBLIC_INSTITUTIONAL_ROUTES) {
    test(`rota ${route} responde 200, tem h1 único e passa no axe`, async ({
      page,
    }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      await expect(page.locator("h1")).toHaveCount(1);

      const axe = await new AxeBuilder({ page }).analyze();
      expect(
        axe.violations.filter(
          (v) => v.impact === "serious" || v.impact === "critical",
        ),
      ).toEqual([]);
    });
  }
});
