import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirCoordenacao } from "@/server/sessao";
import { db } from "@/server/db";
import { NOME_SERIE, type Serie } from "@/domain/jornada";
import GestaoTurma from "./GestaoTurma";
import s from "../../coord.module.css";

export default async function TurmaCoordenacaoPage({ params }: { params: Promise<{ turmaId: string }> }) {
  const { turmaId } = await params;
  await exigirCoordenacao();
  const turma = await db.turma.findUnique({
    where: { id: turmaId },
    include: { matriculas: { include: { aluno: true }, orderBy: { aluno: { nome: "asc" } } } },
  });
  if (!turma) notFound();
  const teachers = await db.usuario.findMany({ where: { ativo: true }, orderBy: { nome: "asc" }, select: { id: true, nome: true, assinatura: true } });

  return (
    <main className="page" style={{ maxWidth: 980 }}>
      <p className={s.crumb}><Link href="/coordenacao">← Coordenação</Link></p>
      <h1 className={s.titulo}>{turma.nome}</h1>
      <p className="muted">{NOME_SERIE[turma.serie as Serie]} · {turma.semestre}º semestre de {turma.ano} · <Link href={`/turmas/${turma.id}`}>abrir a turma</Link></p>
      <GestaoTurma
        turmaId={turma.id}
        nome={turma.nome}
        serie={turma.serie}
        teacherId={turma.teacherId}
        teachers={teachers.map((t) => ({ id: t.id, nome: t.assinatura ? `${t.nome} (${t.assinatura})` : t.nome }))}
        alunos={turma.matriculas.map((m) => ({
          matriculaId: m.id, nome: m.aluno.nome, apelido: m.aluno.apelido, genero: m.aluno.genero, horas: m.horas,
          removivel: !m.fichaIniciadaEm && m.avaliacaoStatus === "NAO_INICIADA",
        }))}
      />
    </main>
  );
}
