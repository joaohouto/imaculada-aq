import { describe, expect, it } from "vitest";
import { resolveFooterTone } from "@/domain/liturgy/footer-theme";

describe("resolveFooterTone", () => {
  it("retorna 'default' quando não há configuração ou o modo é padrão", () => {
    expect(resolveFooterTone(undefined, "violet")).toBe("default");
    expect(resolveFooterTone({ mode: "default" }, "red")).toBe("default");
  });

  it("acompanha a cor litúrgica do dia no modo liturgical_auto com fallback para default", () => {
    expect(resolveFooterTone({ mode: "liturgical_auto" }, "violet")).toBe(
      "violet",
    );
    expect(resolveFooterTone({ mode: "liturgical_auto" }, "white")).toBe(
      "white",
    );
    expect(resolveFooterTone({ mode: "liturgical_auto" }, undefined)).toBe(
      "default",
    );
  });

  it("usa a cor fixa escolhida no modo liturgical_fixed com fallback para default", () => {
    expect(
      resolveFooterTone(
        { mode: "liturgical_fixed", fixedColor: "rose" },
        "green",
      ),
    ).toBe("rose");
    expect(resolveFooterTone({ mode: "liturgical_fixed" }, "green")).toBe(
      "default",
    );
  });
});
