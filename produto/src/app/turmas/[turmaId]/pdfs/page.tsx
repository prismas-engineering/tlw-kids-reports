import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirUsuario } from "@/server/sessao";
import { carregarTurma } from "@/server/dados";
import BaixarPdfs from "./BaixarPdfs";

export default async function PdfsPage({ params }: { params: Promise<{ turmaId: string }> }) {
  const { turmaId } = await params;
  const usuario = await exigirUsuario();
  const dados = await carregarTurma(usuario, turmaId);
  if (!dados) notFound();
  const { turma, alunos } = dados;
  const aprovados = alunos.filter((a) => a.avaliacaoStatus === "APROVADA");
  const pendentes = alunos.length - aprovados.length;

  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <p className="muted small" style={{ margin: "0 0 6px" }}>
        <Link href={`/turmas/${turma.id}`}>← {turma.nome}</Link>
      </p>
      <h1 style={{ fontFamily: "var(--font-cond)", fontSize: 32, fontWeight: 600, marginBottom: 6 }}>Relatórios e certificados</h1>
      <p className="muted" style={{ margin: "0 0 20px" }}>
        {aprovados.length} de {alunos.length} alunos com a Avaliação Geral aprovada.
        {pendentes > 0 && ` Os outros ${pendentes} aparecem aqui assim que forem aprovados.`}
      </p>
      <BaixarPdfs
        turmaId={turma.id}
        turmaNome={`${turma.nome} - ${turma.semestre}º sem ${turma.ano}`}
        alunos={aprovados.map((a) => ({ matriculaId: a.matriculaId, nome: a.aluno.nome, horas: a.horas }))}
      />
    </main>
  );
}
