import { describe, expect, it } from "vitest";
import { listMdxFiles, scanContentTodos } from "@/lib/mdx";

describe("Conteúdo MDX e verificação de TODO(conteudo)", () => {
  it("lista os arquivos MDX institucionais e os 8 sacramentos", () => {
    const files = listMdxFiles();
    expect(files).toContain("historia.mdx");
    expect(files).toContain("matriz.mdx");
    expect(files).toContain("abinc.mdx");
    expect(files).toContain("privacidade.mdx");

    const sacramentSlugs = [
      "batismo",
      "eucaristia",
      "crisma",
      "confissao",
      "uncao-dos-enfermos",
      "matrimonio",
      "ordem",
      "exequias",
    ];
    for (const slug of sacramentSlugs) {
      expect(files).toContain(`sacramentos/${slug}.mdx`);
    }
  });

  it("detecta pendências TODO(conteudo) e falha quando REQUIRE_COMPLETE_CONTENT=true", () => {
    const todos = scanContentTodos();
    expect(Array.isArray(todos)).toBe(true);

    if (process.env.REQUIRE_COMPLETE_CONTENT === "true") {
      expect(
        todos,
        `Restam marcadores TODO(conteudo) antes do go-live:\n${todos
          .map((item) => `  - ${item.file}:${item.line} ${item.text}`)
          .join("\n")}`,
      ).toEqual([]);
    }
  });
});
