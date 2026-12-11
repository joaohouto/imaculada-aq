import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ADMIN_PROFILE = {
  sub: "e2e-sub-admin",
  email: "admin.e2e@paroquia.org.br",
  emailVerified: true,
  name: "Admin E2E",
};

test.describe("Home, aviso e linktree (UC09, UC17 e E9)", () => {
  test("UC09 e UC17: cria aviso e botões no /links com período e verifica Home + /links + /api/health + axe", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();

    await page.request.post("/api/e2e/seed");
    const healthRes = await page.request.get("/api/health");
    expect(healthRes.status()).toBe(200);

    expect(
      (
        await page.request.post("/api/auth/e2e-login", { data: ADMIN_PROFILE })
      ).status(),
    ).toBe(200);

    // 1. Cria aviso de alerta para 2026-12-15
    const bannerText = `Aviso Especial E2E ${Date.now()}`;
    await page.goto("/painel/avisos");
    await page.getByLabel("Texto do aviso").fill(bannerText);
    await page.locator("#banner-tone").selectOption("alert");
    await page.getByLabel("Início").fill("2026-12-15");
    await page.getByLabel("Fim").fill("2026-12-15");
    await page.getByRole("button", { name: "Publicar aviso" }).click();
    await expect(page.getByText("Aviso publicado com sucesso.")).toBeVisible();

    // Aparece na Home em 2026-12-15 e some em 2026-12-16
    await page.goto("/?data=2026-12-15");
    await expect(page.getByText(bannerText)).toBeVisible();
    await expect(page.getByText("Próximos eventos")).toBeVisible();
    await expect(page.getByText("Últimas notícias")).toBeVisible();
    await expect(page.getByText("Acesso rápido")).toBeVisible();

    const axeHome = await new AxeBuilder({ page }).analyze();
    expect(
      axeHome.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);

    await page.goto("/?data=2026-12-16");
    await expect(page.getByText(bannerText)).toHaveCount(0);

    // 2. Cria botão no /links com período (UC17 + UC09)
    const linkLabel = `Novena Especial ${Date.now()}`;
    await page.goto("/painel/links");
    await page.getByLabel("Texto do botão").fill(linkLabel);
    await page.getByLabel("Destino (caminho ou URL)").fill("/agenda");
    await page.getByLabel("Início (opcional)").fill("2026-12-01");
    await page.getByLabel("Fim (opcional)").fill("2026-12-10");
    await page.getByRole("button", { name: "Adicionar botão" }).click();
    await expect(page.getByText("Link adicionado ao linktree.")).toBeVisible();

    // Dentro do período aparece; fora do período some
    await page.goto("/links?data=2026-12-05");
    await expect(page.getByRole("link", { name: linkLabel })).toBeVisible();

    const axeLinks = await new AxeBuilder({ page }).analyze();
    expect(
      axeLinks.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);

    await page.goto("/links?data=2026-12-20");
    await expect(page.getByRole("link", { name: linkLabel })).toHaveCount(0);

    await context.close();
  });
});
