import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Fundação: acessibilidade e página de estilos", () => {
  test("home não possui violações sérias ou críticas no axe e tem link de pular para o conteúdo", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Paróquia Nossa Senhora da Imaculada Conceição/i,
      }),
    ).toBeVisible();

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", {
      name: /Pular para o conteúdo/i,
    });
    await expect(skipLink).toBeFocused();

    const axeResults = await new AxeBuilder({ page }).analyze();
    const blocking = axeResults.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(blocking).toEqual([]);
  });

  test("/dev/estilos renderiza tokens, botões e arco sem violações no axe", async ({
    page,
  }) => {
    await page.goto("/dev/estilos");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Estilos e tokens visuais/i,
      }),
    ).toBeVisible();

    await expect(
      page
        .getByText("Conceição, Ação, Pão, Às 19h30, Exéquias, ÁÉÍÓÚ ÃÕ Ç")
        .first(),
    ).toBeVisible();

    const axeResults = await new AxeBuilder({ page }).analyze();
    const blocking = axeResults.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(blocking).toEqual([]);
  });
});
