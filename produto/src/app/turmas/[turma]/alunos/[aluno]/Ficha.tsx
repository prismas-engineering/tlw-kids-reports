"use client";

import { useState } from "react";
import { CAMPOS_BNCC, type CampoBncc } from "@/data/bncc";
import { CHECKLISTS, type Checklist } from "@/data/checklists";
import {
  ALUNOS, TURMA, TOTAL_BNCC, checklistsIniciais, marcacoesIniciais,
  type Aluno, type ItemMarcado, type Marca, type RespostaItem,
} from "@/data/turma-exemplo";
import s from "./ficha.module.css";

const MARCAS: Marca[] = ["I", "D", "C"];
const NOME_MARCA: Record<Marca, string> = { I: "Iniciada", D: "Em desenvolvimento", C: "Consolidada" };
const CURTO_CAMPO: Record<string, string> = {
  EO: "Eu, outro e nós", CG: "Corpo e movimento", TS: "Traços e sons", EF: "Escuta e fala", ET: "Espaços e quantidades",
};

type Secao = { tipo: "check"; lista: Checklist } | { tipo: "bncc"; campo: CampoBncc };
const SECOES: Secao[] = [
  { tipo: "check", lista: CHECKLISTS[0] },
  ...CAMPOS_BNCC.map((campo) => ({ tipo: "bncc" as const, campo })),
  { tipo: "check", lista: CHECKLISTS[1] },
  { tipo: "check", lista: CHECKLISTS[2] },
];

