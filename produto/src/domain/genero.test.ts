import { describe, expect, it } from "vitest";
import { aplicarGenero } from "./genero";

const modelo = "Com a síntese das características pessoais {da_aluno}, vamos ao relato do período em que {ele} esteve conosco. {Ele} é {nome}.";

describe("aplicarGenero", () => {
  it("flexiona no masculino e no feminino", () => {
    expect(aplicarGenero(modelo, "M", "Lucas")).toBe(
      "Com a síntese das características pessoais do aluno, vamos ao relato do período em que ele esteve conosco. Ele é Lucas.",
    );
    expect(aplicarGenero(modelo, "F", "Sofia")).toBe(
      "Com a síntese das características pessoais da aluna, vamos ao relato do período em que ela esteve conosco. Ela é Sofia.",
    );
  });

  it("recusa marcador desconhecido", () => {
    expect(() => aplicarGenero("{aluninho}", "M", "Lucas")).toThrow(/desconhecido/);
  });
});
