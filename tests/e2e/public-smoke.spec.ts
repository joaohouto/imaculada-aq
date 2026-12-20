import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PUBLIC_SMOKE_ROUTES = [
  "/",
  "/horarios",
  "/transmissao",
  "/calendario",
  "/tour-360",
  "/noticias",
  "/fotos",
  "/comunidades",
  "/pastorais",
  "/sacramentos",
  "/abimc",
  "/contato",
  "/links",
] as const;

const A11Y_CORE_ROUTES = [
  "/",
  "/horarios",
  "/calendario",
  "/transmissao",
] as const;

test.describe("Smoke público e acessibilidade essencial", () => {
  test("rotas públicas principais respondem 200 e /agenda redireciona para /calendario", async ({
    page,
    request,
  }) => {
    const seedRes = await request.post("/api/e2e/seed");
    expect(seedRes.status()).toBe(200);

    for (const route of PUBLIC_SMOKE_ROUTES) {
      const response = await page.goto(route);
      expect(response?.status(), `Rota ${route} falhou`).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
    }

    await page.goto("/agenda");
    await expect(page).toHaveURL(/\/calendario$/);
  });

  test("rotas centrais passam no axe sem violações sérias ou críticas", async ({
    page,
  }) => {
    for (const route of A11Y_CORE_ROUTES) {
      await page.goto(route, { waitUntil: "networkidle" });
      const axe = await new AxeBuilder({ page }).analyze();
      const serious = axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(serious, `Violações em ${route}`).toEqual([]);
    }
  });
});
