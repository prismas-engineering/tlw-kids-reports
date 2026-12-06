import { describe, expect, it } from "vitest";
import { faixaDaSerie, ordinalIngles, pontoAtual, pontoEntrada, projecaoHoras, semestreAnterior, validarHoras } from "./jornada";

describe("jornada", () => {
  // Os 4 casos de referência que bateram com a planilha do Daniel.
  it.each([
    { serie: "PRE_2", semestre: 2, horas: 200, ponto: 10, entrada: 8, projecao: 200 },
    { serie: "PRE_1", semestre: 2, horas: 400, ponto: 8, entrada: 4, projecao: 600 },
    { serie: "PRE_1", semestre: 2, horas: 600, ponto: 8, entrada: 2, projecao: 800 },
    { serie: "PRE_2", semestre: 2, horas: 800, ponto: 10, entrada: 2, projecao: 800 },
  ] as const)("$serie $semestre º sem com $horas h", ({ serie, semestre, horas, ponto, entrada, projecao }) => {
    expect(pontoAtual(serie, semestre)).toBe(ponto);
    expect(pontoEntrada(serie, semestre, horas)).toBe(entrada);
    expect(projecaoHoras(serie, semestre, horas)).toBe(projecao);
  });

  it("começa no Berçário 2 e termina no Pré 2", () => {
    expect(pontoAtual("BERCARIO_2", 1)).toBe(1);
    expect(pontoAtual("PRE_2", 2)).toBe(10);
  });

  it("aceita o máximo possível para a turma e recusa acima dele", () => {
    expect(validarHoras("PRE_1", 2, 800)).toEqual([]);
    expect(validarHoras("PRE_1", 2, 900)[0]).toMatch(/máximo possível é 800 horas/);
    expect(validarHoras("BERCARIO_2", 1, 200)[0]).toMatch(/máximo possível é 100 horas/);
  });

  it("recusa horas que não são múltiplo de 100", () => {
    expect(validarHoras("PRE_2", 2, 250)).toHaveLength(1);
    expect(validarHoras("PRE_2", 2, 0)).toHaveLength(1);
    expect(validarHoras("PRE_2", 2, 1100)).toHaveLength(1);
  });

  it("usa EI03 no Pré e EI02 até o Maternal 2", () => {
    expect(faixaDaSerie("PRE_1")).toBe("EI03");
    expect(faixaDaSerie("PRE_2")).toBe("EI03");
    expect(faixaDaSerie("MATERNAL_2")).toBe("EI02");
  });

  it("acha o semestre anterior, inclusive na virada do ano", () => {
    expect(semestreAnterior(2026, 2)).toEqual({ ano: 2026, semestre: 1 });
    expect(semestreAnterior(2027, 1)).toEqual({ ano: 2026, semestre: 2 });
  });

  it("escreve ordinais em inglês", () => {
    expect([1, 2, 3, 4, 10, 11, 12, 13, 21, 22].map(ordinalIngles)).toEqual([
      "1st", "2nd", "3rd", "4th", "10th", "11th", "12th", "13th", "21st", "22nd",
    ]);
  });
});
