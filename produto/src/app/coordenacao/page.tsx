import Link from "next/link";
import { exigirCoordenacao } from "@/server/sessao";
import { db } from "@/server/db";
import { NOME_SERIE, type Serie } from "@/domain/jornada";
import FormEscola from "./FormEscola";
import { primeirosPassos, proximoPeriodo } from "@/domain/primeirosPassos";
import s from "./coord.module.css";

export default async function CoordenacaoPage() {
  await exigirCoordenacao();
  const proximo = proximoPeriodo(new Date());
  const [alunosSemGenero, turmasAConfirmar, teachersAtivas, textosSalvos, turmaDoProximo] = await Promise.all([
    db.aluno.count({ where: { genero: null } }),
    db.turma.findMany({ where: { nome: { contains: "a confirmar", mode: "insensitive" } }, select: { id: true, nome: true } }),
    db.usuario.count({ where: { papel: "TEACHER", ativo: true } }),
    db.textoPadrao.count(),
    db.turma.findFirst({
      where: { OR: [{ ano: { gt: proximo.ano } }, { ano: proximo.ano, semestre: { gte: proximo.semestre } }] },
      orderBy: [{ ano: "asc" }, { semestre: "asc" }, { criadaEm: "asc" }],
      include: { _count: { select: { matriculas: true } } },
    }),
  ]);
  const passos = primeirosPassos({
    alunosSemGenero,
    turmasAConfirmar,
    teachersAtivas,
    textosRevisados: textosSalvos > 0,
    proximo,
    turmaDoProximo: turmaDoProximo
      ? { id: turmaDoProximo.id, nome: turmaDoProximo.nome, alunos: turmaDoProximo._count.matriculas, temTeacher: Boolean(turmaDoProximo.teacherId) }
      : null,
  });
  const feitos = passos.filter((x) => x.feito).length;
  const proximoPasso = passos.find((x) => !x.feito);
  const [escola, turmas, usuarios] = await Promise.all([
    db.escola.findFirst({ orderBy: { criadaEm: "asc" } }),
    db.turma.findMany({
      orderBy: [{ ano: "desc" }, { semestre: "desc" }, { nome: "asc" }],
      include: { teacher: true, _count: { select: { matriculas: true } } },
    }),
    db.usuario.count({ where: { ativo: true } }),
  ]);

  return (
    <main className="page">
      <h1 className={s.titulo}>Coordenação</h1>
      <p className="muted">Cadastre as turmas e os alunos do semestre, as teachers e os textos padrão do relatório.</p>

      {proximoPasso ? (
        <section className={`card ${s.passos}`} aria-label="Primeiros passos">
          <div className={s.passosHead}>
            <h2>Primeiros passos</h2>
            <span className="muted small">{feitos} de {passos.length} concluídos</span>
          </div>
          <div className="bar bar--ok"><i style={{ width: `${(feitos / passos.length) * 100}%` }} /></div>
          <ol className={s.passosLista}>
            {passos.map((p) => (
              <li key={p.id} className={p.feito ? s.passoFeito : p === proximoPasso ? s.passoAtual : undefined}>
                <span className={s.passoMarca} aria-hidden>{p.feito ? "✓" : ""}</span>
                <div>
                  <strong>{p.titulo}</strong>
                  <p className="muted small">{p.detalhe}</p>
                </div>
                {!p.feito && (
                  <Link className={`btn btn--sm ${p === proximoPasso ? "btn--primary" : ""}`} href={p.acao.href}>{p.acao.rotulo}</Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <p className={s.ok} style={{ marginTop: 12 }}>✓ Tudo pronto para o {proximo.semestre}º semestre de {proximo.ano}.</p>
      )}

      <div className={s.grade}>
        <div className={`card ${s.bloco}`}>
          <h2>Turmas</h2>
          <p className="muted small">{turmas.length} cadastradas. Crie a turma do semestre e importe os alunos de uma planilha.</p>
          <div className={s.acoes}><Link className="btn btn--primary" href="/coordenacao/turmas/nova">Nova turma</Link></div>
        </div>
        <div className={`card ${s.bloco}`}>
          <h2>Alunos</h2>
          <p className="muted small">Todos os alunos da escola. Complete o gênero e o apelido de quem veio da planilha antiga.</p>
          <div className={s.acoes}><Link className="btn" href="/coordenacao/alunos">Ver alunos</Link></div>
        </div>
        <div className={`card ${s.bloco}`}>
          <h2>Usuários</h2>
          <p className="muted small">{usuarios} com acesso. As teachers entram com um link enviado por e-mail.</p>
          <div className={s.acoes}><Link className="btn" href="/coordenacao/usuarios">Gerenciar usuários</Link></div>
        </div>
        <div className={`card ${s.bloco}`}>
          <h2>Textos padrão</h2>
          <p className="muted small">Abertura e fechos da Avaliação Geral, síntese da BNCC e assinatura.</p>
          <div className={s.acoes}><Link className="btn" href="/coordenacao/textos">Editar textos</Link></div>
        </div>
      </div>

      <section className="card" style={{ marginBottom: 20 }}>
        <div className="card__head"><h2>Todas as turmas</h2></div>
        {turmas.length === 0 ? (
          <p className="muted" style={{ padding: "16px 20px", margin: 0 }}>Nenhuma turma ainda.</p>
        ) : (
          <table className={s.tabela}>
            <thead><tr><th>Turma</th><th>Período</th><th>Teacher</th><th>Alunos</th><th /></tr></thead>
            <tbody>
              {turmas.map((t) => (
                <tr key={t.id}>
                  <td><strong style={{ fontWeight: 500 }}>{t.nome}</strong><br /><span className="muted small">{NOME_SERIE[t.serie as Serie]}</span></td>
                  <td>{t.semestre}º semestre de {t.ano}</td>
                  <td>{t.teacher ? (t.teacher.assinatura ?? t.teacher.nome) : <span className="muted">sem teacher</span>}</td>
                  <td>{t._count.matriculas}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <Link className="btn btn--sm" href={`/coordenacao/turmas/${t.id}`}>Alunos e teacher</Link>{" "}
                    <Link className="btn btn--sm" href={`/turmas/${t.id}`}>Abrir turma</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="card">
        <div className="card__head"><h2>Escola</h2></div>
        <FormEscola nome={escola?.nome ?? "TLW – The Learning Way"} mascote={escola?.mascote ?? "CORUJA"} />
      </section>
    </main>
  );
}
