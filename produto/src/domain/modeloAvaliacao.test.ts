import { describe, expect, it } from "vitest";
import { modeloAPartirDaFicha, type EntradaRascunho } from "./modeloAvaliacao";

const base: EntradaRascunho = {
  genero: "menina",
  semestre: "2º semestre de 2026",
  serie: "Pré 1",
  modulo: "módulo 4, verde claro",
  bncc: [
    { campo: "O eu, o outro e o nós", consolidados: ["A", "B"], emDesenvolvimento: ["C"], iniciados: ["D"], evoluiram: ["Demonstrar empatia pelos outros. (D → C)"] },
  ],
  checklists: [{ lista: "Características pessoais", itens: ["Atividades que mais gosta: Colorização, Desenhos, Vídeos"] }],
  notas: ["Canta todas as músicas da rotina.", "Pede água em inglês sozinha"],
  aproveitamento: 80,
  resumoDaTurma: "",
};

describe("texto inicial a partir da ficha (sem IA)", () => {
  it("usa só os dados da ficha, no gênero certo", () => {
    const { paragrafos, alertas } = modeloAPartirDaFicha(base);
    expect(paragrafos[0]).toBe(
      "Neste 2º semestre de 2026, [ALUNO] acompanhou a rotina das aulas em inglês. Das 4 metas da BNCC acompanhadas, 2 estão consolidadas e 1 em desenvolvimento. Em relação ao semestre anterior, ela avançou em uma delas, como demonstrar empatia pelos outros.",
    );
    expect(paragrafos[1]).toBe("Entre as atividades de que [ALUNO] mais gosta estão colorização, desenhos e vídeos.");
    expect(paragrafos[2]).toBe("Alguns destaques do semestre: canta todas as músicas da rotina; pede água em inglês sozinha.");
    expect(paragrafos.at(-1)).toContain("acompanhada de perto");
    expect(alertas[0]).toMatch(/sem IA/);
  });

  it("sem notas nem evolução, fica mais curto", () => {
    const r = modeloAPartirDaFicha({ ...base, genero: "menino", notas: [], checklists: [], bncc: [{ ...base.bncc[0], evoluiram: [] }] });
    expect(r.paragrafos).toHaveLength(2);
    expect(r.paragrafos[0]).not.toContain("avançou");
    expect(r.paragrafos[1]).toContain("acompanhado de perto");
  });
});
