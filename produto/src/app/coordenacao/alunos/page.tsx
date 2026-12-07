import Link from "next/link";
import { exigirCoordenacao } from "@/server/sessao";
import { db } from "@/server/db";
import ListaAlunosEscola from "./ListaAlunosEscola";
import s from "../coord.module.css";

export default async function AlunosPage() {
  await exigirCoordenacao();
  const alunos = await db.aluno.findMany({
    orderBy: { nome: "asc" },
    include: { matriculas: { include: { turma: { select: { nome: true, ano: true, semestre: true } } } } },
  });
  const linhas = alunos.map((a) => {
    const ultima = [...a.matriculas].sort((x, y) => y.turma.ano - x.turma.ano || y.turma.semestre - x.turma.semestre)[0];
    return {
      id: a.id, nome: a.nome, apelido: a.apelido, genero: a.genero,
      turma: ultima ? `${ultima.turma.nome} · ${ultima.turma.semestre}º sem ${ultima.turma.ano}` : null,
    };
  });
  const semGenero = linhas.filter((l) => !l.genero).length;
  return (
    <main className="page" style={{ maxWidth: 1000 }}>
      <p className={s.crumb}><Link href="/coordenacao">← Coordenação</Link></p>
      <h1 className={s.titulo}>Alunos</h1>
      <p className="muted">
        {linhas.length} alunos cadastrados{semGenero > 0 && `, ${semGenero} sem gênero informado`}. O gênero é necessário para a
        Avaliação Geral; o apelido é como a criança é chamada no texto. As alterações são salvas sozinhas.
      </p>
      <ListaAlunosEscola alunos={linhas} />
    </main>
  );
}
