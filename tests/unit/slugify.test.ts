import { describe, expect, it } from "vitest";
import { resolveUniqueSlug, slugify } from "@/domain/slug/slugify";

describe("slugify e resolveUniqueSlug (docs/05)", () => {
  it("remove acentos, cedilha, pontuação e normaliza espaços", () => {
    expect(slugify("Novena e Festa da Padroeira — Conceição!")).toBe(
      "novena-e-festa-da-padroeira-conceicao",
    );
    expect(slugify("  Ação, Pão & Exéquias  ")).toBe("acao-pao-exequias");
  });

  it("retorna vazio para título somente com símbolos e usa fallback em resolveUniqueSlug", () => {
    expect(slugify("!!! --- ???")).toBe("");
    expect(resolveUniqueSlug("!!!", new Set(), "evento")).toBe("evento");
  });

  it("resolve colisões acrescentando sufixo numérico incremental", () => {
    const existing = new Set(["cerco-de-jerico", "cerco-de-jerico-2"]);
    expect(resolveUniqueSlug("Cerco de Jericó", existing)).toBe(
      "cerco-de-jerico-3",
    );
  });
});
