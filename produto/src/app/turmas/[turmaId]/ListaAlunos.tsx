"use client";

import { useState } from "react";
import type { ProgressoFicha } from "@/domain/ficha";
import { imagemDoCubo, moduloDeHoras, nomeDoCubo } from "@/domain/modulo";
import s from "./turma.module.css";

export type LinhaAluno = {
  matriculaId: string;
  nome: string;
  apelido: string;
  genero: "F" | "M" | null;
  horas: number;
  progresso: ProgressoFicha;
  avaliacao: "NAO_INICIADA" | "RASCUNHO" | "APROVADA";
};

type Filtro = "todos" | "preencher" | "revisar" | "aprovados";

const FILTROS: { id: Filtro; rotulo: string; teste: (a: LinhaAluno) => boolean }[] = [
  { id: "todos", rotulo: "Todos", teste: () => true },
  { id: "preencher", rotulo: "Ficha a preencher", teste: (a) => !a.progresso.completa },
  { id: "revisar", rotulo: "Avaliação a revisar", teste: (a) => a.progresso.completa && a.avaliacao !== "APROVADA" },
  { id: "aprovados", rotulo: "Aprovados", teste: (a) => a.avaliacao === "APROVADA" },
];

export default function ListaAlunos({ turmaId, linhas }: { turmaId: string; linhas: LinhaAluno[] }) {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const atual = FILTROS.find((f) => f.id === filtro)!;
  const lista = linhas.filter(atual.teste);
  const aprovados = linhas.filter((a) => a.avaliacao === "APROVADA").length;

  return (
    <section className="card">
      <div className={`card__head ${s.listaHead}`}>
        <h2>Alunos</h2>
        <div className={s.filtros} role="tablist" aria-label="Filtrar alunos">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" role="tab" aria-selected={f.id === filtro} className={s.filtro} onClick={() => setFiltro(f.id)}>
              {f.rotulo} <span>{linhas.filter(f.teste).length}</span>
            </button>
          ))}
        </div>
        <div className="topbar__spacer" />
        <a
          className="btn btn--sm"
          href={`/turmas/${turmaId}/pdfs`}
          aria-disabled={aprovados === 0}
          title="Gera o relatório completo e o certificado de quem já foi aprovado"
        >
          Gerar PDFs dos aprovados ({aprovados})
        </a>
      </div>

      {lista.length === 0 ? (
        <p className={`muted ${s.nenhum}`}>Nenhum aluno nesta etapa.</p>
      ) : (
        <table className={s.tabela}>
          <thead>
            <tr>
              <th>Aluno</th>
              <th>Módulo concluído</th>
              <th>Ficha</th>
              <th>Avaliação Geral</th>
              <th aria-label="Ação" />
            </tr>
          </thead>
          <tbody>
            {lista.map((a) => {
              const modulo = moduloDeHoras(a.horas);
              const { completa, bncc, checklists } = a.progresso;
              const href = `/turmas/${turmaId}/alunos/${a.matriculaId}${completa ? "/avaliacao" : ""}`;
              return (
                <tr key={a.matriculaId}>
                  <td>
                    <a href={href} className={s.aluno}>
                      <span className="avatar">{a.apelido.slice(0, 2).toUpperCase()}</span>
                      <span>
                        <strong>{a.nome}</strong>
                        <br />
                        <span className="muted small">{a.genero === "F" ? "Menina" : a.genero === "M" ? "Menino" : "Gênero não informado"} · {a.horas} horas</span>
                      </span>
                    </a>
                  </td>
                  <td>
                    <span className={s.modulo}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imagemDoCubo(modulo)} alt="" />
                      <span>
                        Módulo {modulo}
                        <br />
                        <span className="muted small">{nomeDoCubo(modulo)}</span>
                      </span>
                    </span>
                  </td>
                  <td className={s.ficha}>
                    {completa ? (
                      <span className="badge badge--ok">Preenchida</span>
                    ) : bncc.feitos === 0 && checklists.feitos === 0 ? (
                      <span className="badge">Não iniciada</span>
                    ) : (
                      <>
                        <div className="bar">
                          <i style={{ width: `${(bncc.feitos / bncc.total) * 100}%` }} />
                        </div>
                        <span className="muted small">
                          BNCC {bncc.feitos}/{bncc.total} · checklists {checklists.feitos}/{checklists.total}
                        </span>
                      </>
                    )}
                  </td>
                  <td>
                    {a.avaliacao === "APROVADA" && <span className="badge badge--ok">Aprovada</span>}
                    {a.avaliacao === "RASCUNHO" && <span className="badge badge--warn">Rascunho a revisar</span>}
                    {a.avaliacao === "NAO_INICIADA" && (
                      <span className="muted small">{completa ? "Pronta para gerar o rascunho" : "Depois da ficha"}</span>
                    )}
                  </td>
                  <td className={s.acao}>
                    <a className="btn btn--sm" href={href}>
                      {!completa
                        ? bncc.feitos || checklists.feitos ? "Continuar ficha" : "Preencher ficha"
                        : a.avaliacao === "APROVADA" ? "Ver" : a.avaliacao === "RASCUNHO" ? "Revisar avaliação" : "Gerar rascunho"}
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
