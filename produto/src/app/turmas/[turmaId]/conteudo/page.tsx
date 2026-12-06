import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirUsuario } from "@/server/sessao";
import { db } from "@/server/db";
import { filtroTurmas } from "@/server/dados";
import FormConteudo from "./FormConteudo";

export default async function ConteudoPage({ params }: { params: Promise<{ turmaId: string }> }) {
  const { turmaId } = await params;
  const usuario = await exigirUsuario();
  const turma = await db.turma.findFirst({ where: { id: turmaId, ...filtroTurmas(usuario) } });
  if (!turma) notFound();
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <p className="muted small" style={{ margin: "0 0 6px" }}><Link href={`/turmas/${turma.id}`}>← {turma.nome}</Link></p>
      <h1 style={{ fontFamily: "var(--font-cond)", fontSize: 32, fontWeight: 600, margin: "0 0 6px" }}>Conteúdo comum da turma</h1>
      <p className="muted" style={{ margin: "0 0 16px" }}>Preenchido uma vez e usado em todos os relatórios da turma.</p>
      <FormConteudo turmaId={turma.id} temas={turma.temas} acoes={turma.acoes} resumo={turma.resumoSemestre} />
    </main>
  );
}
