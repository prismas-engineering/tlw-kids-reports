import { exigirUsuario } from "@/server/sessao";
import { turmasDoUsuario } from "@/server/dados";
import { NOME_SERIE, type Serie } from "@/domain/jornada";
import s from "./turmas.module.css";

export default async function TurmasPage() {
  const usuario = await exigirUsuario();
  const turmas = await turmasDoUsuario(usuario);
  const periodos = [...new Set(turmas.map((t) => `${t.ano}-${t.semestre}`))];

  return (
    <main className="page">
      <h1 className={s.titulo}>{usuario.papel === "COORDENACAO" ? "Turmas" : "Minhas turmas"}</h1>
      {turmas.length === 0 && (
        <div className={`card ${s.vazio}`}>
          <p>
            {usuario.papel === "COORDENACAO"
              ? "Nenhuma turma cadastrada ainda. Comece pela área da coordenação."
              : "Você ainda não tem turmas. Fale com a coordenação."}
          </p>
          {usuario.papel === "COORDENACAO" && <a className="btn btn--primary" href="/coordenacao">Cadastrar turma</a>}
        </div>
      )}
      {periodos.map((p) => {
        const [ano, semestre] = p.split("-");
        const doPeriodo = turmas.filter((t) => `${t.ano}-${t.semestre}` === p);
        return (
          <section key={p} className={s.periodo}>
            <h2>{semestre}º semestre de {ano}</h2>
            <div className={s.grade}>
              {doPeriodo.map((t) => (
                <a key={t.id} href={`/turmas/${t.id}`} className={`card ${s.turma}`}>
                  <strong>{t.nome}</strong>
                  <span className="muted small">
                    {NOME_SERIE[t.serie as Serie]} · {t._count.matriculas} alunos
                    {usuario.papel === "COORDENACAO" && ` · ${t.teacher?.assinatura ?? "sem teacher"}`}
                  </span>
                </a>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
