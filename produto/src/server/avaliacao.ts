import "server-only";
import { db } from "./db";
import { carregarFicha } from "./dados";
import { carregarTextos, textosDoAluno } from "./textos";
import type { EntradaRascunho } from "./ia";
import type { Usuario } from "@/generated/prisma/client";
import { camposDaFaixa, type FaixaBncc } from "@/data/bncc";
import { CHECKLISTS } from "@/data/checklists";
import { anonimizar, type PessoasDaTurma } from "@/domain/anonimizacao";
import { checarAvaliacao, type Checagem } from "@/domain/checagens";
import { evoluiu, type Marca, type Resposta } from "@/domain/ficha";
import { NOME_SERIE, type Semestre, type Serie } from "@/domain/jornada";
import { moduloDeHoras, nomeDoCubo } from "@/domain/modulo";

export async function pessoasDaTurma(turmaId: string, alunoId: string): Promise<PessoasDaTurma> {
  const matriculas = await db.matricula.findMany({ where: { turmaId }, select: { aluno: { select: { id: true, nome: true, apelido: true } } } });
  const aluno = matriculas.find((m) => m.aluno.id === alunoId)!.aluno;
  return {
    aluno: { nome: aluno.nome, apelido: aluno.apelido },
    colegas: matriculas.filter((m) => m.aluno.id !== alunoId).map((m) => ({ nome: m.aluno.nome, apelido: m.aluno.apelido })),
  };
}

/** Para a anonimização: o aluno e todas as outras crianças da escola (não só da turma). */
export async function pessoasDaEscola(escolaId: string, alunoId: string): Promise<PessoasDaTurma> {
  const alunos = await db.aluno.findMany({ where: { escolaId }, select: { id: true, nome: true, apelido: true } });
  const aluno = alunos.find((a) => a.id === alunoId)!;
  return {
    aluno: { nome: aluno.nome, apelido: aluno.apelido },
    colegas: alunos.filter((a) => a.id !== alunoId).map((a) => ({ nome: a.nome, apelido: a.apelido })),
  };
}

/** Tudo o que a tela da Avaliação Geral precisa. */
export async function carregarAvaliacao(usuario: Usuario, matriculaId: string) {
  const ficha = await carregarFicha(usuario, matriculaId);
  if (!ficha) return null;
  const { matricula } = ficha;
  const genero = matricula.aluno.genero;
  // Sem gênero não há como escrever nem conferir o texto: a tela pede para informar antes.
  if (!genero) return { ...ficha, semGenero: true as const };
  const [textos, pessoas, ultimo] = await Promise.all([
    carregarTextos(),
    pessoasDaTurma(matricula.turmaId, matricula.alunoId),
    db.rascunhoIA.findFirst({ where: { matriculaId }, orderBy: { criadoEm: "desc" }, select: { criadoEm: true, modelo: true } }),
  ]);
  return {
    ...ficha,
    semGenero: false as const,
    genero,
    pessoas,
    textos: textosDoAluno(textos, { apelido: matricula.aluno.apelido, genero }, matricula.horas),
    ultimoRascunho: ultimo,
  };
}

export function contextoChecagem(
  dados: { pessoas: PessoasDaTurma; genero: "F" | "M"; matricula: { aluno: { nome: string; apelido: string }; turma: { ano: number; semestre: number } } },
  familia: string,
) {
  const { aluno, turma } = dados.matricula;
  return {
    nome: aluno.nome,
    apelido: aluno.apelido,
    genero: dados.genero,
    semestre: turma.semestre as Semestre,
    ano: turma.ano,
    familiaModulo: familia,
    outrosNomes: dados.pessoas.colegas.map((c) => c.apelido),
  };
}

/** As checagens rodam sobre os parágrafos sobre a criança (os textos fixos já saem corretos). */
export function checarParagrafos(paragrafos: string[], ctx: ReturnType<typeof contextoChecagem>): Checagem[] {
  return checarAvaliacao(paragrafos.join("\n"), ctx);
}

/** Monta a entrada da IA, anonimizada. */
export function montarEntrada(args: {
  faixa: FaixaBncc;
  genero: "F" | "M";
  serie: string;
  ano: number;
  semestre: number;
  horas: number;
  marcacoes: Record<string, Marca>;
  anteriores: Record<string, Marca>;
  respostas: Record<string, Resposta>;
  notas: string[];
  aproveitamento: number | null;
  resumoDaTurma: string;
  pessoas: PessoasDaTurma;
}): EntradaRascunho {
  const anon = (t: string) => anonimizar(t, args.pessoas);
  const modulo = moduloDeHoras(args.horas);
  return {
    genero: args.genero === "M" ? "menino" : "menina",
    semestre: `${args.semestre}º semestre de ${args.ano}`,
    serie: NOME_SERIE[args.serie as Serie] ?? args.serie,
    modulo: `módulo ${modulo}, ${nomeDoCubo(modulo)}`,
    bncc: camposDaFaixa(args.faixa).map((campo) => {
      const com = (m: Marca) => campo.itens.filter((i) => args.marcacoes[i.codigo] === m).map((i) => i.descricao);
      return {
        campo: campo.nome,
        consolidados: com("C"),
        emDesenvolvimento: com("D"),
        iniciados: com("I"),
        evoluiram: campo.itens
          .filter((i) => evoluiu(args.anteriores[i.codigo], args.marcacoes[i.codigo]))
          .map((i) => `${i.descricao} (${args.anteriores[i.codigo]} → ${args.marcacoes[i.codigo]})`),
      };
    }),
    checklists: CHECKLISTS.map((l) => ({
      lista: l.nome,
      itens: l.itens
        .filter((i) => args.respostas[`${l.id}.${i.id}`]?.marcado || args.respostas[`${l.id}.${i.id}`]?.opcoes.length)
        .map((i) => {
          const opcoes = args.respostas[`${l.id}.${i.id}`]?.opcoes ?? [];
          return opcoes.length ? `${i.texto}: ${opcoes.join(", ")}` : i.texto;
        }),
    })),
    notas: args.notas.map(anon),
    aproveitamento: args.aproveitamento,
    resumoDaTurma: anon(args.resumoDaTurma),
  };
}
