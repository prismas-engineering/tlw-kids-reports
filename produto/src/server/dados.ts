import "server-only";
import { db } from "./db";
import { NaoAutorizado } from "./sessao";
import type { Usuario } from "@/generated/prisma/client";
import { faixaDaSerie, semestreAnterior, type Semestre, type Serie } from "@/domain/jornada";
import { progressoFicha, type Marca, type Resposta } from "@/domain/ficha";

/** Filtro das turmas que o usuário pode ver: a coordenação vê todas; a teacher, as dela. */
export function filtroTurmas(usuario: Usuario) {
  return usuario.papel === "COORDENACAO" ? {} : { teacherId: usuario.id };
}

export async function turmasDoUsuario(usuario: Usuario) {
  return db.turma.findMany({
    where: filtroTurmas(usuario),
    orderBy: [{ ano: "desc" }, { semestre: "desc" }, { nome: "asc" }],
    include: { escola: true, teacher: true, _count: { select: { matriculas: true } } },
  });
}

function mapaMarcacoes(lista: { codigo: string; marca: Marca }[]): Record<string, Marca> {
  return Object.fromEntries(lista.map((m) => [m.codigo, m.marca]));
}
function mapaRespostas(lista: { chave: string; marcado: boolean; opcoes: string[] }[]): Record<string, Resposta> {
  return Object.fromEntries(lista.map((r) => [r.chave, { marcado: r.marcado, opcoes: r.opcoes }]));
}

/** Turma com os alunos e o progresso de cada ficha. */
export async function carregarTurma(usuario: Usuario, turmaId: string) {
  const turma = await db.turma.findFirst({
    where: { id: turmaId, ...filtroTurmas(usuario) },
    include: {
      escola: true,
      teacher: true,
      matriculas: {
        include: { aluno: true, marcacoes: true, respostas: true },
        orderBy: { aluno: { nome: "asc" } },
      },
    },
  });
  if (!turma) return null;
  const faixa = faixaDaSerie(turma.serie as Serie);
  const alunos = turma.matriculas.map((m) => ({
    matriculaId: m.id,
    aluno: m.aluno,
    horas: m.horas,
    avaliacaoStatus: m.avaliacaoStatus,
    progresso: progressoFicha(faixa, mapaMarcacoes(m.marcacoes), mapaRespostas(m.respostas), m.aproveitamento),
  }));
  return { turma, faixa, alunos };
}

/** Matrícula com permissão verificada. Lança NaoAutorizado se o usuário não puder vê-la. */
export async function matriculaPermitida(usuario: Usuario, matriculaId: string) {
  const matricula = await db.matricula.findUnique({
    where: { id: matriculaId },
    include: { turma: true, aluno: true },
  });
  if (!matricula) throw new NaoAutorizado("Aluno não encontrado.");
  if (usuario.papel !== "COORDENACAO" && matricula.turma.teacherId !== usuario.id) throw new NaoAutorizado();
  return matricula;
}

/** Tudo o que a ficha do aluno precisa: marcações atuais e as do semestre anterior, respostas e navegação. */
export async function carregarFicha(usuario: Usuario, matriculaId: string) {
  let base;
  try {
    base = await matriculaPermitida(usuario, matriculaId);
  } catch (e) {
    if (e instanceof NaoAutorizado) return null;
    throw e;
  }
  const { turma, aluno } = base;
  const anterior = semestreAnterior(turma.ano, turma.semestre as Semestre);

  const [matricula, matriculaAnterior, colegas] = await Promise.all([
    db.matricula.findUniqueOrThrow({
      where: { id: matriculaId },
      include: { marcacoes: true, respostas: true, turma: { include: { teacher: true, escola: true } }, aluno: true },
    }),
    db.matricula.findFirst({
      where: { alunoId: aluno.id, turma: { ano: anterior.ano, semestre: anterior.semestre } },
      include: { marcacoes: true },
    }),
    db.matricula.findMany({
      where: { turmaId: turma.id },
      select: { id: true, aluno: { select: { apelido: true, nome: true } } },
      orderBy: { aluno: { nome: "asc" } },
    }),
  ]);

  const faixa = faixaDaSerie(turma.serie as Serie);
  const marcacoes = mapaMarcacoes(matricula.marcacoes);
  const respostas = mapaRespostas(matricula.respostas);
  const idx = colegas.findIndex((c) => c.id === matriculaId);
  return {
    matricula,
    faixa,
    marcacoes,
    marcacoesAnteriores: matriculaAnterior ? mapaMarcacoes(matriculaAnterior.marcacoes) : {},
    temSemestreAnterior: Boolean(matriculaAnterior),
    respostas,
    progresso: progressoFicha(faixa, marcacoes, respostas, matricula.aproveitamento),
    navegacao: {
      posicao: idx + 1,
      total: colegas.length,
      anterior: colegas[idx - 1] ? { id: colegas[idx - 1].id, apelido: colegas[idx - 1].aluno.apelido } : null,
      proximo: colegas[idx + 1] ? { id: colegas[idx + 1].id, apelido: colegas[idx + 1].aluno.apelido } : null,
    },
  };
}
