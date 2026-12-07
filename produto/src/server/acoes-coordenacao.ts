"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "./db";
import { registrarErro } from "./log";
import { enviarEmail } from "./email";
import { NaoAutorizado, usuarioDaAcao } from "./sessao";
import { normalizarEmail } from "./login";
import { filtroTurmas } from "./dados";
import { TEXTOS_PADRAO } from "@/data/textos-padrao";
import { aplicarGenero } from "@/domain/genero";
import { sugerirGenero } from "@/domain/sugestaoGenero";
import { importarAlunos, type AlunoImportado, type ErroImportacao } from "@/domain/importacao";
import { SERIES, validarHoras, type Semestre, type Serie } from "@/domain/jornada";

export type Resultado<T = object> = ({ ok: true } & T) | { ok: false; erro: string };

async function exigirCoordenacao() {
  const u = await usuarioDaAcao();
  if (u.papel !== "COORDENACAO") throw new NaoAutorizado("Só a coordenação pode fazer isso.");
  return u;
}

function falha(e: unknown): { ok: false; erro: string } {
  if (e instanceof NaoAutorizado) return { ok: false, erro: e.message };
  if (e instanceof z.ZodError) return { ok: false, erro: e.issues[0]?.message ?? "Dados inválidos." };
  registrarErro("acoes-coordenacao", e);
  return { ok: false, erro: "Não foi possível salvar. Tente de novo em instantes." };
}

/** O MVP atende uma escola; cria a primeira se ainda não existir. */
async function escolaPadrao() {
  return (await db.escola.findFirst({ orderBy: { criadaEm: "asc" } })) ?? db.escola.create({ data: { nome: "TLW – The Learning Way" } });
}

// ---------- Turmas ----------

const turmaSchema = z.object({
  nome: z.string().trim().min(2, "Dê um nome à turma, ex.: Pré 1 B.").max(60),
  serie: z.enum(SERIES),
  ano: z.coerce.number().int().min(2024).max(2100),
  semestre: z.coerce.number().int().min(1).max(2),
  teacherId: z.string().optional().transform((v) => v || null),
});

export async function criarTurma(form: FormData): Promise<Resultado<{ turmaId: string }>> {
  try {
    await exigirCoordenacao();
    const d = turmaSchema.parse(Object.fromEntries(form));
    if (d.teacherId && !(await db.usuario.findFirst({ where: { id: d.teacherId, ativo: true } }))) {
      return { ok: false, erro: "Teacher não encontrada." };
    }
    const escola = await escolaPadrao();
    const existe = await db.turma.findFirst({ where: { escolaId: escola.id, nome: d.nome, ano: d.ano, semestre: d.semestre } });
    if (existe) return { ok: false, erro: `Já existe a turma ${d.nome} no ${d.semestre}º semestre de ${d.ano}.` };
    // Reaproveita Temas e Atividades da mesma turma no semestre anterior, se houver.
    const anterior = await db.turma.findFirst({ where: { escolaId: escola.id, nome: d.nome }, orderBy: [{ ano: "desc" }, { semestre: "desc" }] });
    const turma = await db.turma.create({
      data: { ...d, escolaId: escola.id, temas: anterior?.temas ?? [], acoes: anterior?.acoes ?? [] },
    });
    revalidatePath("/turmas");
    return { ok: true, turmaId: turma.id };
  } catch (e) {
    return falha(e);
  }
}

/** Corrige o nome e a série da turma. Recusa se as horas de algum aluno ficarem impossíveis na nova série. */
export async function atualizarTurma(turmaId: string, dados: { nome: string; serie: string }): Promise<Resultado> {
  try {
    await exigirCoordenacao();
    const d = z.object({ nome: z.string().trim().min(2, "Dê um nome à turma.").max(60), serie: z.enum(SERIES) }).parse(dados);
    const turma = await db.turma.findUniqueOrThrow({ where: { id: turmaId }, include: { matriculas: { include: { aluno: true } } } });
    const duplicada = await db.turma.findFirst({
      where: { escolaId: turma.escolaId, nome: d.nome, ano: turma.ano, semestre: turma.semestre, id: { not: turmaId } },
    });
    if (duplicada) return { ok: false, erro: `Já existe a turma ${d.nome} neste semestre.` };
    const problema = turma.matriculas
      .map((m) => ({ m, erros: validarHoras(d.serie, turma.semestre as Semestre, m.horas) }))
      .find((x) => x.erros.length);
    if (problema) return { ok: false, erro: `${problema.m.aluno.apelido}: ${problema.erros[0]}` };
    await db.turma.update({ where: { id: turmaId }, data: d });
    revalidatePath(`/coordenacao/turmas/${turmaId}`);
    revalidatePath("/coordenacao");
    return { ok: true };
  } catch (e) {
    return falha(e);
  }
}

