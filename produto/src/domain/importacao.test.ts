import { describe, expect, it } from "vitest";
import { importarAlunos } from "./importacao";

const pre1 = { serie: "PRE_1", semestre: 2 } as const;

describe("importar alunos", () => {
  it("aceita colado do Excel (tabulação), com cabeçalho e apelido", () => {
    const texto = "Nome\tApelido\tGênero\tHoras\nLucas Prado Menezes\tLucas\tM\t400\nSofia Almeida Prado\tSofi\tmenina\t200";
    expect(importarAlunos(texto, pre1)).toEqual({
      alunos: [
        { nome: "Lucas Prado Menezes", apelido: "Lucas", genero: "M", horas: 400, linha: 2 },
        { nome: "Sofia Almeida Prado", apelido: "Sofi", genero: "F", horas: 200, linha: 3 },
      ],
      erros: [],
    });
  });

  it("aceita CSV com ponto e vírgula, sem apelido (usa o primeiro nome)", () => {
    const r = importarAlunos("Helena  Costa Ribeiro;F;800 h", pre1);
    expect(r.alunos).toEqual([{ nome: "Helena Costa Ribeiro", apelido: "Helena", genero: "F", horas: 800, linha: 1 }]);
  });

  it("aponta a linha de cada problema e importa o resto", () => {
    const texto = ["Theo;M;600", "Davi Nogueira;X;600", "Gael Martins;M;900", "Laura Mendes;F;400", "laura mendes;F;400"].join("\n");
    const r = importarAlunos(texto, pre1);
    expect(r.alunos.map((a) => a.nome)).toEqual(["Laura Mendes"]);
    expect(r.erros.map((e) => e.linha)).toEqual([1, 2, 3, 5]);
    expect(r.erros[0].mensagem).toMatch(/nome completo/);
    expect(r.erros[1].mensagem).toMatch(/Gênero/);
    expect(r.erros[2].mensagem).toMatch(/máximo possível é 800 horas/);
    expect(r.erros[3].mensagem).toMatch(/mais de uma vez/);
  });

  it("ignora linhas em branco", () => {
    expect(importarAlunos("\n\nAna Lima;F;100\n\n", pre1).alunos).toHaveLength(1);
  });
});
