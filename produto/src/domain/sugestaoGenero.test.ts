import { describe, expect, it } from "vitest";
import { sugerirGenero } from "./sugestaoGenero";

describe("sugestão de gênero pelo primeiro nome", () => {
  it("sugere para nomes comuns, com ou sem acento e sobrenome", () => {
    expect(sugerirGenero("Helena Costa Ribeiro")).toBe("F");
    expect(sugerirGenero("Cecilia")).toBe("F");
    expect(sugerirGenero("Cecília Barros")).toBe("F");
    expect(sugerirGenero("Miguel Andrade")).toBe("M");
    expect(sugerirGenero("João Pedro Lima")).toBe("M");
    expect(sugerirGenero("Maria Eduarda Souza")).toBe("F");
  });

  it("não sugere para nomes ambíguos, desconhecidos ou só a inicial", () => {
    expect(sugerirGenero("Ariel Souza")).toBeNull();
    expect(sugerirGenero("Sasha")).toBeNull();
    expect(sugerirGenero("M. Silva")).toBeNull();
    expect(sugerirGenero("Xyzwq Lima")).toBeNull();
    expect(sugerirGenero("")).toBeNull();
  });

  it("não usa a terminação como regra (evita erro confiante)", () => {
    expect(sugerirGenero("Joshua Lima")).toBeNull();
    expect(sugerirGenero("Andrea")).toBeNull();
  });
});
