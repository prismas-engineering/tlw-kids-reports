import { describe, expect, it } from "vitest";
import { familiaDoModulo, moduloDeHoras, nomeDoCubo } from "./modulo";

describe("módulo e cubo", () => {
  it("deriva o módulo só das horas", () => {
    expect(moduloDeHoras(100)).toBe(1);
    expect(moduloDeHoras(1000)).toBe(10);
    expect(() => moduloDeHoras(150)).toThrow();
    expect(() => moduloDeHoras(0)).toThrow();
  });

  it("segue a tabela de cubos", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(nomeDoCubo)).toEqual([
      "azul claro", "azul médio", "azul completo",
      "verde claro", "verde médio", "verde completo",
      "vermelho claro", "vermelho médio", "vermelho completo",
      "logo completa TLW",
    ]);
    expect(familiaDoModulo(3)).toBe("azul");
    expect(familiaDoModulo(4)).toBe("verde");
    expect(familiaDoModulo(10)).toBe("completo");
  });
});
