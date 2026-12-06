import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ALUNOS, TURMA, TOTAL_BNCC, fichaConcluida } from "@/data/turma-exemplo";
import ListaAlunos from "./ListaAlunos";
import s from "./turma.module.css";

export function generateStaticParams() {
  return [{ turma: TURMA.id }];
}

export default function TurmaPage({ params }: { params: Promise<{ turma: string }> }) {
  return (
    <Suspense fallback={<main className="page" />}>
      <Conteudo params={params} />
    </Suspense>
  );
}

async function Conteudo({ params }: { params: Promise<{ turma: string }> }) {
  const { turma } = await params;
  if (turma !== TURMA.id) notFound();

  const fichas = ALUNOS.filter(fichaConcluida).length;
  const aprovadas = ALUNOS.filter((a) => a.avaliacao === "aprovada").length;
  const proximo =
    ALUNOS.find((a) => a.bnccConfirmados > 0 && !fichaConcluida(a)) ??
    ALUNOS.find((a) => !fichaConcluida(a)) ??
    ALUNOS.find((a) => a.avaliacao !== "aprovada");

  return (
    <main className="page">
      <div className={s.head}>
        <div>
          <p className={s.crumb}>
            <a href={`/turmas/${TURMA.id}`}>Minhas turmas</a> <span>›</span> {TURMA.nome}
          </p>
          <h1 className={s.title}>{TURMA.nome}</h1>
          <p className="muted">
            {TURMA.semestre}º semestre de {TURMA.ano} · entrega em {TURMA.entrega} · {ALUNOS.length} alunos · {TURMA.teacher}
          </p>
        </div>
        {proximo && (
          <div className={s.continuar}>
            <a className="btn btn--primary btn--lg" href={`/turmas/${TURMA.id}/alunos/${proximo.id}`}>
              Continuar de onde parei
            </a>
            <span className="muted small">
              {proximo.apelido} · {proximo.bnccConfirmados} de {TOTAL_BNCC} marcações da BNCC
            </span>
          </div>
        )}
      </div>

      <section className={s.stats} aria-label="Progresso da turma">
        <Stat rotulo="Fichas preenchidas" valor={fichas} total={ALUNOS.length} ajuda="Marcações da BNCC e checklists" />
        <Stat rotulo="Avaliações aprovadas" valor={aprovadas} total={ALUNOS.length} ajuda="Texto revisado pela teacher" ok />
        <div className={`card ${s.comum}`}>
          <div className={s.comumHead}>
            <h2>Conteúdo comum da turma</h2>
            <button className="btn btn--ghost btn--sm" type="button">Editar</button>
          </div>
          <p className="small">
            <strong>Temas e Atividades:</strong> 12 temas e 12 ações
          </p>
          <p className="small">
            <strong>Resumo do semestre:</strong> histórias TLW (Family, House, Garden), Halloween e Thanksgiving
          </p>
          <p className="muted small">Entra em todos os relatórios da turma.</p>
        </div>
      </section>

      <ListaAlunos />
    </main>
  );
}

function Stat({ rotulo, valor, total, ajuda, ok }: { rotulo: string; valor: number; total: number; ajuda: string; ok?: boolean }) {
  return (
    <div className={`card ${s.stat}`}>
      <p className={s.statRotulo}>{rotulo}</p>
      <p className={s.statValor}>
        {valor} <span>de {total}</span>
      </p>
      <div className={`bar ${ok ? "bar--ok" : ""}`}>
        <i style={{ width: `${(valor / total) * 100}%` }} />
      </div>
      <p className="muted small">{ajuda}</p>
    </div>
  );
}