export async function definirTeacher(turmaId: string, teacherId: string | null): Promise<Resultado> {
  try {
    await exigirCoordenacao();
    if (teacherId) {
      const t = await db.usuario.findUnique({ where: { id: teacherId } });
      if (!t?.ativo) return { ok: false, erro: "Teacher não encontrada." };
    }
    await db.turma.update({ where: { id: turmaId }, data: { teacherId } });
    revalidatePath(`/coordenacao/turmas/${turmaId}`);
    return { ok: true };
  } catch (e) {
    return falha(e);
  }
}

export type PreviaImportacao = {
  alunos: (AlunoImportado & { situacao: "novo" | "ja-cadastrado" | "ja-na-turma" })[];
  erros: ErroImportacao[];
};

/** Sem confirmar, só mostra a prévia. Com confirmar, grava os alunos válidos. */
export async function importarAlunosNaTurma(
  turmaId: string,
  texto: string,
  confirmar: boolean,
): Promise<Resultado<{ previa: PreviaImportacao; importados: number }>> {
  try {
    await exigirCoordenacao();
    const turma = await db.turma.findUniqueOrThrow({ where: { id: turmaId }, include: { matriculas: { select: { alunoId: true } } } });
    const { alunos, erros } = importarAlunos(z.string().max(50_000).parse(texto), {
      serie: turma.serie as Serie,
      semestre: turma.semestre as Semestre,
    });
    const cadastrados = await db.aluno.findMany({
      where: { escolaId: turma.escolaId },
      select: {
        id: true, nome: true, genero: true,
        matriculas: { where: { turma: { ano: turma.ano, semestre: turma.semestre } }, select: { turmaId: true, turma: { select: { nome: true } } } },
      },
    });
    const porNome = new Map(cadastrados.map((a) => [a.nome.toLowerCase(), a]));
    const previa: PreviaImportacao = { erros: [...erros], alunos: [] };
    alunos.forEach((a) => {
      const existente = porNome.get(a.nome.toLowerCase());
      if (!existente) return previa.alunos.push({ ...a, situacao: "novo" });
      const noPeriodo = existente.matriculas[0];
      if (noPeriodo && noPeriodo.turmaId === turmaId) return previa.alunos.push({ ...a, situacao: "ja-na-turma" });
      if (noPeriodo) {
        return previa.erros.push({ linha: a.linha, mensagem: `${a.nome} já está na turma ${noPeriodo.turma.nome} neste semestre.` });
      }
      previa.alunos.push({ ...a, situacao: "ja-cadastrado" });
    });
    if (!confirmar) return { ok: true, previa, importados: 0 };

    let importados = 0;
    await db.$transaction(async (tx) => {
      for (const a of previa.alunos) {
        if (a.situacao === "ja-na-turma") continue;
        const existente = porNome.get(a.nome.toLowerCase());
        if (existente && !existente.genero) {
          await tx.aluno.update({ where: { id: existente.id }, data: { genero: a.genero } });
        }
        const alunoId =
          existente?.id ??
          (await tx.aluno.create({ data: { escolaId: turma.escolaId, nome: a.nome, apelido: a.apelido, genero: a.genero } })).id;
        await tx.matricula.create({ data: { alunoId, turmaId, horas: a.horas } });
        importados++;
      }
    });
    revalidatePath(`/coordenacao/turmas/${turmaId}`);
    return { ok: true, previa, importados };
  } catch (e) {
    return falha(e);
  }
}

