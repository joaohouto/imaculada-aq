import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { selectShadcnOption } from "./helpers/shadcn";

const ADMIN_PROFILE = {
  sub: "e2e-sub-admin",
  email: "admin.e2e@paroquia.org.br",
  emailVerified: true,
  name: "Admin E2E",
};

test.describe("Painel: autenticação, usuários e auditoria (UC10, UC11, UC19)", () => {
  test("UC10: redireciona não autenticado e nega e-mail desconhecido", async ({
    page,
    request,
  }) => {
    await page.goto("/painel");
    await expect(page).toHaveURL(/\/painel\/entrar/);

    const robotsMeta = page.locator('meta[name="robots"]');
    await expect(robotsMeta).toHaveAttribute("content", /noindex/i);

    const denied = await request.post("/api/auth/e2e-login", {
      data: {
        sub: "e2e-sub-intruso",
        email: "intruso@example.com",
        emailVerified: true,
        name: "Intruso",
      },
    });
    expect(denied.status()).toBe(403);
  });

  test("UC11 e UC19: admin convida usuário, convidado entra sem acesso a /usuarios, e desativação bloqueia imediatamente", async ({
    browser,
    baseURL,
  }) => {
    const uniqueEmail = `pascom.${Date.now()}.${Math.floor(Math.random() * 1000)}@paroquia.org.br`;
    const uniqueSub = `e2e-sub-pascom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // 1. Admin entra via bootstrap ADMIN_EMAILS
    const adminContext = await browser.newContext({ baseURL });
    const adminPage = await adminContext.newPage();

    const adminLogin = await adminPage.request.post("/api/auth/e2e-login", {
      data: ADMIN_PROFILE,
    });
    expect(adminLogin.status()).toBe(200);

    await adminPage.goto("/painel/usuarios");
    await expect(
      adminPage.getByRole("heading", { level: 1, name: /Usuários e acessos/i }),
    ).toBeVisible();

    // Auditoria axe na tela de usuários
    const axeUsers = await new AxeBuilder({ page: adminPage }).analyze();
    expect(
      axeUsers.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);

    // 2. Admin convida usuário Pascom
    await adminPage.getByRole("button", { name: "Convidar pessoa" }).click();
    await adminPage.getByLabel("Nome").fill("Voluntário E2E");
    await adminPage.getByLabel("E-mail Google").fill(uniqueEmail);
    await selectShadcnOption(adminPage, "#invite-role", "Pascom");
    await adminPage.getByRole("button", { name: "Convidar usuário" }).click();

    await expect(adminPage.getByText(uniqueEmail)).toBeVisible();

    // 3. Convidado entra em outro contexto
    const memberContext = await browser.newContext({ baseURL });
    const memberPage = await memberContext.newPage();

    const memberLogin = await memberPage.request.post("/api/auth/e2e-login", {
      data: {
        sub: uniqueSub,
        email: uniqueEmail,
        emailVerified: true,
        name: "Voluntário E2E",
      },
    });
    expect(memberLogin.status()).toBe(200);

    await memberPage.goto("/painel");
    await expect(
      memberPage.getByRole("heading", {
        level: 1,
        name: /Olá, Voluntário E2E/i,
      }),
    ).toBeVisible();

    // Menu não mostra Usuários nem Auditoria
    await expect(
      memberPage.getByRole("link", { name: "Usuários" }),
    ).toHaveCount(0);

    // Acesso direto por URL a /painel/usuarios é barrado no servidor (403)
    await memberPage.goto("/painel/usuarios");
    await expect(memberPage).toHaveURL(/\/painel\/proibido/);

    // 4. Admin desativa o usuário (UC19)
    await adminPage.goto("/painel/usuarios");
    const memberCard = adminPage
      .locator('[data-slot="card"]')
      .filter({ hasText: uniqueEmail });
    await memberCard.getByRole("button", { name: "Desativar usuário" }).click();
    await expect(
      adminPage.getByText("Usuário desativado imediatamente."),
    ).toBeVisible();

    // 5. Na próxima requisição com a sessão aberta, o usuário desativado perde acesso imediatamente
    await memberPage.goto("/painel");
    await expect(memberPage).toHaveURL(/\/painel\/entrar/);

    // 6. Admin consulta log de auditoria e confirma registro
    await adminPage.goto("/painel/auditoria?entityType=user");
    await expect(
      adminPage.getByRole("heading", { level: 1, name: /Log de auditoria/i }),
    ).toBeVisible();
    await expect(adminPage.getByText(uniqueEmail).first()).toBeVisible();

    await adminContext.close();
    await memberContext.close();
  });
});
