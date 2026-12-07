import Link from "next/link";
import { exigirCoordenacao } from "@/server/sessao";
import { db } from "@/server/db";
import { NOME_SERIE, type Serie } from "@/domain/jornada";
import FormEscola from "./FormEscola";
import s from "./coord.module.css";

export default async function CoordenacaoPage() {
  await exigirCoordenacao();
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
