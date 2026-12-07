"use client";

import { useState } from "react";
import { zipSync } from "fflate";

type Aluno = { matriculaId: string; nome: string; horas: number };

function baixar(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export default function BaixarPdfs({ turmaId, turmaNome, alunos }: { turmaId: string; turmaNome: string; alunos: Aluno[] }) {
  const [progresso, setProgresso] = useState<{ feito: number; total: number } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const base = `/turmas/${turmaId}/alunos`;

  async function baixarTodos() {
    setErro(null);
    const arquivos: Record<string, Uint8Array> = {};
    const total = alunos.length * 2;
    setProgresso({ feito: 0, total });
    try {
      let feito = 0;
      for (const a of alunos) {
        for (const tipo of ["relatorio", "certificado"] as const) {
          const r = await fetch(`${base}/${a.matriculaId}/${tipo}`);
          if (!r.ok) throw new Error(`${a.nome}: ${await r.text()}`);
          const nome = `${tipo === "relatorio" ? "Kids Report" : "Certificado"} - ${a.nome} - ${a.horas}h.pdf`;
          arquivos[nome] = new Uint8Array(await r.arrayBuffer());
          setProgresso({ feito: ++feito, total });
        }
      }
      const zip = zipSync(arquivos, { level: 0 });
      baixar(new Blob([zip.buffer as ArrayBuffer], { type: "application/zip" }), `Kids Reports - ${turmaNome}.zip`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível gerar os PDFs.");
    } finally {
      setProgresso(null);
    }
  }

  if (alunos.length === 0) {
    return (
      <div className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 8 }}>
        <strong style={{ fontWeight: 600 }}>Nenhuma avaliação aprovada ainda.</strong>
        <p className="muted" style={{ margin: 0 }}>
          O relatório e o certificado de cada aluno aparecem aqui assim que a Avaliação Geral dele for aprovada.
          Enquanto isso, veja como fica o resultado:{" "}
          <a href="/exemplos/relatorio-exemplo.pdf" target="_blank" rel="noopener" style={{ color: "var(--blue)", textDecoration: "underline" }}>relatório de exemplo</a> e{" "}
          <a href="/exemplos/certificado-exemplo.pdf" target="_blank" rel="noopener" style={{ color: "var(--blue)", textDecoration: "underline" }}>certificado de exemplo</a> (aluna fictícia).
        </p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card__head">
        <h2>Alunos aprovados</h2>
        <div className="topbar__spacer" />
        <button className="btn btn--primary" type="button" onClick={baixarTodos} disabled={progresso !== null}>
          {progresso ? `Gerando ${progresso.feito} de ${progresso.total}…` : `Baixar todos (ZIP, ${alunos.length * 2} PDFs)`}
        </button>
      </div>
      {erro && <p style={{ margin: "12px 20px 0", color: "var(--red)" }} role="alert">{erro}</p>}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <tbody>
          {alunos.map((a) => (
            <tr key={a.matriculaId} style={{ borderBottom: "1px solid var(--line-2)" }}>
              <td style={{ padding: "10px 20px" }}>
                <strong style={{ fontWeight: 500 }}>{a.nome}</strong>
                <br />
                <span className="muted small">{a.horas} horas</span>
              </td>
              <td style={{ padding: "10px 20px", textAlign: "right", whiteSpace: "nowrap" }}>
                <a className="btn btn--sm" href={`${base}/${a.matriculaId}/relatorio`}>Relatório</a>{" "}
                <a className="btn btn--sm" href={`${base}/${a.matriculaId}/certificado`}>Certificado</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
