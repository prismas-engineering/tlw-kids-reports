// Integração com banco real: ações da coordenação.
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Usuario } from "@/generated/prisma/client";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/server/sessao", async (original) => ({
  ...(await original<typeof import("@/server/sessao")>()),
  usuarioDaAcao: vi.fn(),
}));

const { db } = await import("./db");
const sessao = await import("./sessao");
const { semear } = await import("../../prisma/seed");
const acoes = await import("./acoes-coordenacao");

let ana: Usuario, coordenacao: Usuario;
let turmaAtualId: string;
const logarComo = (u: Usuario) => vi.mocked(sessao.usuarioDaAcao).mockResolvedValue(u);
const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

beforeEach(async () => {
  turmaAtualId = (await semear(db)).turmaAtual.id;
  ana = await db.usuario.findUniqueOrThrow({ where: { email: "ana@exemplo.com" } });
  coordenacao = await db.usuario.findUniqueOrThrow({ where: { email: "coordenacao@exemplo.com" } });
  logarComo(coordenacao);
});
afterAll(() => db.$disconnect());

describe("coordenação", () => {
  it("teacher não acessa ações da coordenação", async () => {
    logarComo(ana);
    const r = await acoes.criarTurma(form({ nome: "Pré 2 A", serie: "PRE_2", ano: "2027", semestre: "1" }));
    expect(r).toEqual({ ok: false, erro: "Só a coordenação pode fazer isso." });
  });

  it("cria turma nova herdando Temas e Atividades da turma de mesmo nome", async () => {
    const r = await acoes.criarTurma(form({ nome: "Pré 1 B", serie: "PRE_1", ano: "2027", semestre: "1", teacherId: ana.id }));
    expect(r.ok).toBe(true);
    const t = await db.turma.findUniqueOrThrow({ where: { id: r.ok ? r.turmaId : "" } });
    expect(t.temas.length).toBeGreaterThan(0);
    expect(t.teacherId).toBe(ana.id);
  });

  it("não deixa criar a mesma turma duas vezes no semestre", async () => {
    const r = await acoes.criarTurma(form({ nome: "Pré 1 B", serie: "PRE_1", ano: "2026", semestre: "2" }));
    expect(r.ok).toBe(false);
  });

  it("importa alunos: mostra a prévia, reaproveita quem já existe e não duplica", async () => {
    const r = await acoes.criarTurma(form({ nome: "Pré 2 B", serie: "PRE_2", ano: "2027", semestre: "1" }));
    const turmaId = r.ok ? r.turmaId : "";
    const texto = "Lucas Prado Menezes\tLucas\tM\t500\nNina Rocha Alves\tNina\tF\t300\nNina;F;100";

    const previa = await acoes.importarAlunosNaTurma(turmaId, texto, false);
    expect(previa.ok && previa.previa.alunos.map((a) => a.situacao)).toEqual(["ja-cadastrado", "novo"]);
    expect(previa.ok && previa.previa.erros).toHaveLength(1);
    expect(await db.matricula.count({ where: { turmaId } })).toBe(0);

    const feito = await acoes.importarAlunosNaTurma(turmaId, texto, true);
    expect(feito.ok && feito.importados).toBe(2);
    const lucas = await db.aluno.findMany({ where: { nome: "Lucas Prado Menezes" } });
    expect(lucas).toHaveLength(1); // o mesmo aluno: o histórico continua

    const deNovo = await acoes.importarAlunosNaTurma(turmaId, texto, true);
    expect(deNovo.ok && deNovo.importados).toBe(0);
  });

  it("só tira da turma quem ainda não começou a ficha", async () => {
    const helena = await db.matricula.findFirstOrThrow({ where: { turmaId: turmaAtualId, aluno: { apelido: "Helena" } } });
    expect((await acoes.removerMatricula(helena.id)).ok).toBe(false);
    const manuela = await db.matricula.findFirstOrThrow({ where: { turmaId: turmaAtualId, aluno: { apelido: "Manuela" } } });
    expect((await acoes.removerMatricula(manuela.id)).ok).toBe(true);
  });

  it("recusa texto padrão com marcador desconhecido", async () => {
    const r = await acoes.salvarTextoPadrao("fecho.verde", "{nome} está {expostinho} ao idioma.");
    expect(r.ok).toBe(false);
    expect((await acoes.salvarTextoPadrao("fecho.verde", "{nome} está {exposto} ao idioma.")).ok).toBe(true);
  });

  it("a coordenação não desativa o próprio acesso; desativar outra pessoa funciona", async () => {
    expect((await acoes.definirAtivo(coordenacao.id, false)).ok).toBe(false);
    expect((await acoes.definirAtivo(ana.id, false)).ok).toBe(true);
    expect((await db.usuario.findUniqueOrThrow({ where: { id: ana.id } })).ativo).toBe(false);
  });

  it("não deixa a escola sem coordenação", async () => {
    const r = await acoes.salvarUsuario(form({ email: "coordenacao@exemplo.com", nome: "Coordenação TLW", papel: "TEACHER" }));
    expect(r.ok).toBe(false);
    await acoes.salvarUsuario(form({ email: "dani@exemplo.com", nome: "Outra Pessoa", papel: "COORDENACAO" }));
    expect((await acoes.salvarUsuario(form({ email: "coordenacao@exemplo.com", nome: "Coordenação TLW", papel: "TEACHER" }))).ok).toBe(true);
  });

  it("não matricula o mesmo aluno em duas turmas no mesmo semestre", async () => {
    const r = await acoes.criarTurma(form({ nome: "Pré 1 C", serie: "PRE_1", ano: "2026", semestre: "2" }));
    const turmaId = r.ok ? r.turmaId : "";
    const previa = await acoes.importarAlunosNaTurma(turmaId, "Lucas Prado Menezes;M;400", false);
    expect(previa.ok && previa.previa.alunos).toHaveLength(0);
    expect(previa.ok && previa.previa.erros[0].mensagem).toMatch(/já está na turma Pré 1 B/);
  });

  it("recusa teacher inexistente ao criar turma", async () => {
    const r = await acoes.criarTurma(form({ nome: "Pré 2 C", serie: "PRE_2", ano: "2027", semestre: "1", teacherId: "nao-existe" }));
    expect(r).toEqual({ ok: false, erro: "Teacher não encontrada." });
  });

  it("completa o cadastro de um aluno sem gênero e a importação também completa", async () => {
    const semGenero = await db.aluno.create({ data: { escolaId: (await db.escola.findFirstOrThrow()).id, nome: "Nina Rocha Alves", apelido: "Nina" } });
    expect((await acoes.atualizarAluno(semGenero.id, { nome: "Nina Rocha Alves", apelido: "Ninoca", genero: "F" })).ok).toBe(true);
    expect(await db.aluno.findUniqueOrThrow({ where: { id: semGenero.id } })).toMatchObject({ apelido: "Ninoca", genero: "F" });

    const outro = await db.aluno.create({ data: { escolaId: semGenero.escolaId, nome: "Caio Lima Souza", apelido: "Caio" } });
    const r = await acoes.criarTurma(form({ nome: "Pré 2 D", serie: "PRE_2", ano: "2027", semestre: "1" }));
    await acoes.importarAlunosNaTurma(r.ok ? r.turmaId : "", "Caio Lima Souza;M;300", true);
    expect((await db.aluno.findUniqueOrThrow({ where: { id: outro.id } })).genero).toBe("M");
  });

  it("aplica a sugestão de gênero só a quem está sem e tem nome reconhecido", async () => {
    const escolaId = (await db.escola.findFirstOrThrow()).id;
    const [bia, ariel] = await Promise.all([
      db.aluno.create({ data: { escolaId, nome: "Beatriz Nunes", apelido: "Bia" } }),
      db.aluno.create({ data: { escolaId, nome: "Ariel Souza", apelido: "Ariel" } }),
    ]);
    const r = await acoes.aplicarSugestoesGenero();
    expect(r.ok && r.aplicados).toBe(1);
    expect((await db.aluno.findUniqueOrThrow({ where: { id: bia.id } })).genero).toBe("F");
    expect((await db.aluno.findUniqueOrThrow({ where: { id: ariel.id } })).genero).toBeNull();
    logarComo(ana);
    expect((await acoes.aplicarSugestoesGenero()).ok).toBe(false);
  });

  it("teacher não edita cadastro de aluno", async () => {
    logarComo(ana);
    const a = await db.aluno.findFirstOrThrow();
    expect((await acoes.atualizarAluno(a.id, { nome: a.nome, apelido: "X", genero: null })).ok).toBe(false);
  });

  it("corrige nome e série da turma, recusando série incompatível com as horas", async () => {
    // A turma do seed tem alunos com 800 horas: no Pré 1 do 2º semestre o máximo é 800; no Maternal 1, 400.
    expect((await acoes.atualizarTurma(turmaAtualId, { nome: "Pré 1 B", serie: "MATERNAL_1" })).ok).toBe(false);
    expect((await acoes.atualizarTurma(turmaAtualId, { nome: "Pré 1 Azul", serie: "PRE_2" })).ok).toBe(true);
    expect(await db.turma.findUniqueOrThrow({ where: { id: turmaAtualId } })).toMatchObject({ nome: "Pré 1 Azul", serie: "PRE_2" });
  });

  it("cadastrar alguém novo manda o convite com as instruções de acesso; atualizar não manda de novo", async () => {
    const espiao = vi.spyOn(console, "info").mockImplementation(() => {});
    const r = await acoes.salvarUsuario(form({ email: "nova@exemplo.com", nome: "Teacher Nova", papel: "TEACHER" }));
    expect(r.ok && r.convite).toBe("enviado");
    expect(espiao.mock.calls.map((x) => String(x[0])).join()).toMatch(/Seu acesso aos Kids Reports[\s\S]*\/entrar/);
    const r2 = await acoes.salvarUsuario(form({ email: "nova@exemplo.com", nome: "Teacher Nova", assinatura: "Ms. Nova", papel: "TEACHER" }));
    expect(r2.ok && r2.convite).toBe("nao");
    espiao.mockRestore();
  });

  it("a teacher edita o conteúdo da própria turma", async () => {
    logarComo(ana);
    const r = await acoes.salvarConteudoTurma(turmaAtualId, { temas: ["Farm animals", " "], acoes: ["Feeding"], resumoSemestre: "Histórias da fazenda." });
    expect(r.ok).toBe(true);
    expect((await db.turma.findUniqueOrThrow({ where: { id: turmaAtualId } })).temas).toEqual(["Farm animals"]);
  });
});
