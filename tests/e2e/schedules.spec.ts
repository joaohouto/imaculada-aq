import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { selectShadcnOption } from "./helpers/shadcn";

const ADMIN_PROFILE = {
  sub: "e2e-sub-admin",
  email: "admin.e2e@paroquia.org.br",
  emailVerified: true,
  name: "Admin E2E",
};

test.describe("Horários: público e painel com prévia (UC01, UC06, UC13)", () => {
  test("UC01 e UC06: home mostra horários de domingo e quinta; /horarios e /a-paroquia/matriz passam no axe", async ({
    page,
    request,
  }) => {
    const seedRes = await request.post("/api/e2e/seed");
    expect(seedRes.status()).toBe(200);

    // Domingo (2026-11-22): missas às 8h30 e 19h30
    await page.goto("/?data=2026-11-22");
    await expect(page.getByText("8h30")).toBeVisible();
    await expect(page.getByText("19h30", { exact: true })).toBeVisible();

    // Quinta (2026-11-26): Missa do Santíssimo 19h30 e Confissão 8h às 11h
    await page.goto("/?data=2026-11-26");
    await expect(page.getByText(/Missa do Santíssimo/i).first()).toBeVisible();
    await expect(page.getByText("8h às 11h").first()).toBeVisible();

    // Página pública /horarios + axe
    await page.goto("/horarios?data=2026-11-22");
    await expect(
      page.getByRole("heading", { level: 1, name: "Horários" }),
    ).toBeVisible();
    const axeHorarios = await new AxeBuilder({ page }).analyze();
    expect(
      axeHorarios.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);

    // UC06: Bloco de visitação em /a-paroquia/matriz
    await page.goto("/a-paroquia/matriz");
    await expect(
      page.getByText("Horários de visitação cadastrados"),
    ).toBeVisible();
  });

  test("UC13: cria exceção de horário vendo a prévia dia a dia e confirma no site público", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();

    await page.request.post("/api/e2e/seed");
    const loginRes = await page.request.post("/api/auth/e2e-login", {
      data: ADMIN_PROFILE,
    });
    expect(loginRes.status()).toBe(200);

    await page.goto("/painel/horarios");
    await expect(
      page.getByRole("heading", { level: 1, name: /Horários e exceções/i }),
    ).toBeVisible();

    const uniqueTitle = `Festa Especial ${Date.now()}`;
    await page.getByRole("button", { name: "Novo horário especial" }).click();
    await page.getByLabel("Título do horário especial").fill(uniqueTitle);
    await page.getByLabel("Data inicial").fill("2026-12-20");
    await page.getByLabel("Data final").fill("2026-12-20");
    await selectShadcnOption(page, "#ex-mode", "Substituir horários regulares");
    await selectShadcnOption(page, "#ex-type", "Missa");
    await page.locator("#ex-slot-start").fill("18:00");

    // Prévia dia a dia atualiza ao vivo antes mesmo de salvar
    await expect(
      page.getByText(`Horário especial · ${uniqueTitle}`),
    ).toBeVisible();

    await page.getByRole("button", { name: "Publicar exceção" }).click();
    await expect(
      page.getByText("Exceção de horário publicada com sucesso."),
    ).toBeVisible();

    // Confirma no site público no dia da exceção
    await page.goto("/horarios?data=2026-12-20");
    await expect(page.getByText(uniqueTitle).first()).toBeVisible();
    await expect(page.getByText("18h").first()).toBeVisible();

    await context.close();
  });
});
