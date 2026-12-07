"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { atualizarTurma, definirTeacher, importarAlunosNaTurma, removerMatricula, type PreviaImportacao } from "@/server/acoes-coordenacao";
import { NOME_SERIE, SERIES } from "@/domain/jornada";
import s from "../../coord.module.css";

type Aluno = { matriculaId: string; nome: string; apelido: string; genero: "F" | "M" | null; horas: number; removivel: boolean };

const SITUACAO = { novo: "Novo aluno", "ja-cadastrado": "Já cadastrado: confira se é a mesma criança (o histórico continua)", "ja-na-turma": "Já está na turma" };

export default function GestaoTurma(p: {
  turmaId: string; nome: string; serie: string; teacherId: string | null; teachers: { id: string; nome: string }[]; alunos: Aluno[];
}) {
  const router = useRouter();
  const [pendente, start] = useTransition();
  const [texto, setTexto] = useState("");
  const [previa, setPrevia] = useState<PreviaImportacao | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [nomeTurma, setNomeTurma] = useState(p.nome);
  const [serie, setSerie] = useState(p.serie);

  function rodar(fn: () => Promise<{ ok: boolean; erro?: string }>, sucesso?: string) {
    setMsg(null);
    start(async () => {
      const r = await fn();
      if (!r.ok) setMsg({ ok: false, texto: r.erro ?? "Erro." });
      else {
        if (sucesso) setMsg({ ok: true, texto: sucesso });
        router.refresh();
      }
    });
  }

  function verPrevia() {
    setMsg(null);
    start(async () => {
      const r = await importarAlunosNaTurma(p.turmaId, texto, false);
      if (!r.ok) setMsg({ ok: false, texto: r.erro });
      else setPrevia(r.previa);
    });
  }

  function confirmar() {
    start(async () => {
      const r = await importarAlunosNaTurma(p.turmaId, texto, true);
      if (!r.ok) return setMsg({ ok: false, texto: r.erro });
      setMsg({ ok: true, texto: `${r.importados} ${r.importados === 1 ? "aluno importado" : "alunos importados"}.` });
      setTexto("");
      setPrevia(null);
      router.refresh();
    });
  }

  const validos = previa?.alunos.filter((a) => a.situacao !== "ja-na-turma").length ?? 0;

  return (
    <>
      <section className="card" style={{ marginTop: 16 }}>
        <div className="card__head"><h2>Turma</h2></div>
        <div className={s.form}>
          <div className={s.linha}>
            <label className={s.campo}>Nome<input value={nomeTurma} onChange={(e) => setNomeTurma(e.target.value)} /></label>
            <label className={s.campo}>
              Série
              <select value={serie} onChange={(e) => setSerie(e.target.value)}>
                {SERIES.map((x) => <option key={x} value={x}>{NOME_SERIE[x]}</option>)}
              </select>
            </label>
          </div>
          <div className={s.acoes}>
            <button className="btn btn--sm" type="button" disabled={pendente || (nomeTurma === p.nome && serie === p.serie)}
              onClick={() => rodar(() => atualizarTurma(p.turmaId, { nome: nomeTurma, serie }), "Turma atualizada.")}>
              Salvar nome e série
            </button>
          </div>
        </div>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <div className="card__head"><h2>Teacher da turma</h2></div>
        <div className={s.form}>
          <label className={s.campo}>
            Quem preenche as fichas desta turma
            <select defaultValue={p.teacherId ?? ""} disabled={pendente} onChange={(e) => rodar(() => definirTeacher(p.turmaId, e.target.value || null), "Teacher atualizada.")}>
              <option value="">Sem teacher</option>
              {p.teachers.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </select>
          </label>
        </div>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <div className="card__head"><h2>Importar alunos</h2></div>
        <div className={s.form}>
          <label className={s.campo}>
            Cole as linhas da planilha
            <span className={s.ajuda}>
              Uma linha por aluno: nome completo, apelido (opcional), gênero (F ou M) e as horas que terá ao concluir este semestre.
              Funciona colando do Excel ou do Google Sheets.
            </span>
            <textarea
              value={texto}
              onChange={(e) => { setTexto(e.target.value); setPrevia(null); }}
              placeholder={"Lucas Prado Menezes\tLucas\tM\t400\nSofia Almeida Prado\tSofia\tF\t200"}
            />
          </label>
          <div className={s.acoes}>
            <button className="btn" type="button" onClick={verPrevia} disabled={!texto.trim() || pendente}>Conferir antes de importar</button>
            {previa && (
              <button className="btn btn--primary" type="button" onClick={confirmar} disabled={!validos || pendente}>
                Importar {validos} {validos === 1 ? "aluno" : "alunos"}
              </button>
            )}
          </div>
          {msg && <p className={msg.ok ? s.ok : s.erro} role="status">{msg.texto}</p>}
          {previa && (
            <>
              {previa.erros.length > 0 && (
                <div>
                  <p className={s.erro}>Estas linhas não serão importadas:</p>
                  <ul className="small">{previa.erros.map((e) => <li key={e.linha}>Linha {e.linha}: {e.mensagem}</li>)}</ul>
                </div>
              )}
              {previa.alunos.length > 0 && (
                <table className={s.tabela}>
                  <thead><tr><th>Nome</th><th>Apelido</th><th>Gênero</th><th>Horas</th><th>Situação</th></tr></thead>
                  <tbody>
                    {previa.alunos.map((a) => (
                      <tr key={a.nome} className={a.situacao === "ja-na-turma" ? s.inativo : undefined}>
                        <td>{a.nome}</td><td>{a.apelido}</td><td>{a.genero === "F" ? "Menina" : "Menino"}</td><td>{a.horas}</td><td>{SITUACAO[a.situacao]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <div className="card__head"><h2>Alunos da turma ({p.alunos.length})</h2></div>
        {p.alunos.length === 0 ? (
          <p className="muted" style={{ padding: "16px 20px", margin: 0 }}>Nenhum aluno ainda.</p>
        ) : (
          <table className={s.tabela}>
            <thead><tr><th>Nome</th><th>Apelido</th><th>Gênero</th><th>Horas</th><th /></tr></thead>
            <tbody>
              {p.alunos.map((a) => (
                <tr key={a.matriculaId}>
                  <td>{a.nome}</td><td>{a.apelido}</td><td>{a.genero === "F" ? "Menina" : a.genero === "M" ? "Menino" : "—"}</td><td>{a.horas}</td>
                  <td style={{ textAlign: "right" }}>
                    {a.removivel ? (
                      <button className="btn btn--ghost btn--sm" type="button" disabled={pendente} onClick={() => rodar(() => removerMatricula(a.matriculaId), `${a.apelido} saiu da turma.`)}>
                        Tirar da turma
                      </button>
                    ) : (
                      <span className="muted small">Ficha começada</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
