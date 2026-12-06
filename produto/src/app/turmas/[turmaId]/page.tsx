import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirUsuario } from "@/server/sessao";
import { carregarTurma } from "@/server/dados";
import { mesDeEntrega, NOME_SERIE, type Semestre, type Serie } from "@/domain/jornada";
import ListaAlunos, { type LinhaAluno } from "./ListaAlunos";
import s from "./turma.module.css";

export default async function TurmaPage({ params }: { params: Promise<{ turmaId: string }> }) {
  const { turmaId } = await params;
  const usuario = await exigirUsuario();
  const dados = await carregarTurma(usuario, turmaId);
  if (!dados) notFound();
  const { turma, alunos } = dados;

  const linhas: LinhaAluno[] = alunos.map((a) => ({
    matriculaId: a.matriculaId,
    nome: a.aluno.nome,
    apelido: a.aluno.apelido,
    genero: a.aluno.genero,
    horas: a.horas,
    progresso: a.progresso,
    avaliacao: a.avaliacaoStatus,
  }));
  const fichas = alunos.filter((a) => a.progresso.completa).length;
  const aprovadas = alunos.filter((a) => a.avaliacaoStatus === "APROVADA").length;
  const proximo =
    alunos.find((a) => a.progresso.bncc.feitos > 0 && !a.progresso.completa) ??
    alunos.find((a) => !a.progresso.completa) ??
    alunos.find((a) => a.avaliacaoStatus !== "APROVADA");
  const base = `/turmas/${turma.id}/alunos`;

  return (
    <main className="page">
      <div className={s.head}>
        <div>
          <p className={s.crumb}>
            <Link href="/turmas">{usuario.papel === "COORDENACAO" ? "Turmas" : "Minhas turmas"}</Link> <span>›</span> {turma.nome}
          </p>
          <h1 className={s.title}>{turma.nome}</h1>
          <p className="muted">
            {NOME_SERIE[turma.serie as Serie]} · {turma.semestre}º semestre de {turma.ano} · entrega em{" "}
            {mesDeEntrega(turma.semestre as Semestre).pt} · {alunos.length} alunos
            {turma.teacher && ` · ${turma.teacher.assinatura ?? turma.teacher.nome}`}
          </p>
        </div>
        {proximo && (
          <div className={s.continuar}>
            <a
              className="btn btn--primary btn--lg"
              href={`${base}/${proximo.matriculaId}${proximo.progresso.completa ? "/avaliacao" : ""}`}
            >
              {fichas === 0 && aprovadas === 0 ? "Começar pelo primeiro aluno" : "Continuar de onde parei"}
            </a>
            <span className="muted small">
              {proximo.aluno.apelido} ·{" "}
              {proximo.progresso.completa
                ? "avaliação a revisar"
                : `${proximo.progresso.bncc.feitos} de ${proximo.progresso.bncc.total} marcações da BNCC`}
            </span>
          </div>
        )}
      </div>

      <section className={s.stats} aria-label="Progresso da turma">
        <Stat rotulo="Fichas preenchidas" valor={fichas} total={alunos.length} ajuda="Marcações da BNCC e checklists" />
        <Stat rotulo="Avaliações aprovadas" valor={aprovadas} total={alunos.length} ajuda="Texto revisado pela teacher" ok />
        <div className={`card ${s.comum}`}>
          <div className={s.comumHead}>
            <h2>Conteúdo comum da turma</h2>
            <a className="btn btn--ghost btn--sm" href={`/turmas/${turma.id}/conteudo`}>Editar</a>
          </div>
          <p className="small">
            <strong>Temas e Atividades:</strong> {turma.temas.length} temas e {turma.acoes.length} ações
          </p>
          <p className="small">
            <strong>Resumo do semestre:</strong> {turma.resumoSemestre || <span className="muted">ainda não preenchido</span>}
          </p>
          <p className="muted small">Entra em todos os relatórios da turma.</p>
        </div>
      </section>

      {alunos.length === 0 ? (
        <div className={`card ${s.vazio}`}>
          <p>Esta turma ainda não tem alunos.</p>
          {usuario.papel === "COORDENACAO" && (
            <a className="btn btn--primary" href={`/coordenacao/turmas/${turma.id}`}>Adicionar alunos</a>
          )}
        </div>
      ) : (
        <ListaAlunos turmaId={turma.id} linhas={linhas} />
      )}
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
        <i style={{ width: `${total ? (valor / total) * 100 : 0}%` }} />
      </div>
      <p className="muted small">{ajuda}</p>
    </div>
  );
}
