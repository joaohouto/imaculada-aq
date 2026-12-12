import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { selectShadcnOption } from "./helpers/shadcn";

const ADMIN_PROFILE = {
  sub: "e2e-sub-admin",
  email: "admin.e2e@paroquia.org.br",
  emailVerified: true,
  name: "Admin E2E",
};

test.describe("Notícias, ABIMC e IDOR (UC08, UC12, UC18)", () => {
  test("UC08, UC12 e UC18: coordenador publica notícia da própria pastoral, outro coordenador sofre 403 por URL direta, despublicar retorna 404 e campanha ABIMC fixada aparece em /abimc", async ({
    browser,
    baseURL,
  }) => {
    const suffix = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const coordAEmail = `coorda.${suffix}@paroquia.org.br`;
    const coordBEmail = `coordb.${suffix}@paroquia.org.br`;
    const pastoralAName = `Pastoral A ${suffix}`;
    const pastoralBName = `Pastoral B ${suffix}`;

    // 1. Admin entra e cria duas pastorais distintas para vincular aos coordenadores (R1-06)
    const adminCtx = await browser.newContext({ baseURL });
    const adminPage = await adminCtx.newPage();
    expect(
      (
        await adminPage.request.post("/api/auth/e2e-login", {
          data: ADMIN_PROFILE,
        })
      ).status(),
    ).toBe(200);

    await adminPage.goto("/painel/pastorais");
    await adminPage.getByRole("button", { name: "Nova pastoral" }).click();
    await adminPage.getByLabel("Nome").fill(pastoralAName);
    await adminPage.getByRole("button", { name: "Cadastrar pastoral" }).click();
    await expect(adminPage.getByText(pastoralAName)).toBeVisible();

    await adminPage.getByRole("button", { name: "Nova pastoral" }).click();
    await adminPage.getByLabel("Nome").fill(pastoralBName);
    await adminPage.getByRole("button", { name: "Cadastrar pastoral" }).click();
    await expect(adminPage.getByText(pastoralBName)).toBeVisible();

    // 2. Admin convida Coordenador A e Coordenador B selecionando pastorais pelo nome
    await adminPage.goto("/painel/usuarios");
    await adminPage.getByRole("button", { name: "Convidar pessoa" }).click();
    await adminPage.getByLabel("Nome").fill("Coord A");
    await adminPage.getByLabel("E-mail Google").fill(coordAEmail);
    await selectShadcnOption(adminPage, "#invite-role", "Coordenador");
    await adminPage.getByRole("dialog").getByLabel(pastoralAName).check();
    await adminPage.getByRole("button", { name: "Convidar usuário" }).click();
    await expect(adminPage.getByText(coordAEmail)).toBeVisible();

    await adminPage.getByRole("button", { name: "Convidar pessoa" }).click();
    await adminPage.getByLabel("Nome").fill("Coord B");
    await adminPage.getByLabel("E-mail Google").fill(coordBEmail);
    await selectShadcnOption(adminPage, "#invite-role", "Coordenador");
    await adminPage.getByRole("dialog").getByLabel(pastoralBName).check();
    await adminPage.getByRole("button", { name: "Convidar usuário" }).click();
    await expect(adminPage.getByText(coordBEmail)).toBeVisible();

    // 2. Coordenador A publica notícia ABIMC fixada na própria pastoral (UC12)
    const coordACtx = await browser.newContext({ baseURL });
    const coordAPage = await coordACtx.newPage();
    expect(
      (
        await coordAPage.request.post("/api/auth/e2e-login", {
          data: {
            sub: `sub-coorda-${suffix}`,
            email: coordAEmail,
            emailVerified: true,
            name: "Coord A",
          },
        })
      ).status(),
    ).toBe(200);

    const postTitle = `Campanha Agasalho ${suffix}`;
    await coordAPage.goto("/painel/noticias");
    await coordAPage.getByRole("button", { name: "Nova notícia" }).click();
    await coordAPage.getByLabel("Título", { exact: true }).fill(postTitle);
    await coordAPage
      .getByLabel("Resumo curto")
      .fill("Doação de agasalhos e cobertores na secretaria paroquial.");
    await selectShadcnOption(coordAPage, "#post-category", "ABIMC");
    await coordAPage.locator("#post-pinned").check();
    await coordAPage.getByRole("button", { name: "Publicar notícia" }).click();
    await expect(
      coordAPage.getByText("Notícia publicada com sucesso."),
    ).toBeVisible();

    // Captura URL de edição da notícia do Coordenador A
    const editLink = coordAPage.getByRole("link", { name: postTitle });
    const editHref = await editLink.getAttribute("href");
    expect(editHref).toMatch(/^\/painel\/noticias\/[a-f0-9]{24}$/);

    // 3. Coordenador B tenta acessar edição da notícia da pastoral A por URL direta -> 403 (/painel/proibido)
    const coordBCtx = await browser.newContext({ baseURL });
    const coordBPage = await coordBCtx.newPage();
    expect(
      (
        await coordBPage.request.post("/api/auth/e2e-login", {
          data: {
            sub: `sub-coordb-${suffix}`,
            email: coordBEmail,
            emailVerified: true,
            name: "Coord B",
          },
        })
      ).status(),
    ).toBe(200);

    await coordBPage.goto(editHref!);
    await expect(coordBPage).toHaveURL(/\/painel\/proibido/);

    // 4. Público vê em /abimc (Campanhas em destaque) e em /noticias/[slug] (UC08 + E6-5)
    await adminPage.goto("/abimc");
    await expect(adminPage.getByText("Campanhas em destaque")).toBeVisible();
    await expect(adminPage.getByText(postTitle)).toBeVisible();

    await adminPage.goto("/noticias");
    await adminPage
      .getByRole("link", { name: "Ler notícia completa" })
      .first()
      .click();
    await expect(
      adminPage.getByRole("heading", { level: 1, name: postTitle }),
    ).toBeVisible();
    const publicPostUrl = adminPage.url();

    const axePost = await new AxeBuilder({ page: adminPage }).analyze();
    expect(
      axePost.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical",
      ),
    ).toEqual([]);

    // 5. Coordenador A despublica (UC18) -> página pública retorna 404
    await coordAPage.goto("/painel/noticias", { waitUntil: "networkidle" });
    const postCard = coordAPage
      .locator('[data-slot="card"]')
      .filter({ hasText: postTitle });
    await postCard.getByRole("button", { name: "Despublicar" }).click();
    await expect(coordAPage.getByText("Notícia despublicada.")).toBeVisible();

    const afterUnpublish = await adminPage.goto(publicPostUrl);
    expect(afterUnpublish?.status()).toBe(404);

    // 6. R1-08: Arquivar -> Mostrar arquivadas -> Restaurar -> Excluir definitivamente (admin)
    await postCard.getByRole("button", { name: "Arquivar" }).click();
    await expect(coordAPage.getByText("Notícia arquivada.")).toBeVisible();

    await coordAPage
      .getByRole("button", { name: /Mostrar arquivadas/i })
      .click();
    const archivedCard = coordAPage
      .locator('[data-slot="card"]')
      .filter({ hasText: postTitle });
    await archivedCard.getByRole("button", { name: "Restaurar" }).click();
    await expect(
      coordAPage.getByText("Notícia restaurada como rascunho."),
    ).toBeVisible();

    await adminPage.goto("/painel/noticias");
    const adminPostCard = adminPage
      .locator('[data-slot="card"]')
      .filter({ hasText: postTitle });
    await adminPostCard.getByRole("button", { name: "Excluir" }).click();
    await adminPage.getByRole("button", { name: "Confirmar exclusão" }).click();
    await expect(
      adminPage.getByText("Notícia excluída definitivamente."),
    ).toBeVisible();

    await adminCtx.close();
    await coordACtx.close();
    await coordBCtx.close();
  });
});
