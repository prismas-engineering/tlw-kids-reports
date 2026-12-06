import { describe, expect, it } from "vitest";
import { anonimizar, desanonimizar } from "./anonimizacao";

const pessoas = {
  aluno: { nome: "Lucas Prado Menezes", apelido: "Lucas" },
  colegas: [
    { nome: "Helena Costa Ribeiro", apelido: "Helena" },
    { nome: "Theo Ribeiro Castro", apelido: "Theo" },
  ],
};

describe("anonimizar", () => {
  it("troca o nome, o sobrenome e o apelido do aluno", () => {
    expect(anonimizar("Lucas Prado Menezes chegou. O Lucas cantou. Prado riu.", pessoas)).toBe(
      "[ALUNO] chegou. O [ALUNO] cantou. [ALUNO] riu.",
    );
  });

  it("troca os nomes dos colegas", () => {
    expect(anonimizar("Lucas brinca com a Helena e o Theo.", pessoas)).toBe("[ALUNO] brinca com a [COLEGA] e o [COLEGA].");
  });

  it("não troca pedaços de palavras nem preposições", () => {
    expect(anonimizar("Lucas usou o lucaspinha de massinha da sala.", pessoas)).toBe("[ALUNO] usou o lucaspinha de massinha da sala.");
  });

  it("ignora maiúsculas e minúsculas", () => {
    expect(anonimizar("LUCAS e helena", pessoas)).toBe("[ALUNO] e [COLEGA]");
  });

  it("colega com o mesmo primeiro nome não vira [COLEGA] no lugar do aluno", () => {
    const xará = { ...pessoas, colegas: [{ nome: "Lucas Andrade", apelido: "Lucas A." }] };
    expect(anonimizar("Lucas ajudou o Andrade.", xará)).toBe("[ALUNO] ajudou o [COLEGA].");
  });
});

describe("anonimizar sem acentos", () => {
  it("reconhece o nome escrito sem acento ou com acento diferente", () => {
    const p = { aluno: { nome: "João Pedro Lima", apelido: "João Pedro" }, colegas: [{ nome: "Cecília Barros", apelido: "Cecília" }] };
    expect(anonimizar("Joao Pedro brincou com a Cecilia e o joão.", p)).toBe("[ALUNO] brincou com a [COLEGA] e o [ALUNO].");
  });
});

describe("desanonimizar", () => {
  it("devolve o apelido e neutraliza colegas", () => {
    expect(desanonimizar("[ALUNO] ajudou [COLEGA].", "Lucas")).toBe("Lucas ajudou um colega.");
  });
});
