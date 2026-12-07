import { describe, expect, it } from "vitest";
import { primeirosPassos, proximoPeriodo, type EstadoEscola } from "./primeirosPassos";

describe("próximo período", () => {
  it("em dezembro é o 1º semestre do ano seguinte", () => {
    expect(proximoPeriodo(new Date(2026, 11, 7))).toEqual({ ano: 2027, semestre: 1 });
  });
  it("no 1º semestre é o próprio 1º semestre; no 2º, o 2º", () => {
    expect(proximoPeriodo(new Date(2027, 2, 10))).toEqual({ ano: 2027, semestre: 1 });
    expect(proximoPeriodo(new Date(2027, 7, 10))).toEqual({ ano: 2027, semestre: 2 });
  });
});

const inicio: EstadoEscola = {
  alunosSemGenero: 74,
  turmasAConfirmar: [{ id: "t1", nome: "Pré 1 (série a confirmar)" }],
  teachersAtivas: 0,
  textosRevisados: false,
  turmaDoProximo: null,
  proximo: { ano: 2027, semestre: 1 },
};

describe("primeiros passos", () => {
  it("no começo, nada feito e cada passo aponta para a tela certa", () => {
    const p = primeirosPassos(inicio);
    expect(p.filter((x) => x.feito)).toHaveLength(0);
    expect(p[0].detalhe).toMatch(/74 alunos ainda estão sem gênero/);
    expect(p[1].acao.href).toBe("/coordenacao/turmas/t1");
    expect(p[4].titulo).toBe("Criar a turma do 1º semestre de 2027");
  });

  it("marca os passos conforme o estado", () => {
    const p = primeirosPassos({
      ...inicio,
      alunosSemGenero: 0,
      turmasAConfirmar: [],
      teachersAtivas: 2,
      textosRevisados: true,
      turmaDoProximo: { id: "t2", nome: "Pré 1 A", alunos: 12, temTeacher: false },
    });
    expect(p.map((x) => x.feito)).toEqual([true, true, true, true, true, true, false]);
    expect(p[5].detalhe).toBe("12 alunos na turma Pré 1 A.");
    expect(p[6].acao.href).toBe("/coordenacao/turmas/t2");
  });
});
