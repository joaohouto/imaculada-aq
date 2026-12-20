import { expect, test } from "@playwright/test";

const ADMIN_PROFILE = {
  sub: "e2e-sub-admin",
  email: "admin.e2e@paroquia.org.br",
  emailVerified: true,
  name: "Admin E2E",
};

const UNAUTHORIZED_PROFILE = {
  sub: "e2e-sub-stranger",
  email: "nao-autorizado@example.com",
  emailVerified: true,
  name: "Visitante",
};

test.describe("Segurança e acesso do painel", () => {
  test("visitante sem sessão é redirecionado para /painel/entrar", async ({
    page,
  }) => {
    await page.goto("/painel");
    await expect(page).toHaveURL(/\/painel\/entrar$/);
  });

  test("e-mail fora da allowlist é barrado (403) e admin autenticado acessa o painel", async ({
    browser,
    baseURL,
  }) => {
    const strangerCtx = await browser.newContext({ baseURL });
    const strangerRes = await strangerCtx.request.post("/api/auth/e2e-login", {
      data: UNAUTHORIZED_PROFILE,
    });
    expect(strangerRes.status()).toBe(403);
    await strangerCtx.close();

    const adminCtx = await browser.newContext({ baseURL });
    const adminPage = await adminCtx.newPage();
    await adminPage.request.post("/api/e2e/seed");
    const adminLogin = await adminPage.request.post("/api/auth/e2e-login", {
      data: ADMIN_PROFILE,
    });
    expect(adminLogin.status()).toBe(200);

    await adminPage.goto("/painel");
    await expect(adminPage).toHaveURL(/\/painel$/);
    await adminPage.goto("/painel/horarios");
    await expect(adminPage.locator("h1")).toBeVisible();
    await adminCtx.close();
  });
});
