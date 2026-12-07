"use client";

import { useMemo, useState } from "react";
import { atualizarAluno } from "@/server/acoes-coordenacao";
import s from "../coord.module.css";

type Linha = { id: string; nome: string; apelido: string; genero: "F" | "M" | null; turma: string | null };

export default function ListaAlunosEscola({ alunos }: { alunos: Linha[] }) {
  const [busca, setBusca] = useState("");
  const [soSemGenero, setSoSemGenero] = useState(alunos.some((a) => !a.genero));
  const [dados, setDados] = useState(alunos);
  const [estado, setEstado] = useState<Record<string, string>>({});

  const visiveis = useMemo(() => {
    const b = busca.trim().toLowerCase();
    return dados.filter((a) => (!soSemGenero || !a.genero) && (!b || a.nome.toLowerCase().includes(b) || a.apelido.toLowerCase().includes(b)));
  }, [dados, busca, soSemGenero]);

  async function salvar(id: string, mudanca: Partial<Linha>) {
    const atual = dados.find((a) => a.id === id)!;
    const novo = { ...atual, ...mudanca };
    setDados((d) => d.map((a) => (a.id === id ? novo : a)));
    setEstado((e) => ({ ...e, [id]: "Salvando…" }));
    const r = await atualizarAluno(id, { nome: novo.nome, apelido: novo.apelido, genero: novo.genero }).catch(() => ({ ok: false as const, erro: "Sem conexão." }));
    if (r.ok) setEstado((e) => ({ ...e, [id]: "✓ Salvo" }));
    else {
      setDados((d) => d.map((a) => (a.id === id ? atual : a)));
      setEstado((e) => ({ ...e, [id]: r.erro }));
    }
  }

  return (
    <section className="card" style={{ marginTop: 16 }}>
      <div className="card__head">
        <input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome ou apelido"
          aria-label="Buscar aluno"
          style={{ font: "inherit", border: "1px solid var(--line)", borderRadius: 8, padding: "8px 10px", minWidth: 220, flex: 1 }}
        />
        <label className="small" style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input type="checkbox" checked={soSemGenero} onChange={(e) => setSoSemGenero(e.target.checked)} /> Só sem gênero
        </label>
      </div>
      {visiveis.length === 0 ? (
        <p className="muted" style={{ padding: "16px 20px", margin: 0 }}>Nenhum aluno nesta lista.</p>
      ) : (
        <table className={s.tabela}>
          <thead><tr><th>Nome</th><th>Apelido</th><th>Gênero</th><th>Turma mais recente</th><th /></tr></thead>
          <tbody>
            {visiveis.map((a) => (
              <tr key={a.id}>
                <td>{a.nome}</td>
                <td>
                  <input
                    defaultValue={a.apelido}
                    aria-label={`Apelido de ${a.nome}`}
                    onBlur={(e) => e.target.value.trim() !== a.apelido && salvar(a.id, { apelido: e.target.value.trim() })}
                    style={{ font: "inherit", border: "1px solid var(--line)", borderRadius: 6, padding: "4px 8px", width: 140 }}
                  />
                </td>
                <td>
                  <select
                    value={a.genero ?? ""}
                    aria-label={`Gênero de ${a.nome}`}
                    onChange={(e) => salvar(a.id, { genero: (e.target.value || null) as Linha["genero"] })}
                    style={{ font: "inherit", border: "1px solid var(--line)", borderRadius: 6, padding: "4px 8px" }}
                  >
                    <option value="">Não informado</option>
                    <option value="F">Menina</option>
                    <option value="M">Menino</option>
                  </select>
                </td>
                <td className="muted small">{a.turma ?? "Sem turma"}</td>
                <td className="small" style={{ color: estado[a.id]?.startsWith("✓") ? "var(--green)" : "var(--red)" }}>{estado[a.id] ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
