// Testes de integração com um Postgres de verdade (banco kids_test, recriado no global-setup).
// Só a leitura da sessão é simulada; banco, permissões, validações e checagens rodam como em produção.

import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Usuario } from "@/generated/prisma/client";

vi.mock("@/server/sessao", async (original) => ({
  ...(await original<typeof import("@/server/sessao")>()),
  usuarioDaAcao: vi.fn(),
}));

const { db } = await import("./db");
const sessao = await import("./sessao");
const { semear } = await import("../../prisma/seed");
const { solicitarLink, consumirToken, hashToken } = await import("./login");
const { carregarTurma } = await import("./dados");
const acoesFicha = await import("./acoes-ficha");
const acoesAvaliacao = await import("./acoes-avaliacao");
const { ALUNOS } = await import("@/data/turma-exemplo");

let ana: Usuario, bia: Usuario, coordenacao: Usuario;
let turmaAtualId: string;

function logarComo(u: Usuario) {
  vi.mocked(sessao.usuarioDaAcao).mockResolvedValue(u);
}

async function matriculaDe(apelido: string) {
  return db.matricula.findFirstOrThrow({ where: { turmaId: turmaAtualId, aluno: { apelido } } });
}

beforeEach(async () => {
  const { turmaAtual } = await semear(db);
  turmaAtualId = turmaAtual.id;
  ana = await db.usuario.findUniqueOrThrow({ where: { email: "ana@exemplo.com" } });
  bia = await db.usuario.findUniqueOrThrow({ where: { email: "bia@exemplo.com" } });
  coordenacao = await db.usuario.findUniqueOrThrow({ where: { email: "coordenacao@exemplo.com" } });
  logarComo(ana);
});

afterAll(async () => {
  await db.$disconnect();
});

describe("login por link", () => {
  async function pedirLinkECapturar(email: string): Promise<string | null> {
    const espiao = vi.spyOn(console, "info").mockImplementation(() => {});
    await solicitarLink(email, "http://app.test");
    const texto = espiao.mock.calls.map((c) => String(c[0])).join("\n");
    espiao.mockRestore();
    return texto.match(/token=([\w-]+)/)?.[1] ?? null;
  }

  it("envia link só para usuário cadastrado e grava apenas o hash do token", async () => {
    expect(await pedirLinkECapturar("ninguem@exemplo.com")).toBeNull();
    const token = await pedirLinkECapturar("  ANA@exemplo.com ");
    expect(token).toBeTruthy();
    const registro = await db.tokenLogin.findFirstOrThrow({ where: { usuarioId: ana.id } });
    expect(registro.tokenHash).toBe(hashToken(token!));
    expect(registro.tokenHash).not.toContain(token!);
  });

  it("o link vale uma vez só", async () => {
    const token = (await pedirLinkECapturar("ana@exemplo.com"))!;
    expect(await consumirToken(token)).toBe(ana.id);
    expect(await consumirToken(token)).toBeNull();
    expect(await consumirToken("token-inventado")).toBeNull();
  });

  it("link vencido não entra", async () => {
    const token = (await pedirLinkECapturar("ana@exemplo.com"))!;
    await db.tokenLogin.updateMany({ data: { expiraEm: new Date(Date.now() - 1000) } });
    expect(await consumirToken(token)).toBeNull();
  });

  it("usuário desativado não recebe link", async () => {
    await db.usuario.update({ where: { id: ana.id }, data: { ativo: false } });
    expect(await pedirLinkECapturar("ana@exemplo.com")).toBeNull();
  });

  it("limita a quantidade de links pedidos em sequência", async () => {
    const tokens = [];
    for (let i = 0; i < 7; i++) tokens.push(await pedirLinkECapturar("ana@exemplo.com"));
    expect(tokens.filter(Boolean)).toHaveLength(5);
  });
});

describe("permissões", () => {
  it("a teacher vê a turma dela; outra teacher não", async () => {
    expect(await carregarTurma(ana, turmaAtualId)).not.toBeNull();
    expect(await carregarTurma(bia, turmaAtualId)).toBeNull();
    expect(await carregarTurma(coordenacao, turmaAtualId)).not.toBeNull();
  });

  it("outra teacher não consegue alterar a ficha", async () => {
    const m = await matriculaDe("Manuela");
    logarComo(bia);
    const r = await acoesFicha.marcarBncc(m.id, "EI03EO01", "C");
    expect(r.ok).toBe(false);
    expect(await db.marcacaoBncc.count({ where: { matriculaId: m.id } })).toBe(0);
  });
});

