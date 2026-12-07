import "server-only";
import { db } from "@/server/db";
import { matriculaPermitida } from "@/server/dados";
import { NaoAutorizado } from "@/server/sessao";
import { carregarTextos, textosDoAluno, type TextosDoAluno } from "@/server/textos";
import type { Usuario } from "@/generated/prisma/client";
import { camposDaFaixa, type CampoBncc, type FaixaBncc } from "@/data/bncc";
import { aproveitamentosDaJornada, curvasDoGrafico, type CurvasGrafico } from "@/domain/grafico";
import { progressoFicha, type Marca, type Resposta } from "@/domain/ficha";
import {
  faixaDaSerie, mesDeEntrega, NOME_SERIE, ordinalIngles, pontoAtual, projecaoHoras, semestreAnterior,
  type Semestre, type Serie,
} from "@/domain/jornada";
import { familiaDoModulo, moduloDeHoras, type Familia } from "@/domain/modulo";

export type DadosRelatorio = {
  aluno: { nome: string; apelido: string; genero: "F" | "M" };
  horas: number;
  modulo: number;
  familia: Familia;
  ordinal: string;
  serie: string;
  semestre: Semestre;
  ano: number;
  mes: { pt: string; en: string };
  teacher: string;
  coordenacao: string;
  mascote: "coruja" | "passaro_vermelho" | "passaro_azul";
  faixa: FaixaBncc;
  campos: CampoBncc[];
  marcacoes: Record<string, Marca>;
  respostas: Record<string, Resposta>;
  temas: string[];
  acoes: string[];
  textos: TextosDoAluno;
  paragrafos: string[];
  grafico: { curvas: CurvasGrafico; projecao: number; estimados: number };
};

export type ResultadoDados = { ok: true; dados: DadosRelatorio } | { ok: false; status: number; erro: string };

const MASCOTE = { CORUJA: "coruja", PASSARO_VERMELHO: "passaro_vermelho", PASSARO_AZUL: "passaro_azul" } as const;

export async function carregarDadosRelatorio(usuario: Usuario, matriculaId: string): Promise<ResultadoDados> {
  try {
    await matriculaPermitida(usuario, matriculaId);
  } catch (e) {
    if (e instanceof NaoAutorizado) return { ok: false, status: 404, erro: "Aluno não encontrado." };
    throw e;
  }
  const m = await db.matricula.findUniqueOrThrow({
    where: { id: matriculaId },
    include: { aluno: true, marcacoes: true, respostas: true, turma: { include: { teacher: true, escola: true } } },
  });
  if (m.avaliacaoStatus !== "APROVADA") {
    return { ok: false, status: 409, erro: "O relatório só pode ser gerado depois que a Avaliação Geral for aprovada." };
  }
  const genero = m.aluno.genero;
  if (!genero) {
    return { ok: false, status: 409, erro: "Informe o gênero do aluno (Coordenação → Alunos) antes de gerar o relatório." };
  }
  const faixaAtual = faixaDaSerie(m.turma.serie as Serie);
  const progresso = progressoFicha(
    faixaAtual,
    Object.fromEntries(m.marcacoes.map((x) => [x.codigo, x.marca])),
    Object.fromEntries(m.respostas.map((r) => [r.chave, { marcado: r.marcado, opcoes: r.opcoes }])),
    m.aproveitamento,
  );
  if (!progresso.completa) {
    return { ok: false, status: 409, erro: "A ficha deste aluno está incompleta. Complete a ficha e aprove a avaliação de novo." };
  }

  const serie = m.turma.serie as Serie;
  const semestre = m.turma.semestre as Semestre;
  const modulo = moduloDeHoras(m.horas);

  // Um aproveitamento por semestre concluído, do primeiro ao atual.
  const historico = await db.matricula.findMany({
    where: { alunoId: m.alunoId },
    select: { aproveitamento: true, turma: { select: { ano: true, semestre: true } } },
  });
  const porSemestre = new Map(historico.map((h) => [`${h.turma.ano}-${h.turma.semestre}`, h.aproveitamento]));
  const alinhados: (number | null)[] = [];
  let atual = { ano: m.turma.ano, semestre };
  for (let k = 0; k < modulo; k++) {
    alinhados.unshift(porSemestre.get(`${atual.ano}-${atual.semestre}`) ?? null);
    atual = semestreAnterior(atual.ano, atual.semestre);
  }
  const aproveitamentos = aproveitamentosDaJornada(alinhados);
  const textosPadrao = await carregarTextos();

  const faixa = faixaDaSerie(serie);
  return {
    ok: true,
    dados: {
      aluno: { nome: m.aluno.nome, apelido: m.aluno.apelido, genero },
      horas: m.horas,
      modulo,
      familia: familiaDoModulo(modulo),
      ordinal: ordinalIngles(modulo),
      serie: NOME_SERIE[serie],
      semestre,
      ano: m.turma.ano,
      mes: mesDeEntrega(semestre),
      teacher: m.turma.teacher?.assinatura ?? m.turma.teacher?.nome ?? "Teacher",
      coordenacao: textosPadrao["assinatura.coordenacao"] ?? "Daniel Adour",
      mascote: MASCOTE[m.turma.escola.mascote],
      faixa,
      campos: camposDaFaixa(faixa),
      marcacoes: Object.fromEntries(m.marcacoes.map((x) => [x.codigo, x.marca])),
      respostas: Object.fromEntries(m.respostas.map((r) => [r.chave, { marcado: r.marcado, opcoes: r.opcoes }])),
      temas: m.turma.temas,
      acoes: m.turma.acoes,
      textos: textosDoAluno(textosPadrao, { apelido: m.aluno.apelido, genero }, m.horas),
      paragrafos: m.avaliacaoParagrafos,
      grafico: {
        curvas: curvasDoGrafico({ pontoAtual: pontoAtual(serie, semestre), horas: m.horas, aproveitamentos: aproveitamentos.valores }),
        projecao: projecaoHoras(serie, semestre, m.horas),
        estimados: aproveitamentos.estimados,
      },
    },
  };
}
