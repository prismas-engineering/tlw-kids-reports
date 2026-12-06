"use server";

import { z } from "zod";
import { db } from "./db";
import { registrarErro } from "./log";
import { NaoAutorizado, usuarioDaAcao } from "./sessao";
import { matriculaPermitida } from "./dados";
import { camposDaFaixa, codigosDaFaixa } from "@/data/bncc";
import { faixaDaSerie, semestreAnterior, type Semestre, type Serie } from "@/domain/jornada";
import { progressoFicha, validarResposta, type Marca, type ProgressoFicha } from "@/domain/ficha";

export type ResultadoAcao = { ok: true; progresso: ProgressoFicha } | { ok: false; erro: string };

const marcaSchema = z.enum(["I", "D", "C"]).nullable();
const MAX_NOTAS = 30;
const MAX_TAMANHO_NOTA = 500;

/** Executa a alteração com permissão verificada e devolve o progresso atualizado da ficha. */
async function comMatricula(
  matriculaId: string,
  alterar: (m: Awaited<ReturnType<typeof matriculaPermitida>>, faixa: ReturnType<typeof faixaDaSerie>) => Promise<void>,
): Promise<ResultadoAcao> {
  try {
    const usuario = await usuarioDaAcao();
    const matricula = await matriculaPermitida(usuario, matriculaId);
    const faixa = faixaDaSerie(matricula.turma.serie as Serie);
    await alterar(matricula, faixa);
    return { ok: true, progresso: await registrarProgresso(matriculaId, faixa) };
  } catch (e) {
    if (e instanceof NaoAutorizado || e instanceof z.ZodError || e instanceof ErroValidacao) {
      return { ok: false, erro: e instanceof z.ZodError ? "Dados inválidos." : e.message };
    }
    registrarErro("acoes-ficha", e);
    return { ok: false, erro: "Não foi possível salvar. Tente de novo em instantes." };
  }
}

class ErroValidacao extends Error {}

/** Recalcula o progresso e grava quando a ficha começou e quando ficou completa pela primeira vez. */
async function registrarProgresso(matriculaId: string, faixa: ReturnType<typeof faixaDaSerie>): Promise<ProgressoFicha> {
  const m = await db.matricula.findUniqueOrThrow({
    where: { id: matriculaId },
    include: { marcacoes: true, respostas: true },
  });
  const progresso = progressoFicha(
    faixa,
    Object.fromEntries(m.marcacoes.map((x) => [x.codigo, x.marca])),
    Object.fromEntries(m.respostas.map((r) => [r.chave, { marcado: r.marcado, opcoes: r.opcoes }])),
    m.aproveitamento,
  );
  const agora = new Date();
  // Mudou a ficha de uma avaliação já aprovada: o texto pode não bater mais com as marcações, então volta para revisão.
  const reabrir = m.avaliacaoStatus === "APROVADA";
  await db.matricula.update({
    where: { id: matriculaId },
    data: {
      fichaIniciadaEm: m.fichaIniciadaEm ?? agora,
      fichaConcluidaEm: progresso.completa ? (m.fichaConcluidaEm ?? agora) : m.fichaConcluidaEm,
      ...(reabrir ? { avaliacaoStatus: "RASCUNHO" as const, avaliacaoAprovadaEm: null, aprovadaPor: null } : {}),
    },
  });
  return progresso;
}

export async function marcarBncc(matriculaId: string, codigo: string, marca: Marca | null): Promise<ResultadoAcao> {
  return comMatricula(matriculaId, async (_, faixa) => {
    const valor = marcaSchema.parse(marca);
    if (!codigosDaFaixa(faixa).includes(codigo)) throw new ErroValidacao(`Item da BNCC desconhecido: ${codigo}`);
    if (valor === null) {
      await db.marcacaoBncc.deleteMany({ where: { matriculaId, codigo } });
    } else {
      await db.marcacaoBncc.upsert({
        where: { matriculaId_codigo: { matriculaId, codigo } },
        create: { matriculaId, codigo, marca: valor },
        update: { marca: valor },
      });
    }
  });
}

/** Confirma, num campo de experiência, as marcações do semestre anterior nos itens ainda sem marcação. */
export async function repetirSemestreAnterior(matriculaId: string, sigla: string): Promise<ResultadoAcao> {
  return comMatricula(matriculaId, async (matricula, faixa) => {
    const campo = camposDaFaixa(faixa).find((c) => c.sigla === sigla);
    if (!campo) throw new ErroValidacao("Campo de experiência desconhecido.");
    const ant = semestreAnterior(matricula.turma.ano, matricula.turma.semestre as Semestre);
    const anterior = await db.matricula.findFirst({
      where: { alunoId: matricula.alunoId, turma: { ano: ant.ano, semestre: ant.semestre } },
      include: { marcacoes: true },
    });
    if (!anterior) throw new ErroValidacao("Este aluno não tem marcações do semestre anterior.");
    const atuais = new Set(
      (await db.marcacaoBncc.findMany({ where: { matriculaId }, select: { codigo: true } })).map((m) => m.codigo),
    );
    const codigos = new Set(campo.itens.map((i) => i.codigo));
    const novas = anterior.marcacoes.filter((m) => codigos.has(m.codigo) && !atuais.has(m.codigo));
    if (novas.length) {
      await db.marcacaoBncc.createMany({
        data: novas.map((m) => ({ matriculaId, codigo: m.codigo, marca: m.marca })),
        skipDuplicates: true,
      });
    }
  });
}

export async function salvarResposta(
  matriculaId: string,
  chave: string,
  marcado: boolean,
  opcoes: string[],
): Promise<ResultadoAcao> {
  return comMatricula(matriculaId, async () => {
    const dados = z.object({ marcado: z.boolean(), opcoes: z.array(z.string()).max(20) }).parse({ marcado, opcoes });
    const erro = validarResposta(chave, dados.opcoes);
    if (erro) throw new ErroValidacao(erro);
    await db.respostaChecklist.upsert({
      where: { matriculaId_chave: { matriculaId, chave } },
      create: { matriculaId, chave, ...dados },
      update: dados,
    });
  });
}

export async function salvarNotas(matriculaId: string, notas: string[]): Promise<ResultadoAcao> {
  return comMatricula(matriculaId, async () => {
    const lista = z
      .array(z.string().trim().min(1).max(MAX_TAMANHO_NOTA, `Cada nota pode ter até ${MAX_TAMANHO_NOTA} caracteres.`))
      .max(MAX_NOTAS)
      .parse(notas);
    await db.matricula.update({ where: { id: matriculaId }, data: { notas: lista } });
  });
}

export async function salvarAproveitamento(matriculaId: string, valor: number): Promise<ResultadoAcao> {
  return comMatricula(matriculaId, async () => {
    const v = z.number().int().min(0).max(100).parse(valor);
    await db.matricula.update({ where: { id: matriculaId }, data: { aproveitamento: v } });
  });
}
