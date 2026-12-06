"use client";

import { useState } from "react";
import { ALUNOS, TURMA, TOTAL_BNCC, TOTAL_CHECKLISTS, fichaConcluida, type Aluno } from "@/data/turma-exemplo";
import { imagemDoCubo, moduloDeHoras, nomeDoCubo } from "@/domain/modulo";
import s from "./turma.module.css";

type Filtro = "todos" | "preencher" | "revisar" | "aprovados";

const FILTROS: { id: Filtro; rotulo: string; teste: (a: Aluno) => boolean }[] = [
  { id: "todos", rotulo: "Todos", teste: () => true },
  { id: "preencher", rotulo: "Ficha a preencher", teste: (a) => !fichaConcluida(a) },
  { id: "revisar", rotulo: "Avaliação a revisar", teste: (a) => fichaConcluida(a) && a.avaliacao !== "aprovada" },
  { id: "aprovados", rotulo: "Aprovados", teste: (a) => a.avaliacao === "aprovada" },
];

export default function ListaAlunos() {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const atual = FILTROS.find((f) => f.id === filtro)!;
  const lista = ALUNOS.filter(atual.teste);
  const aprovados = ALUNOS.filter((a) => a.avaliacao === "aprovada").length;

  return (
    <section className="card">
      <div className={`card__head ${s.listaHead}`}>
        <h2>Alunos</h2>
        <div className={s.filtros} role="tablist" aria-label="Filtrar alunos">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={f.id === filtro}
              className={s.filtro}
              onClick={() => setFiltro(f.id)}
            >
              {f.rotulo} <span>{ALUNOS.filter(f.teste).length}</span>
            </button>
          ))}
        </div>
        <div className="topbar__spacer" />
        <button className="btn btn--sm" type="button" title="Gera o relatório completo e o certificado de quem já foi aprovado">
          Gerar PDFs dos aprovados ({aprovados})
        </button>
      </div>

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
            const concluida = fichaConcluida(a);
            const href = `/turmas/${TURMA.id}/alunos/${a.id}${concluida ? "/avaliacao" : ""}`;
            return (
              <tr key={a.id}>
                <td>
                  <a href={href} className={s.aluno}>
                    <span className="avatar">{a.apelido.slice(0, 2).toUpperCase()}</span>
                    <span>
                      <strong>{a.nome}</strong>
                      <br />
                      <span className="muted small">{a.genero === "F" ? "Menina" : "Menino"} · {a.horas} horas</span>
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
                  {concluida ? (
                    <span className="badge badge--ok">Preenchida</span>
                  ) : a.bnccConfirmados === 0 ? (
                    <span className="badge">Não iniciada</span>
                  ) : (
                    <>
                      <div className="bar">
                        <i style={{ width: `${(a.bnccConfirmados / TOTAL_BNCC) * 100}%` }} />
                      </div>
                      <span className="muted small">
                        BNCC {a.bnccConfirmados}/{TOTAL_BNCC} · checklists {a.checklistsConcluidos}/{TOTAL_CHECKLISTS}
                      </span>
                    </>
                  )}
                </td>
                <td>
                  {a.avaliacao === "aprovada" && <span className="badge badge--ok">Aprovada</span>}
                  {a.avaliacao === "rascunho" && <span className="badge badge--warn">Rascunho a revisar</span>}
                  {a.avaliacao === "nao-iniciada" && (
                    <span className="muted small">{concluida ? "Pronta para gerar o rascunho" : "Depois da ficha"}</span>
                  )}
                </td>
                <td className={s.acao}>
                  <a className="btn btn--sm" href={href}>
                    {!concluida
                      ? a.bnccConfirmados ? "Continuar ficha" : "Preencher ficha"
                      : a.avaliacao === "aprovada" ? "Ver" : a.avaliacao === "rascunho" ? "Revisar avaliação" : "Gerar rascunho"}
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
