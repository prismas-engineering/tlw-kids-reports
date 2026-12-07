"use server";

import { z } from "zod";
import { db } from "./db";
import { registrarErro } from "./log";
import { NaoAutorizado, usuarioDaAcao } from "./sessao";
import { carregarAvaliacao, checarParagrafos, contextoChecagem, montarEntrada, pessoasDaEscola } from "./avaliacao";
import { ErroIA, gerarRascunho, modeloConfigurado } from "./ia";
import { desanonimizar } from "@/domain/anonimizacao";
import type { Checagem } from "@/domain/checagens";

export type ResultadoRascunho = { ok: true; paragrafos: string[]; alertas: string[] } | { ok: false; erro: string };
export type ResultadoAprovacao = { ok: true } | { ok: false; erro: string; checagens?: Checagem[] };
export type ResultadoSalvar = { ok: true } | { ok: false; erro: string };

const paragrafosSchema = z.array(z.string().max(3000)).max(12);

async function carregarPermitido(matriculaId: string) {
  const usuario = await usuarioDaAcao();
  const dados = await carregarAvaliacao(usuario, matriculaId);
  if (!dados) throw new NaoAutorizado("Aluno não encontrado.");
  if (dados.semGenero) throw new NaoAutorizado("Informe o gênero do aluno (Coordenação → Alunos) antes da Avaliação Geral.");
  return { usuario, dados };
}

function mensagem(e: unknown): string {
  if (e instanceof NaoAutorizado || e instanceof ErroIA) return e.message;
  if (e instanceof z.ZodError) return "Texto inválido ou longo demais.";
  registrarErro("acoes-avaliacao", e);
  return "Algo deu errado. Tente de novo em instantes.";
}

export async function gerarRascunhoAvaliacao(matriculaId: string): Promise<ResultadoRascunho> {
  try {
    const { dados } = await carregarPermitido(matriculaId);
    if (!dados.progresso.completa) return { ok: false, erro: "Termine a ficha antes de gerar o rascunho." };
    const { matricula } = dados;
    const entrada = montarEntrada({
      faixa: dados.faixa,
      genero: dados.genero,
      serie: matricula.turma.serie,
      ano: matricula.turma.ano,
      semestre: matricula.turma.semestre,
      horas: matricula.horas,
      marcacoes: dados.marcacoes,
      anteriores: dados.marcacoesAnteriores,
      respostas: dados.respostas,
      notas: matricula.notas,
      aproveitamento: matricula.aproveitamento,
      resumoDaTurma: matricula.turma.resumoSemestre,
      pessoas: await pessoasDaEscola(matricula.turma.escolaId, matricula.alunoId),
    });
    const saida = await gerarRascunho(entrada);
    const paragrafos = saida.paragrafos.map((p) => desanonimizar(p, matricula.aluno.apelido));
    await db.$transaction([
      db.rascunhoIA.create({ data: { matriculaId, modelo: modeloConfigurado(), entrada, paragrafos: saida.paragrafos } }),
      db.matricula.update({
        where: { id: matriculaId },
        data: { avaliacaoParagrafos: paragrafos, avaliacaoStatus: "RASCUNHO", avaliacaoAprovadaEm: null, aprovadaPor: null },
      }),
    ]);
    return { ok: true, paragrafos, alertas: saida.alertas };
  } catch (e) {
    return { ok: false, erro: mensagem(e) };
  }
}

/** Salva a edição da teacher. Editar uma avaliação aprovada a devolve para rascunho. */
export async function salvarParagrafos(matriculaId: string, paragrafos: string[]): Promise<ResultadoSalvar> {
  try {
    await carregarPermitido(matriculaId);
    const lista = paragrafosSchema.parse(paragrafos);
    await db.matricula.update({
      where: { id: matriculaId },
      data: { avaliacaoParagrafos: lista, avaliacaoStatus: "RASCUNHO", avaliacaoAprovadaEm: null, aprovadaPor: null },
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, erro: mensagem(e) };
  }
}

/** Aprova só se a ficha estiver completa e as checagens passarem no servidor. */
export async function aprovarAvaliacao(matriculaId: string, paragrafos: string[]): Promise<ResultadoAprovacao> {
  try {
    const { usuario, dados } = await carregarPermitido(matriculaId);
    if (!dados.progresso.completa) return { ok: false, erro: "A ficha deste aluno não está completa." };
    const lista = paragrafosSchema.parse(paragrafos).map((p) => p.trim()).filter(Boolean);
    if (lista.length === 0) return { ok: false, erro: "A avaliação está vazia." };
    const checagens = checarParagrafos(lista, contextoChecagem(dados, dados.textos.familia));
    if (checagens.some((c) => !c.ok)) return { ok: false, erro: "Resolva os alertas da conferência para aprovar.", checagens };
    await db.matricula.update({
      where: { id: matriculaId },
      data: { avaliacaoParagrafos: lista, avaliacaoStatus: "APROVADA", avaliacaoAprovadaEm: new Date(), aprovadaPor: usuario.id },
    });
    return { ok: true };
  } catch (e) {
    return { ok: false, erro: mensagem(e) };
  }
}