export default function Ficha({ aluno }: { aluno: Aluno }) {
  const [marcas, setMarcas] = useState(() => marcacoesIniciais(aluno));
  const [respostas, setRespostas] = useState(() => checklistsIniciais(aluno));
  const [notas, setNotas] = useState(aluno.notas);
  const [novaNota, setNovaNota] = useState("");
  const [aproveitamento, setAproveitamento] = useState(aluno.aproveitamento || 70);

  const confirmados = Object.values(marcas).filter((m) => m.atual).length;
  const listaFeita = (l: Checklist) => l.itens.some((i) => respostas[`${l.id}.${i.id}`]?.marcado);
  const checklistsFeitos = CHECKLISTS.filter(listaFeita).length;
  const faltam = TOTAL_BNCC - confirmados + (CHECKLISTS.length - checklistsFeitos);
  const idx = ALUNOS.findIndex((a) => a.id === aluno.id);
  const proximo = ALUNOS[idx + 1];
  const base = `/turmas/${TURMA.id}/alunos`;

  function marcar(codigo: string, m: Marca) {
    setMarcas((x) => ({ ...x, [codigo]: { ...x[codigo], atual: x[codigo].atual === m ? null : m } }));
  }
  function repetirAnterior(campo: CampoBncc) {
    setMarcas((x) => {
      const novo = { ...x };
      for (const it of campo.itens) if (!novo[it.codigo].atual) novo[it.codigo] = { ...novo[it.codigo], atual: novo[it.codigo].anterior };
      return novo;
    });
  }
  function alternarItem(chave: string) {
    setRespostas((r) => ({ ...r, [chave]: { ...r[chave], marcado: !r[chave].marcado } }));
  }
  function alternarOpcao(chave: string, opcao: string, unica: string[] | null) {
    setRespostas((r) => {
      const atual = r[chave];
      const opcoes = atual.opcoes.includes(opcao)
        ? atual.opcoes.filter((o) => o !== opcao)
        : [...atual.opcoes.filter((o) => !unica?.includes(o)), opcao];
      return { ...r, [chave]: { marcado: opcoes.length > 0 || atual.marcado, opcoes } };
    });
  }
  function adicionarNota() {
    const t = novaNota.trim();
    if (!t) return;
    setNotas((n) => [...n, t]);
    setNovaNota("");
  }

  return (
    <div className={s.grid}>
      <div className={s.conteudo}>
        <nav className={s.secoes} aria-label="Seções da ficha">
          {SECOES.map((sec) => {
            const id = sec.tipo === "bncc" ? sec.campo.sigla : sec.lista.id;
            const rotulo = sec.tipo === "bncc" ? CURTO_CAMPO[sec.campo.sigla] : sec.lista.curto;
            const feito =
              sec.tipo === "bncc" ? sec.campo.itens.every((i) => marcas[i.codigo].atual) : listaFeita(sec.lista);
            return (
              <a key={id} href={`#${id}`} className={feito ? s.secaoFeita : undefined}>
                {feito ? "✓ " : ""}
                {rotulo}
              </a>
            );
          })}
        </nav>

        <div className={s.aviso}>
          <p>
            <strong>Comece pelo que mudou.</strong> A marcação do 1º semestre aparece ao lado de cada item como referência.
            Clique em I, D ou C para confirmar, ou use “Repetir o 1º semestre” no campo inteiro.
          </p>
          <span className="legend">
            {MARCAS.map((m) => (
              <span key={m}><b className={m.toLowerCase()}>{m}</b>{NOME_MARCA[m]}</span>
            ))}
          </span>
        </div>

        {SECOES.map((sec) =>
          sec.tipo === "bncc" ? (
            <CampoCard key={sec.campo.sigla} campo={sec.campo} marcas={marcas} onMarcar={marcar} onRepetir={repetirAnterior} />
          ) : (
            <ChecklistCard
              key={sec.lista.id}
              lista={sec.lista}
              respostas={respostas}
              onItem={alternarItem}
              onOpcao={alternarOpcao}
            />
          ),
        )}
      </div>

      <aside className={s.lateral}>
        <div className={`card ${s.painel}`}>
          <section>
            <div className={s.progressoLinha}>
              <span>Marcações da BNCC</span>
              <strong>{confirmados} de {TOTAL_BNCC}</strong>
            </div>
            <div className={`bar ${confirmados === TOTAL_BNCC ? "bar--ok" : ""}`}>
              <i style={{ width: `${(confirmados / TOTAL_BNCC) * 100}%` }} />
            </div>
            <div className={s.progressoLinha}>
              <span>Checklists</span>
              <strong>{checklistsFeitos} de {CHECKLISTS.length}</strong>
            </div>
            <p className={`muted small ${s.salvo}`}>✓ Salvo automaticamente</p>
          </section>

          <section>
            <h2>Notas para a avaliação</h2>
            <p className="muted small">Fatos concretos do semestre, em poucas palavras. O rascunho da avaliação parte daqui e das marcações.</p>
            <ul className={s.notas}>
              {notas.map((n, i) => (
                <li key={i}>
                  <span>{n}</span>
                  <button type="button" aria-label="Remover nota" onClick={() => setNotas((x) => x.filter((_, j) => j !== i))}>×</button>
                </li>
              ))}
            </ul>
            <div className={s.novaNota}>
              <input
                value={novaNota}
                onChange={(e) => setNovaNota(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && adicionarNota()}
                placeholder="Ex.: pediu água em inglês sozinho"
                aria-label="Nova nota"
              />
              <button className="btn btn--sm" type="button" onClick={adicionarNota}>Adicionar</button>
            </div>
          </section>

          <section>
            <div className={s.progressoLinha}>
              <h2>Aproveitamento no semestre</h2>
              <strong>{aproveitamento}%</strong>
            </div>
            <input
              className={s.range}
              type="range" min={0} max={100} step={5}
              value={aproveitamento}
              onChange={(e) => setAproveitamento(Number(e.target.value))}
              aria-label="Aproveitamento no semestre"
            />
            <p className="muted small">Engajamento e participação. Forma a área azul do gráfico do relatório.</p>
          </section>

          <section className={s.acoes}>
            {faltam > 0 ? (
              <button className="btn btn--primary btn--lg btn--block" type="button" disabled>
                Ir para a Avaliação Geral
              </button>
            ) : (
              <a className="btn btn--primary btn--lg btn--block" href={`${base}/${aluno.id}/avaliacao`}>
                Ir para a Avaliação Geral
              </a>
            )}
            {faltam > 0 && (
              <p className="muted small">
                Falta{faltam > 1 ? "m" : ""} {faltam} {faltam > 1 ? "itens" : "item"} para liberar o rascunho.
              </p>
            )}
            {proximo && (
              <a className="btn btn--ghost btn--block" href={`${base}/${proximo.id}`}>
                Deixar para depois e ir para {proximo.apelido}
              </a>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}

function CampoCard({
  campo, marcas, onMarcar, onRepetir,
}: {
  campo: CampoBncc;
  marcas: Record<string, ItemMarcado>;
  onMarcar: (codigo: string, m: Marca) => void;
  onRepetir: (campo: CampoBncc) => void;
}) {
  const feitos = campo.itens.filter((i) => marcas[i.codigo].atual).length;
  const pendentes = campo.itens.length - feitos;
  return (
    <section id={campo.sigla} className={`card ${s.secao}`}>
      <div className="card__head">
        <div>
          <p className={s.tag}>BNCC · campo de experiência</p>
          <h2>{campo.nome}</h2>
        </div>
        <div className="topbar__spacer" />
        <span className={`small ${pendentes ? "muted" : s.ok}`}>{feitos} de {campo.itens.length}</span>
        <button className="btn btn--sm" type="button" disabled={!pendentes} onClick={() => onRepetir(campo)}>
          Repetir o 1º semestre
        </button>
      </div>
      <ul className={s.itens}>
        {campo.itens.map((item) => {
          const m = marcas[item.codigo];
          const evoluiu = m.atual && m.anterior && MARCAS.indexOf(m.atual) > MARCAS.indexOf(m.anterior);
          return (
            <li key={item.codigo} className={m.atual ? undefined : s.pendente}>
              <span className={s.codigo}>{item.codigo}</span>
              <p>{item.descricao}</p>
              <span className={s.antes}>
                {evoluiu ? <span className={s.evoluiu}>↑ {m.anterior} → {m.atual}</span> : <>1º sem.: <b>{m.anterior}</b></>}
              </span>
              <span className="seg" role="group" aria-label={`Marcação de ${item.codigo}`}>
                {MARCAS.map((x) => (
                  <button key={x} type="button" data-m={x} aria-pressed={m.atual === x} title={NOME_MARCA[x]} onClick={() => onMarcar(item.codigo, x)}>
                    {x}
                  </button>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ChecklistCard({
  lista, respostas, onItem, onOpcao,
}: {
  lista: Checklist;
  respostas: Record<string, RespostaItem>;
  onItem: (chave: string) => void;
  onOpcao: (chave: string, opcao: string, unica: string[] | null) => void;
}) {
  const marcados = lista.itens.filter((i) => respostas[`${lista.id}.${i.id}`]?.marcado).length;
  return (
    <section id={lista.id} className={`card ${s.secao}`}>
      <div className="card__head">
        <div>
          <p className={s.tag}>Checklist</p>
          <h2>{lista.nome}</h2>
        </div>
        <div className="topbar__spacer" />
        <span className="muted small">{marcados} de {lista.itens.length} marcados</span>
      </div>
      <ul className={s.checks}>
        {lista.itens.map((item) => {
          const chave = `${lista.id}.${item.id}`;
          const r = respostas[chave];
          return (
            <li key={item.id}>
              <button type="button" role="checkbox" aria-checked={r.marcado} className="check" aria-label={item.texto} onClick={() => onItem(chave)} />
              <div>
                <p onClick={() => onItem(chave)}>{item.texto}</p>
                {item.grupos?.map((g, gi) => (
                  <div key={gi} className={s.grupo}>
                    {g.rotulo && <span className="muted small">{g.rotulo}:</span>}
                    {g.opcoes.map((o) => (
                      <button
                        key={o} type="button" className="chip" aria-pressed={r.opcoes.includes(o)}
                        onClick={() => onOpcao(chave, o, g.tipo === "unica" ? g.opcoes : null)}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
