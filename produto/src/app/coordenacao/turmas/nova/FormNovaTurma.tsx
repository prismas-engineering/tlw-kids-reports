"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { criarTurma, type Resultado } from "@/server/acoes-coordenacao";
import { NOME_SERIE, SERIES } from "@/domain/jornada";
import s from "../../coord.module.css";

export default function FormNovaTurma({ teachers, ano, semestre }: { teachers: { id: string; nome: string }[]; ano: number; semestre: number }) {
  const router = useRouter();
  const [estado, enviar, enviando] = useActionState<Resultado<{ turmaId: string }> | null, FormData>(async (_, f) => {
    const r = await criarTurma(f);
    if (r.ok) router.push(`/coordenacao/turmas/${r.turmaId}`);
    return r;
  }, null);
  return (
    <form action={enviar} className={s.form}>
      <div className={s.linha}>
        <label className={s.campo}>Nome da turma<input name="nome" placeholder="Ex.: Pré 1 B" required /></label>
        <label className={s.campo}>
          Série
          <select name="serie" defaultValue="PRE_1">
            {SERIES.map((x) => <option key={x} value={x}>{NOME_SERIE[x]}</option>)}
          </select>
        </label>
      </div>
      <div className={s.linha}>
        <label className={s.campo}>Ano<input name="ano" type="number" defaultValue={ano} required /></label>
        <label className={s.campo}>
          Semestre
          <select name="semestre" defaultValue={String(semestre)}>
            <option value="1">1º semestre (entrega em julho)</option>
            <option value="2">2º semestre (entrega em dezembro)</option>
          </select>
        </label>
        <label className={s.campo}>
          Teacher
          <select name="teacherId" defaultValue="">
            <option value="">Definir depois</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
          </select>
        </label>
      </div>
      {estado && !estado.ok && <p className={s.erro}>{estado.erro}</p>}
      <div className={s.acoes}>
        <button className="btn btn--primary" disabled={enviando}>{enviando ? "Criando…" : "Criar turma"}</button>
      </div>
    </form>
  );
}
