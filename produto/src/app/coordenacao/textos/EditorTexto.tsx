"use client";

import { useState, useTransition } from "react";
import { salvarTextoPadrao } from "@/server/acoes-coordenacao";
import s from "../coord.module.css";

export default function EditorTexto({ chave, nome, inicial }: { chave: string; nome: string; inicial: string }) {
  const [texto, setTexto] = useState(inicial);
  const [salvo, setSalvo] = useState(inicial);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendente, start] = useTransition();
  const curto = chave === "saudacao" || chave.startsWith("assinatura");
  return (
    <section className="card" style={{ marginTop: 16 }}>
      <div className={s.form}>
        <label className={s.campo}>
          {nome}
          {curto ? (
            <input value={texto} onChange={(e) => setTexto(e.target.value)} />
          ) : (
            <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={chave === "abertura" ? 8 : 4} />
          )}
        </label>
        <div className={s.acoes}>
          <button className="btn btn--sm" type="button" disabled={pendente || texto === salvo}
            onClick={() => start(async () => {
              const r = await salvarTextoPadrao(chave, texto);
              if (r.ok) { setSalvo(texto); setMsg({ ok: true, texto: "Salvo." }); } else setMsg({ ok: false, texto: r.erro });
            })}>
            {pendente ? "Salvando…" : "Salvar"}
          </button>
          {msg && <p className={msg.ok ? s.ok : s.erro}>{msg.texto}</p>}
        </div>
      </div>
    </section>
  );
}