describe("ficha do aluno", () => {
  it("marca, troca e desmarca um item da BNCC", async () => {
    const m = await matriculaDe("Manuela");
    expect((await acoesFicha.marcarBncc(m.id, "EI03EO01", "I")).ok).toBe(true);
    expect((await acoesFicha.marcarBncc(m.id, "EI03EO01", "C")).ok).toBe(true);
    expect((await db.marcacaoBncc.findFirstOrThrow({ where: { matriculaId: m.id } })).marca).toBe("C");
    const r = await acoesFicha.marcarBncc(m.id, "EI03EO01", null);
    expect(r.ok && r.progresso.bncc.feitos).toBe(0);
    expect((await db.matricula.findUniqueOrThrow({ where: { id: m.id } })).fichaIniciadaEm).not.toBeNull();
  });

  it("recusa item de outra faixa e opção inexistente", async () => {
    const m = await matriculaDe("Manuela");
    expect((await acoesFicha.marcarBncc(m.id, "EI02EO01", "C")).ok).toBe(false);
    expect((await acoesFicha.salvarResposta(m.id, "caracteristicas.acata", true, ["Talvez"])).ok).toBe(false);
    expect((await acoesFicha.salvarAproveitamento(m.id, 140)).ok).toBe(false);
  });

  it("repetir o semestre anterior preenche só o que está vazio", async () => {
    const m = await matriculaDe("Manuela");
    await acoesFicha.marcarBncc(m.id, "EI03EO01", "I");
    const r = await acoesFicha.repetirSemestreAnterior(m.id, "EO");
    expect(r.ok && r.progresso.bncc.feitos).toBe(7);
    expect((await db.marcacaoBncc.findUniqueOrThrow({ where: { matriculaId_codigo: { matriculaId: m.id, codigo: "EI03EO01" } } })).marca).toBe("I");
  });

  it("registra quando a ficha ficou completa", async () => {
    const m = await matriculaDe("Bernardo");
    for (const sigla of ["EO", "CG", "TS", "EF", "ET"]) await acoesFicha.repetirSemestreAnterior(m.id, sigla);
    await acoesFicha.salvarResposta(m.id, "idioma.fonemas", true, []);
    const r = await acoesFicha.salvarResposta(m.id, "sonora.imita", true, []);
    expect(r.ok && r.progresso.completa).toBe(true);
    expect((await db.matricula.findUniqueOrThrow({ where: { id: m.id } })).fichaConcluidaEm).not.toBeNull();
  });
});

describe("Avaliação Geral", () => {
  it("não gera rascunho com a ficha incompleta", async () => {
    const m = await matriculaDe("Manuela");
    const r = await acoesAvaliacao.gerarRascunhoAvaliacao(m.id);
    expect(r).toEqual({ ok: false, erro: "Termine a ficha antes de gerar o rascunho." });
  });

  it("o que vai para a IA não tem nomes de crianças", async () => {
    const m = await matriculaDe("Lucas");
    await acoesFicha.salvarNotas(m.id, ["Lucas Prado brincou com a Helena e o Theo no pátio."]);
    const r = await acoesAvaliacao.gerarRascunhoAvaliacao(m.id);
    expect(r.ok).toBe(true);

    const enviado = JSON.stringify((await db.rascunhoIA.findFirstOrThrow({ where: { matriculaId: m.id } })).entrada);
    const nomes = ALUNOS.flatMap((a) => a.nome.split(" ")).filter((p) => p.length >= 3);
    for (const nome of nomes) expect(enviado).not.toContain(nome);
    expect(enviado).toContain("[ALUNO] brincou com a [COLEGA] e o [COLEGA]");

    // Na tela, o nome volta.
    expect(r.ok && r.paragrafos.join(" ")).toContain("Lucas");
  });

  it("o servidor recusa aprovar com erro de gênero, mesmo se a tela deixasse", async () => {
    const m = await matriculaDe("Lucas");
    const r = await acoesAvaliacao.aprovarAvaliacao(m.id, ["Lucas está mais atenta nas histórias."]);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.checagens?.find((c) => c.id === "genero")?.ok).toBe(false);
    expect((await db.matricula.findUniqueOrThrow({ where: { id: m.id } })).avaliacaoStatus).not.toBe("APROVADA");
  });

  it("recusa nome de outro aluno no texto", async () => {
    const m = await matriculaDe("Lucas");
    const r = await acoesAvaliacao.aprovarAvaliacao(m.id, ["Lucas e Helena brincaram juntos."]);
    expect(r.ok).toBe(false);
  });

  it("aprova um texto correto e volta a rascunho se for editado depois", async () => {
    const m = await matriculaDe("Lucas");
    expect((await acoesAvaliacao.aprovarAvaliacao(m.id, ["Lucas está mais atento nas histórias."])).ok).toBe(true);
    const aprovada = await db.matricula.findUniqueOrThrow({ where: { id: m.id } });
    expect(aprovada.avaliacaoStatus).toBe("APROVADA");
    expect(aprovada.aprovadaPor).toBe(ana.id);

    await acoesAvaliacao.salvarParagrafos(m.id, ["Lucas está muito mais atento nas histórias."]);
    expect((await db.matricula.findUniqueOrThrow({ where: { id: m.id } })).avaliacaoStatus).toBe("RASCUNHO");
  });

  it("mudar a ficha de uma avaliação aprovada a devolve para revisão", async () => {
    const helena = await matriculaDe("Helena");
    expect(helena.avaliacaoStatus).toBe("APROVADA");
    await acoesFicha.marcarBncc(helena.id, "EI03EO01", "I");
    expect((await db.matricula.findUniqueOrThrow({ where: { id: helena.id } })).avaliacaoStatus).toBe("RASCUNHO");
  });

  it("sem aproveitamento a ficha não fica completa", async () => {
    const m = await matriculaDe("Lucas");
    await db.matricula.update({ where: { id: m.id }, data: { aproveitamento: null } });
    const r = await acoesAvaliacao.gerarRascunhoAvaliacao(m.id);
    expect(r.ok).toBe(false);
    const salvo = await acoesFicha.salvarAproveitamento(m.id, 70);
    expect(salvo.ok && salvo.progresso.completa).toBe(true);
  });

  it("sem gênero informado não gera nem aprova a avaliação", async () => {
    const m = await matriculaDe("Lucas");
    await db.aluno.update({ where: { id: m.alunoId }, data: { genero: null } });
    const r = await acoesAvaliacao.gerarRascunhoAvaliacao(m.id);
    expect(!r.ok && r.erro).toMatch(/gênero/);
    expect((await acoesAvaliacao.aprovarAvaliacao(m.id, ["Lucas está atento."])).ok).toBe(false);
  });

  it("outra teacher não aprova", async () => {
    const m = await matriculaDe("Lucas");
    logarComo(bia);
    expect((await acoesAvaliacao.aprovarAvaliacao(m.id, ["Lucas está atento."])).ok).toBe(false);
  });
});
