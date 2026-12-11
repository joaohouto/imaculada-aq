import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ADMIN_PROFILE = {
  sub: "e2e-sub-admin",
  email: "admin.e2e@paroquia.org.br",
  emailVerified: true,
  name: "Admin E2E",
};

test.describe("Fotos e álbuns (UC05 e UC14)", () => {
  test("UC14 e UC05: cadastra álbum válido, rejeita domínio inválido, filtra por ano e abre link em nova aba com rel seguro", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();

    expect(
      (
        await page.request.post("/api/auth/e2e-login", { data: ADMIN_PROFILE })
      ).status(),
    ).toBe(200);

    await page.goto("/painel/fotos");

    // 1. Tenta cadastrar link inválido -> rejeitado
    await page.getByLabel("Título do álbum").fill("Álbum Inválido");
    await page.getByLabel("Data da celebração").fill("2026-12-08");
    await page
      .getByLabel("Link do álbum (HTTPS)")
      .fill("https://evil.example.com/pasta");
    await page.getByRole("button", { name: "Cadastrar álbum" }).click();
    await expect(page.getByText(/Domínio não permitido/i)).toBeVisible();

    // 2. Cadastra álbum válido no Google Drive com containsMinors
    const uniqueTitle = `Novena Fotos ${Date.now()}`;
    await page.getByLabel("Título do álbum").fill(uniqueTitle);
    await page.getByLabel("Data da celebração").fill("2026-12-08");
    await page
      .getByLabel("Link do álbum (HTTPS)")
      .fill("https://drive.google.com/drive/folders/e2e-novena-2026");
    await page.locator("#album-minors").check();
    await page.getByRole("button", { name: "Cadastrar álbum" }).click();
    await expect(page.getByText("Álbum cadastrado com sucesso.")).toBeVisible();

    // 3. No site público (/fotos), filtra por ano via URL e verifica link seguro + aviso de menores + axe
    await page.goto("/fotos?ano=2026");
    await expect(page.getByText(uniqueTitle)).toBeVisible();
    await expect(
      page.getByText(/Uso respeitoso de imagem/i).first(),
    ).toBeVisible();

    const albumCard = page
      .locator('[data-slot="card"]')
      .filter({ hasText: uniqueTitle });
    const driveLink = albumCard.getByRole("link", {
      name: /Abrir álbum no Google Drive/i,
    });
    await expect(driveLink).toHaveAttribute("target", "_blank");
    await expect(driveLink).toHaveAttribute("rel", /noopener/);
    await expect(driveLink).toHaveAttribute("rel", /noreferrer/);

    const axe = await new AxeBuilder({ page }).analyze();
    expect(
      axe.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);

    await context.close();
  });
});