/** Tira o aluno da turma, desde que a ficha não tenha sido começada. */
export async function removerMatricula(matriculaId: string): Promise<Resultado> {
  try {
    await exigirCoordenacao();
    const m = await db.matricula.findUniqueOrThrow({ where: { id: matriculaId } });
    if (m.fichaIniciadaEm || m.avaliacaoStatus !== "NAO_INICIADA") {
      return { ok: false, erro: "A ficha deste aluno já foi começada; ele não pode ser removido daqui." };
    }
    await db.matricula.delete({ where: { id: matriculaId } });
    revalidatePath(`/coordenacao/turmas/${m.turmaId}`);
    return { ok: true };
  } catch (e) {
    return falha(e);
  }
}

// ---------- Alunos ----------

const alunoSchema = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo.").max(120),
  apelido: z.string().trim().min(1, "Informe como a criança é chamada.").max(60),
  genero: z.enum(["F", "M"]).nullable(),
});

export async function atualizarAluno(alunoId: string, dados: { nome: string; apelido: string; genero: "F" | "M" | null }): Promise<Resultado> {
  try {
    await exigirCoordenacao();
    const d = alunoSchema.parse(dados);
    await db.aluno.update({ where: { id: alunoId }, data: d });
    revalidatePath("/coordenacao/alunos");
    return { ok: true };
  } catch (e) {
    return falha(e);
  }
}

/** Aplica a sugestão de gênero (pelo primeiro nome) a quem ainda está sem. A sugestão é recalculada aqui no servidor. */
export async function aplicarSugestoesGenero(): Promise<Resultado<{ aplicados: number }>> {
  try {
    await exigirCoordenacao();
    const semGenero = await db.aluno.findMany({ where: { genero: null }, select: { id: true, nome: true } });
    const comSugestao = semGenero.map((a) => ({ id: a.id, genero: sugerirGenero(a.nome) })).filter((a) => a.genero);
    await db.$transaction(comSugestao.map((a) => db.aluno.update({ where: { id: a.id }, data: { genero: a.genero } })));
    revalidatePath("/coordenacao/alunos");
    revalidatePath("/coordenacao");
    return { ok: true, aplicados: comSugestao.length };
  } catch (e) {
    return falha(e);
  }
}

// ---------- Conteúdo comum (teacher da turma ou coordenação) ----------

export async function salvarConteudoTurma(
  turmaId: string,
  dados: { temas: string[]; acoes: string[]; resumoSemestre: string },
): Promise<Resultado> {
  try {
    const u = await usuarioDaAcao();
    const turma = await db.turma.findFirst({ where: { id: turmaId, ...filtroTurmas(u) } });
    if (!turma) throw new NaoAutorizado();
    const lista = z.array(z.string().trim().min(1).max(120)).max(40);
    await db.turma.update({
      where: { id: turmaId },
      data: {
        temas: lista.parse(dados.temas.filter((t) => t.trim())),
        acoes: lista.parse(dados.acoes.filter((t) => t.trim())),
        resumoSemestre: z.string().trim().max(2000).parse(dados.resumoSemestre),
      },
    });
    revalidatePath(`/turmas/${turmaId}`);
    return { ok: true };
  } catch (e) {
    return falha(e);
  }
}

// ---------- Usuários ----------

function textoConvite(nome: string, quem: string, papel: "COORDENACAO" | "TEACHER") {
  const url = (process.env.APP_URL ?? "").replace(/\/$/, "");
  const papelTexto =
    papel === "TEACHER"
      ? "Lá você encontra as suas turmas e preenche a ficha de cada aluno; o texto da Avaliação Geral começa pronto a partir da ficha, e você revisa e aprova."
      : "Lá você cadastra turmas, alunos e teachers e baixa os relatórios e certificados.";
  return {
    assunto: "Seu acesso aos Kids Reports da TLW",
    texto: `Olá, ${nome}!

${quem} cadastrou você nos Kids Reports da TLW, o sistema dos relatórios semestrais e dos certificados dos alunos.

Para entrar:
1. Abra ${url}/entrar
2. Digite este e-mail
3. Clique no link que chega na sua caixa de entrada (não tem senha)

${papelTexto}

Funciona no celular e no computador.`,
  };
}

