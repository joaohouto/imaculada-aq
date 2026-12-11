import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ADMIN_PROFILE = {
  sub: "e2e-sub-admin",
  email: "admin.e2e@paroquia.org.br",
  emailVerified: true,
  name: "Admin E2E",
};

// Domingo 2026-11-29 às 19:30 em Campo Grande = 2026-11-29T23:30:00.000Z
const DURING_SUNDAY_MASS = "2026-11-29T23:30:00.000Z";
// Domingo 2026-11-29 às 15:00 em Campo Grande = 2026-11-29T19:00:00.000Z (fora da janela)
const OUTSIDE_WINDOW = "2026-11-29T19:00:00.000Z";

test.describe("Transmissão ao vivo (UC02, UC03, UC15)", () => {
  test("UC02: player de fachada aparece na janela, carrega iframe só após clique e some fora da janela", async ({
    page,
    request,
  }) => {
    await request.post("/api/e2e/seed");

    // Dentro da janela
    await page.goto(
      `/transmissao?agora=${encodeURIComponent(DURING_SUNDAY_MASS)}`,
    );
    await expect(page.getByText("No horário previsto")).toBeVisible();
    // Antes do clique, não existe iframe do YouTube
    await expect(page.locator("iframe")).toHaveCount(0);

    // Após clique, monta iframe no domínio youtube-nocookie.com
    await page
      .getByRole("button", { name: /Carregar player de vídeo/i })
      .click();
    await expect(page.locator("iframe")).toHaveCount(1);
    await expect(page.locator("iframe")).toHaveAttribute(
      "src",
      /youtube-nocookie\.com\/embed\/live_stream/,
    );

    // Fora da janela: sem player, mostra próxima transmissão e botão para o YouTube
    await page.goto(`/transmissao?agora=${encodeURIComponent(OUTSIDE_WINDOW)}`);
    await expect(page.locator("iframe")).toHaveCount(0);
    await expect(page.getByText(/Próxima transmissão prevista/i)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Assistir no YouTube" }),
    ).toBeVisible();

    const axe = await new AxeBuilder({ page }).analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);
  });

  test("UC03 e UC15: marcar 'Hoje não haverá transmissão' oculta o player e desfazer restaura", async ({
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

    // Abre /painel/transmissao no domingo 2026-11-29
    await page.goto(
      `/painel/transmissao?agora=${encodeURIComponent(DURING_SUNDAY_MASS)}`,
    );
    await page
      .getByRole("button", { name: "Hoje não haverá transmissão" })
      .click();
    await expect(
      page.getByText("Cancelamento da transmissão registrado."),
    ).toBeVisible();

    // No site público (/transmissao), mostra aviso e NÃO mostra botão de player
    await page.goto(
      `/transmissao?agora=${encodeURIComponent(DURING_SUNDAY_MASS)}`,
    );
    await expect(page.getByText("Hoje não haverá transmissão.")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Carregar player de vídeo/i }),
    ).toHaveCount(0);

    // Desfaz o cancelamento
    await page.goto(
      `/painel/transmissao?agora=${encodeURIComponent(DURING_SUNDAY_MASS)}`,
    );
    await page.getByRole("button", { name: "Desfazer cancelamento" }).click();
    await expect(
      page.getByText("Cancelamento desfeito. Transmissão restaurada."),
    ).toBeVisible();

    // Player volta a aparecer
    await page.goto(
      `/transmissao?agora=${encodeURIComponent(DURING_SUNDAY_MASS)}`,
    );
    await expect(page.getByText("No horário previsto")).toBeVisible();

    await context.close();
  });
});
