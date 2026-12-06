import { Suspense } from "react";
import { notFound } from "next/navigation";
import CabecalhoAluno from "@/components/CabecalhoAluno";
import { ALUNOS, TURMA, alunoPorId } from "@/data/turma-exemplo";
import Ficha from "./Ficha";

export function generateStaticParams() {
  return ALUNOS.map((a) => ({ turma: TURMA.id, aluno: a.id }));
}

export default function FichaPage({ params }: { params: Promise<{ turma: string; aluno: string }> }) {
  return (
    <Suspense fallback={<main className="page" />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: Promise<{ turma: string; aluno: string }> }) {
  const { turma, aluno: id } = await params;
  const aluno = alunoPorId(id);
  if (turma !== TURMA.id || !aluno) notFound();

  return (
    <main className="page">
      <CabecalhoAluno aluno={aluno} etapa="ficha" />
      <Ficha aluno={aluno} />
    </main>
  );
}
