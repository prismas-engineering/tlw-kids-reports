"use client";

import { useActionState } from "react";
import { salvarEscola, type Resultado } from "@/server/acoes-coordenacao";
import s from "./coord.module.css";

export default function FormEscola({ nome, mascote }: { nome: string; mascote: string }) {
  const [estado, enviar, enviando] = useActionState<Resultado | null, FormData>((_, f) => salvarEscola(f), null);
  return (
    <form action={enviar} className={s.form}>
      <div className={s.linha}>
        <label className={s.campo}>Nome<input name="nome" defaultValue={nome} required /></label>
        <label className={s.campo}>
          Mascote do certificado
          <select name="mascote" defaultValue={mascote}>
            <option value="CORUJA">Coruja</option>
            <option value="PASSARO_VERMELHO">Pássaro vermelho</option>
            <option value="PASSARO_AZUL">Pássaro azul</option>
          </select>
        </label>
      </div>
      <div className={s.acoes}>
        <button className="btn" disabled={enviando}>{enviando ? "Salvando…" : "Salvar"}</button>
        {estado?.ok && <p className={s.ok}>Salvo.</p>}
        {estado && !estado.ok && <p className={s.erro}>{estado.erro}</p>}
      </div>
    </form>
  );
}
