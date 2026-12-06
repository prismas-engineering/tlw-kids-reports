"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { salvarConteudoTurma } from "@/server/acoes-coordenacao";
import s from "../../../coordenacao/coord.module.css";

export default function FormConteudo(p: { turmaId: string; temas: string[]; acoes: string[]; resumo: string }) {
  const router = useRouter();
  const [temas, setTemas] = useState(p.temas.join("\n"));
  const [acoes, setAcoes] = useState(p.acoes.join("\n"));
  const [resumo, setResumo] = useState(p.resumo);
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendente, start] = useTransition();
  const linhas = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);

  return (
    <div className="card">
      <div className={s.form}>
        <div className={s.linha}>
          <label className={s.campo}>
            Temas
            <span className={s.ajuda}>Um por linha. Vão para a tabela “Temas e Atividades”.</span>
            <textarea value={temas} onChange={(e) => setTemas(e.target.value)} rows={12} placeholder={"Family and relationships\nHouse and furniture"} />
          </label>
          <label className={s.campo}>
            Ações
            <span className={s.ajuda}>Uma por linha.</span>
            <textarea value={acoes} onChange={(e) => setAcoes(e.target.value)} rows={12} placeholder={"Walking and running\nColouring and drawing"} />
          </label>
        </div>
        <label className={s.campo}>
          Resumo do semestre
          <span className={s.ajuda}>O que a turma trabalhou: histórias TLW, datas comemorativas, projetos. Ajuda a IA a contextualizar a avaliação.</span>
          <textarea value={resumo} onChange={(e) => setResumo(e.target.value)} rows={4} />
        </label>
        <div className={s.acoes}>
          <button className="btn btn--primary" type="button" disabled={pendente}
            onClick={() => start(async () => {
              const r = await salvarConteudoTurma(p.turmaId, { temas: linhas(temas), acoes: linhas(acoes), resumoSemestre: resumo });
              if (r.ok) { setMsg({ ok: true, texto: "Salvo." }); router.refresh(); } else setMsg({ ok: false, texto: r.erro });
            })}>
            {pendente ? "Salvando…" : "Salvar"}
          </button>
          {msg && <p className={msg.ok ? s.ok : s.erro}>{msg.texto}</p>}
        </div>
      </div>
    </div>
  );
}
