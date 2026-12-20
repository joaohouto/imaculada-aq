import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const EXTRA_PUBLIC_ROUTES = [
  "/sacramentos/eucaristia",
  "/sacramentos/crisma",
  "/sacramentos/uncao-dos-enfermos",
  "/sacramentos/matrimonio",
  "/sacramentos/ordem",
  "/sacramentos/exequias",
  "/links",
  "/painel/entrar",
] as const;

const PROTECTED_PANEL_ROUTES = [
  "/painel",
  "/painel/horarios",
  "/painel/agenda",
  "/painel/noticias",
  "/painel/fotos",
  "/painel/links",
  "/painel/avisos",
  "/painel/comunidades",
  "/painel/pastorais",
  "/painel/clero",
  "/painel/midia",
  "/painel/usuarios",
  "/painel/configuracoes",
  "/painel/auditoria",
] as const;

test.describe("E10-1 · Auditoria completa de acessibilidade e teclado", () => {
  test("todas as rotas de sacramentos, /links, /painel/entrar e 404 passam no axe sem violações sérias ou críticas", async ({
    page,
  }) => {
    for (const route of EXTRA_PUBLIC_ROUTES) {
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status(), `Status inesperado em ${route}`).toBe(200);
      await expect(page.locator("h1"), `h1 único em ${route}`).toHaveCount(1);

      const axe = await new AxeBuilder({ page }).analyze();
      const blocking = axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(blocking, `Violações axe em ${route}`).toEqual([]);
    }

    // Página 404 customizada
    const notFoundResponse = await page.goto(
      "/rota-inexistente-auditoria-e10",
      {
        waitUntil: "networkidle",
      },
    );
    expect(notFoundResponse?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveCount(1);
    const axe404 = await new AxeBuilder({ page }).analyze();
    expect(
      axe404.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);
  });

  test("navegação por teclado funciona no skip-link, links de sacramentos e filtros de agenda", async ({
    page,
  }) => {
    // 1. Skip link na Home
    await page.goto("/", { waitUntil: "networkidle" });
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Pular para o conteúdo" });
    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#conteudo-principal$/);

    // 2. Navegação por teclado em /sacramentos -> abre /sacramentos/batismo
    await page.goto("/sacramentos", { waitUntil: "networkidle" });
    const batismoLink = page.locator('a[href="/sacramentos/batismo"]').first();
    await batismoLink.focus();
    await expect(batismoLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/sacramentos\/batismo$/);

    // 3. Filtros de camada em /calendario operáveis por teclado
    await page.goto("/calendario", { waitUntil: "networkidle" });
    const liturgicalFilter = page
      .getByRole("button", { name: /Litúrgico/i })
      .first();
    await liturgicalFilter.focus();
    await expect(liturgicalFilter).toBeFocused();
    const initialPressed = await liturgicalFilter.getAttribute("aria-pressed");
    await page.keyboard.press("Enter");
    const nextPressed = await liturgicalFilter.getAttribute("aria-pressed");
    expect(nextPressed).not.toBe(initialPressed);
  });

  test("todas as rotas protegidas do painel passam no axe e declaram noindex", async ({
    browser,
    baseURL,
  }) => {
    test.setTimeout(90_000);

    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();

    const loginRes = await page.request.post("/api/auth/e2e-login", {
      data: {
        sub: "e2e-sub-admin",
        email: "admin.e2e@paroquia.org.br",
        emailVerified: true,
        name: "Admin E2E",
      },
    });
    expect(loginRes.ok()).toBe(true);

    for (const route of PROTECTED_PANEL_ROUTES) {
      const res = await page.goto(route, { waitUntil: "networkidle" });
      expect(res?.status(), `Status inesperado em ${route}`).toBe(200);

      const robotsMeta = await page
        .locator('meta[name="robots"]')
        .getAttribute("content");
      expect(robotsMeta, `meta robots noindex em ${route}`).toContain(
        "noindex",
      );

      const axe = await new AxeBuilder({ page }).analyze();
      const blocking = axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      );
      expect(blocking, `Violações axe em ${route}`).toEqual([]);
    }

    await context.close();
  });
});
