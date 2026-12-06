import { describe, expect, it } from "vitest";
import { aplicarCorrecao, checarAvaliacao, type ContextoChecagem } from "./checagens";

const menino: ContextoChecagem = {
  nome: "Lucas Prado Menezes", apelido: "Lucas", genero: "M", semestre: 2, ano: 2026,
  familiaModulo: "verde", outrosNomes: ["Helena", "Sofia", "Bernardo"],
};
const porId = (texto: string, ctx = menino) => Object.fromEntries(checarAvaliacao(texto, ctx).map((c) => [c.id, c]));

describe("checagens da avaliação", () => {
  it("aprova um texto correto", () => {
    const r = porId("Lucas está atento e participativo. No módulo verde, ele avançou muito.");
    expect(Object.values(r).every((c) => c.ok)).toBe(true);
    expect(r.nome.detalhe).toBe('"Lucas" aparece 1 vez.');
  });

  it("acusa texto que não cita a criança", () => {
    expect(porId("A criança participou bem.").nome.ok).toBe(false);
  });

  it("acusa nome de outro aluno da turma (texto copiado)", () => {
    const r = porId("Lucas e Helena brincaram juntos.");
    expect(r["outros-nomes"].ok).toBe(false);
    expect(r["outros-nomes"].detalhe).toContain("Helena");
  });

  it("acusa palavra no gênero errado e sugere a correção", () => {
    const r = porId("Lucas está mais atenta nas histórias.");
    expect(r.genero.ok).toBe(false);
    expect(r.genero.correcao).toEqual({ de: "atenta", para: "atento" });
  });

  it("não confunde palavras que só começam igual", () => {
    expect(porId("Lucas ouve atentamente. Ele é elogiado.").genero.ok).toBe(true);
  });

  it("funciona no feminino", () => {
    const menina = { ...menino, apelido: "Sofia", genero: "F" as const, outrosNomes: ["Lucas"] };
    const r = porId("Sofia está atento às músicas.", menina);
    expect(r.genero.correcao).toEqual({ de: "atento", para: "atenta" });
  });

  it("acusa o semestre errado", () => {
    expect(porId("Durante o primeiro semestre, Lucas evoluiu.").semestre.ok).toBe(false);
    expect(porId("No 1º semestre, Lucas evoluiu.").semestre.ok).toBe(false);
    const primeiro = { ...menino, semestre: 1 as const };
    expect(porId("No segundo semestre, Lucas vai além.", primeiro).semestre.ok).toBe(false);
  });

  it("acusa o fecho de outro módulo", () => {
    expect(porId("Lucas. Todo o módulo azul tem foco nos objetos.").modulo.ok).toBe(false);
  });
});

describe("aplicarCorrecao", () => {
  it("troca a palavra inteira e mantém a maiúscula", () => {
    expect(aplicarCorrecao("Atenta e atenta, mas atentamente.", "atenta", "atento")).toBe("Atento e atento, mas atentamente.");
  });
});