async function outraCoordenacaoAtiva(exceto: string): Promise<boolean> {
  return (await db.usuario.count({ where: { papel: "COORDENACAO", ativo: true, id: { not: exceto } } })) > 0;
}

const usuarioSchema = z.object({
  email: z.string().trim().email("E-mail inválido.").transform(normalizarEmail),
  nome: z.string().trim().min(2, "Informe o nome.").max(80),
  assinatura: z.string().trim().max(60).optional().transform((v) => v || null),
  papel: z.enum(["COORDENACAO", "TEACHER"]),
});

export async function salvarUsuario(form: FormData): Promise<Resultado<{ convite: "enviado" | "falhou" | "nao" }>> {
  try {
    const eu = await exigirCoordenacao();
    const d = usuarioSchema.parse(Object.fromEntries(form));
    const atual = await db.usuario.findUnique({ where: { email: d.email } });
    if (atual?.papel === "COORDENACAO" && d.papel !== "COORDENACAO" && !(await outraCoordenacaoAtiva(atual.id))) {
      return { ok: false, erro: "É preciso manter pelo menos uma pessoa na coordenação." };
    }
    await db.usuario.upsert({ where: { email: d.email }, create: d, update: { nome: d.nome, assinatura: d.assinatura, papel: d.papel, ativo: true } });
    revalidatePath("/coordenacao/usuarios");
    if (atual?.ativo) return { ok: true, convite: "nao" };
    // Pessoa nova (ou reativada): manda as instruções de acesso, para a coordenação não precisar explicar.
    try {
      await enviarEmail({ para: d.email, ...textoConvite(d.nome, eu.nome, d.papel) });
      return { ok: true, convite: "enviado" };
    } catch (e) {
      registrarErro("convite", e);
      return { ok: true, convite: "falhou" };
    }
  } catch (e) {
    return falha(e);
  }
}

export async function definirAtivo(usuarioId: string, ativo: boolean): Promise<Resultado> {
  try {
    const eu = await exigirCoordenacao();
    if (eu.id === usuarioId && !ativo) return { ok: false, erro: "Você não pode desativar o seu próprio acesso." };
    const alvo = await db.usuario.findUniqueOrThrow({ where: { id: usuarioId } });
    if (!ativo && alvo.papel === "COORDENACAO" && !(await outraCoordenacaoAtiva(usuarioId))) {
      return { ok: false, erro: "É preciso manter pelo menos uma pessoa na coordenação." };
    }
    await db.usuario.update({ where: { id: usuarioId }, data: { ativo, ...(ativo ? {} : { sessaoVersao: { increment: 1 } }) } });
    revalidatePath("/coordenacao/usuarios");
    return { ok: true };
  } catch (e) {
    return falha(e);
  }
}

// ---------- Textos padrão e escola ----------

export async function salvarTextoPadrao(chave: string, texto: string): Promise<Resultado> {
  try {
    await exigirCoordenacao();
    if (!Object.hasOwn(TEXTOS_PADRAO, chave)) return { ok: false, erro: "Texto desconhecido." };
    const valor = z.string().trim().min(1, "O texto não pode ficar vazio.").max(5000).parse(texto);
    try {
      aplicarGenero(valor, "M", "Nome");
      aplicarGenero(valor, "F", "Nome");
    } catch (e) {
      return { ok: false, erro: e instanceof Error ? e.message : "Marcador inválido." };
    }
    await db.textoPadrao.upsert({ where: { chave }, create: { chave, texto: valor }, update: { texto: valor } });
    revalidatePath("/coordenacao/textos");
    return { ok: true };
  } catch (e) {
    return falha(e);
  }
}

export async function salvarEscola(form: FormData): Promise<Resultado> {
  try {
    await exigirCoordenacao();
    const d = z
      .object({ nome: z.string().trim().min(2).max(80), mascote: z.enum(["CORUJA", "PASSARO_VERMELHO", "PASSARO_AZUL"]) })
      .parse(Object.fromEntries(form));
    const escola = await escolaPadrao();
    await db.escola.update({ where: { id: escola.id }, data: d });
    revalidatePath("/coordenacao");
    return { ok: true };
  } catch (e) {
    return falha(e);
  }
}
