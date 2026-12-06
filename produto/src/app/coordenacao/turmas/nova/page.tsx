import Link from "next/link";
import { exigirCoordenacao } from "@/server/sessao";
import { db } from "@/server/db";
import FormNovaTurma from "./FormNovaTurma";
import s from "../../coord.module.css";

export default async function NovaTurmaPage() {
  await exigirCoordenacao();
  const teachers = await db.usuario.findMany({ where: { ativo: true }, orderBy: { nome: "asc" }, select: { id: true, nome: true, assinatura: true } });
  const hoje = new Date();
  return (
    <main className="page" style={{ maxWidth: 760 }}>
      <p className={s.crumb}><Link href="/coordenacao">← Coordenação</Link></p>
      <h1 className={s.titulo}>Nova turma</h1>
      <p className="muted">Depois de criar, você importa os alunos colando as linhas de uma planilha.</p>
      <div className="card" style={{ marginTop: 16 }}>
        <FormNovaTurma
          teachers={teachers.map((t) => ({ id: t.id, nome: t.assinatura ? `${t.nome} (${t.assinatura})` : t.nome }))}
          ano={hoje.getFullYear()}
          semestre={hoje.getMonth() < 6 ? 1 : 2}
        />
      </div>
    </main>
  );
}
