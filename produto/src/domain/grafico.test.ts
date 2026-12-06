import { describe, expect, it } from "vitest";
import { aproveitamentosDaJornada, curvasDoGrafico } from "./grafico";

describe("curvas do gráfico", () => {
  it("aluno que entrou no meio da jornada: verde até agora e projeção até o Pré 2", () => {
    // Pré 1, 2º semestre (ponto 8), 400 horas: entrou no ponto 4.
    const c = curvasDoGrafico({ pontoAtual: 8, horas: 400, aproveitamentos: [70, 75, 80, 85] });
    expect(c.metodo[10]).toEqual([10, 1000]);
    expect(c.jornada).toEqual([[4, 0], [5, 100], [6, 200], [7, 300], [8, 400]]);
    expect(c.projecao).toEqual([[8, 400], [9, 500], [10, 600]]);
    expect(c.aproveitamento.at(-1)).toEqual([8, 310]);
    expect(c.horasAproveitadas).toBe(310);
  });

  it("quem conclui o Pré 2 não tem projeção", () => {
    expect(curvasDoGrafico({ pontoAtual: 10, horas: 200, aproveitamentos: [85, 90] }).projecao).toBeNull();
  });

  it("recusa jornada impossível", () => {
    expect(() => curvasDoGrafico({ pontoAtual: 3, horas: 400, aproveitamentos: [1, 1, 1, 1] })).toThrow(/inconsistente/);
    expect(() => curvasDoGrafico({ pontoAtual: 8, horas: 200, aproveitamentos: [80] })).toThrow(/um aproveitamento por semestre/);
  });

  it("limita cada semestre a 0–100%", () => {
    expect(curvasDoGrafico({ pontoAtual: 2, horas: 200, aproveitamentos: [150, -10] }).horasAproveitadas).toBe(100);
  });
});

describe("aproveitamentos da jornada", () => {
  it("usa os registrados e preenche os semestres anteriores ao sistema com a média", () => {
    expect(aproveitamentosDaJornada([null, null, 70, 80])).toEqual({ valores: [75, 75, 70, 80], estimados: 2 });
  });
  it("sem registro do semestre atual, usa a média", () => {
    expect(aproveitamentosDaJornada([80, null])).toEqual({ valores: [80, 80], estimados: 1 });
  });
  it("sem nenhum registro, zero", () => {
    expect(aproveitamentosDaJornada([null, null])).toEqual({ valores: [0, 0], estimados: 2 });
  });
});
