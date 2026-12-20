import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { selectShadcnOption } from "./helpers/shadcn";

const ADMIN_PROFILE = {
  sub: "e2e-sub-admin",
  email: "admin.e2e@paroquia.org.br",
  emailVerified: true,
  name: "Admin E2E",
};

test.describe("Calendário paroquial (UC04 e UC16)", () => {
  test("UC04: /calendario exibe visualização mensal, redireciona de /agenda e passa no axe", async ({
    page,
    request,
  }) => {
    await request.post("/api/e2e/seed");

    await page.goto("/agenda");
    await expect(page).toHaveURL(/\/calendario$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Calendário" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Mês anterior" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Próximo mês" }),
    ).toBeVisible();

    const axe = await new AxeBuilder({ page }).analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);
  });

  test("UC16: admin cadastra edição anual e clona edição do próximo ano no painel", async ({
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

    await page.goto("/painel/agenda");
    const uniqueName = `Encontro E2E ${Date.now()}`;
    await page.getByRole("button", { name: "Nova série" }).click();
    await page.getByLabel("Nome da série").fill(uniqueName);
    await page.getByRole("button", { name: "Criar série" }).click();
    await expect(
      page.getByText("Série de evento criada com sucesso."),
    ).toBeVisible();

    // Cadastra edição 2027 na nova série
    await page.getByRole("button", { name: "Nova edição anual" }).click();
    await selectShadcnOption(page, "#occ-series", uniqueName);
    await page.locator("#occ-year").fill("2027");
    await selectShadcnOption(page, "#occ-status", "Confirmado");
    await page.locator("#occ-start").fill("2027-07-10");
    await page.locator("#occ-location").fill("Igreja Matriz");
    await page.getByRole("button", { name: "Salvar edição" }).click();
    await expect(
      page.getByText("Edição do evento cadastrada com sucesso."),
    ).toBeVisible();

    // Clona edição 2028 (UC16)
    const seriesCard = page
      .locator('[data-slot="card"]')
      .filter({ hasText: uniqueName });
    await seriesCard
      .getByRole("button", { name: "Criar edição de 2028" })
      .click();
    await expect(
      page.getByText('Edição de 2028 criada com status "a confirmar".'),
    ).toBeVisible();

    // Confirma que a página pública da edição 2028 abre
    await seriesCard.getByRole("link", { name: "Edição 2028" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: `${uniqueName} 2028` }),
    ).toBeVisible();

    await context.close();
  });
});
