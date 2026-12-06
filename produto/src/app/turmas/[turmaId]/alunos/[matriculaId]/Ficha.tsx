"use client";

import { useRef, useState, useTransition } from "react";
import type { CampoBncc, FaixaBncc } from "@/data/bncc";
import { CHECKLISTS, type Checklist } from "@/data/checklists";
import { evoluiu, MARCAS, progressoFicha, type Marca, type Resposta } from "@/domain/ficha";
import {
  marcarBncc, repetirSemestreAnterior, salvarAproveitamento, salvarNotas, salvarResposta, type ResultadoAcao,
} from "@/server/acoes-ficha";
import s from "./ficha.module.css";

const NOME_MARCA: Record<Marca, string> = { I: "Iniciada", D: "Em desenvolvimento", C: "Consolidada" };
const CURTO_CAMPO: Record<string, string> = {
  EO: "Eu, outro e nós", CG: "Corpo e movimento", TS: "Traços e sons", EF: "Escuta e fala", ET: "Espaços e quantidades",
};

type Props = {
  matriculaId: string;
  turmaId: string;
  faixa: FaixaBncc;
  campos: CampoBncc[];
  marcacoesIniciais: Record<string, Marca>;
  anteriores: Record<string, Marca>;
  temAnterior: boolean;
  semestreAnterior: string;
  respostasIniciais: Record<string, Resposta>;
  notasIniciais: string[];
  aproveitamentoInicial: number | null;
  proximo: { id: string; apelido: string } | null;
  avaliacaoAprovada: boolean;
};

type Salvamento = { estado: "ok" } | { estado: "salvando" } | { estado: "erro"; mensagem: string };

export default function Ficha(p: Props) {
  const [marcas, setMarcas] = useState<Record<string, Marca | null>>(p.marcacoesIniciais);
  const [respostas, setRespostas] = useState<Record<string, Resposta>>(p.respostasIniciais);
  const [notas, setNotas] = useState(p.notasIniciais);
  const [novaNota, setNovaNota] = useState("");
  const [aproveitamento, setAproveitamento] = useState<number | null>(p.aproveitamentoInicial);
  const [salvamento, setSalvamento] = useState<Salvamento>({ estado: "ok" });
  const [, startTransition] = useTransition();
  const pendentes = useRef(0);
  const timerAproveitamento = useRef<ReturnType<typeof setTimeout> | null>(null);

  const progresso = progressoFicha(p.faixa, marcas, respostas, aproveitamento);
  const base = `/turmas/${p.turmaId}/alunos`;

  /** Aplica a mudança na tela na hora e salva em segundo plano; se falhar, desfaz e avisa. */
  function salvar(acao: () => Promise<ResultadoAcao>, desfazer: () => void) {
    pendentes.current++;
    setSalvamento({ estado: "salvando" });
    startTransition(async () => {
      let r: ResultadoAcao;
      try {
        r = await acao();
      } catch {
        r = { ok: false, erro: "Sem conexão com o servidor. Verifique a internet e tente de novo." };
      }
      pendentes.current--;
      if (!r.ok) {
        desfazer();
        setSalvamento({ estado: "erro", mensagem: r.erro });
      } else if (pendentes.current === 0) {
        setSalvamento((atual) => (atual.estado === "erro" ? atual : { estado: "ok" }));
      }
    });
  }

  function marcar(codigo: string, m: Marca) {
    const antes = marcas[codigo] ?? null;
    const depois = antes === m ? null : m;
    setMarcas((x) => ({ ...x, [codigo]: depois }));
    salvar(() => marcarBncc(p.matriculaId, codigo, depois), () => setMarcas((x) => ({ ...x, [codigo]: antes })));
  }

  function repetir(campo: CampoBncc) {
    const antes = marcas;
    const novo = { ...marcas };
    for (const it of campo.itens) if (!novo[it.codigo] && p.anteriores[it.codigo]) novo[it.codigo] = p.anteriores[it.codigo];
    setMarcas(novo);
    salvar(() => repetirSemestreAnterior(p.matriculaId, campo.sigla), () => setMarcas(antes));
  }

  function atualizarResposta(chave: string, nova: Resposta) {
    const antes = respostas[chave];
    setRespostas((r) => ({ ...r, [chave]: nova }));
    salvar(
      () => salvarResposta(p.matriculaId, chave, nova.marcado, nova.opcoes),
      () => setRespostas((r) => ({ ...r, [chave]: antes ?? { marcado: false, opcoes: [] } })),
    );
  }

  function alternarItem(chave: string) {
    const atual = respostas[chave] ?? { marcado: false, opcoes: [] };
    atualizarResposta(chave, { ...atual, marcado: !atual.marcado });
  }

  function alternarOpcao(chave: string, opcao: string, grupoUnico: string[] | null) {
    const atual = respostas[chave] ?? { marcado: false, opcoes: [] };
    const opcoes = atual.opcoes.includes(opcao)
      ? atual.opcoes.filter((o) => o !== opcao)
      : [...atual.opcoes.filter((o) => !grupoUnico?.includes(o)), opcao];
    atualizarResposta(chave, { marcado: opcoes.length > 0 || atual.marcado, opcoes });
  }

  function trocarNotas(novas: string[]) {
    const antes = notas;
    setNotas(novas);
    salvar(() => salvarNotas(p.matriculaId, novas), () => setNotas(antes));
  }

  function adicionarNota() {
    const t = novaNota.trim();
    if (!t) return;
    trocarNotas([...notas, t]);
    setNovaNota("");
  }

  function mudarAproveitamento(v: number) {
    setAproveitamento(v);
    if (timerAproveitamento.current) clearTimeout(timerAproveitamento.current);
    timerAproveitamento.current = setTimeout(() => {
      salvar(() => salvarAproveitamento(p.matriculaId, v), () => {});
    }, 500);
  }

  type Secao = { tipo: "check"; lista: Checklist } | { tipo: "bncc"; campo: CampoBncc };
  const secoes: Secao[] = [
    { tipo: "check", lista: CHECKLISTS[0] },
    ...p.campos.map((campo) => ({ tipo: "bncc" as const, campo })),
    { tipo: "check", lista: CHECKLISTS[1] },
    { tipo: "check", lista: CHECKLISTS[2] },
  ];
  const listaFeita = (l: Checklist) => l.itens.some((i) => respostas[`${l.id}.${i.id}`]?.marcado);
  const faltaAproveitamento = aproveitamento === null;

  return (
    <div className={s.grid}>
      <div className={s.conteudo}>
        <nav className={s.secoes} aria-label="Seções da ficha">
          {secoes.map((sec) => {
            const id = sec.tipo === "bncc" ? sec.campo.sigla : sec.lista.id;
            const rotulo = sec.tipo === "bncc" ? CURTO_CAMPO[sec.campo.sigla] ?? sec.campo.nome : sec.lista.curto;
            const feito = sec.tipo === "bncc" ? sec.campo.itens.every((i) => marcas[i.codigo]) : listaFeita(sec.lista);
            return (
              <a key={id} href={`#${id}`} className={feito ? s.secaoFeita : undefined}>
                {feito ? "✓ " : ""}
                {rotulo}
              </a>
            );
          })}
        </nav>

        {p.avaliacaoAprovada && (
          <div className={s.avisoAprovada}>
            A Avaliação Geral deste aluno já foi aprovada. Se você mudar a ficha, ela volta para revisão antes de gerar o relatório.
          </div>
        )}
        <div className={s.aviso}>
          {p.temAnterior ? (
            <p>
              <strong>Comece pelo que mudou.</strong> A marcação do {p.semestreAnterior} aparece ao lado de cada item como
              referência. Clique em I, D ou C para confirmar, ou use “Repetir o {p.semestreAnterior}” no campo inteiro.
            </p>
          ) : (
            <p>
              <strong>Primeiro semestre deste aluno no sistema.</strong> Marque I, D ou C em cada item da BNCC e os
              checklists. No próximo semestre, estas marcações aparecem como referência.
            </p>
          )}
          <span className="legend">
            {MARCAS.map((m) => (
              <span key={m}><b className={m.toLowerCase()}>{m}</b>{NOME_MARCA[m]}</span>
            ))}
          </span>
        </div>

        {secoes.map((sec) =>
          sec.tipo === "bncc" ? (
            <CampoCard
              key={sec.campo.sigla} campo={sec.campo} marcas={marcas} anteriores={p.anteriores}
              temAnterior={p.temAnterior} rotuloAnterior={p.semestreAnterior} onMarcar={marcar} onRepetir={repetir}
            />
          ) : (
            <ChecklistCard key={sec.lista.id} lista={sec.lista} respostas={respostas} onItem={alternarItem} onOpcao={alternarOpcao} />
          ),
        )}
      </div>

      <aside className={s.lateral}>
        <div className={`card ${s.painel}`}>
          <section>
            <div className={s.progressoLinha}>
              <span>Marcações da BNCC</span>
              <strong>{progresso.bncc.feitos} de {progresso.bncc.total}</strong>
            </div>
            <div className={`bar ${progresso.bncc.feitos === progresso.bncc.total ? "bar--ok" : ""}`}>
              <i style={{ width: `${(progresso.bncc.feitos / progresso.bncc.total) * 100}%` }} />
            </div>
            <div className={s.progressoLinha}>
              <span>Checklists</span>
              <strong>{progresso.checklists.feitos} de {progresso.checklists.total}</strong>
            </div>
            <div className={s.progressoLinha}>
              <span>Aproveitamento</span>
              <strong>{progresso.aproveitamento ? "✓" : "falta"}</strong>
            </div>
            <p className={`small ${salvamento.estado === "erro" ? s.erroSalvar : salvamento.estado === "ok" ? s.salvo : "muted"}`} role="status">
              {salvamento.estado === "ok" && "✓ Salvo automaticamente"}
              {salvamento.estado === "salvando" && "Salvando…"}
              {salvamento.estado === "erro" && `⚠ ${salvamento.mensagem}`}
            </p>
          </section>

          <section>
            <h2>Notas para a avaliação</h2>
            <p className="muted small">
              Fatos concretos do semestre, em poucas palavras. O rascunho da avaliação parte daqui e das marcações.
              Não escreva nomes de outras pessoas (pais, irmãos ou crianças de outras turmas).
            </p>
            {notas.length > 0 && (
              <ul className={s.notas}>
                {notas.map((n, i) => (
                  <li key={`${i}-${n}`}>
                    <span>{n}</span>
                    <button type="button" aria-label="Remover nota" onClick={() => trocarNotas(notas.filter((_, j) => j !== i))}>×</button>
                  </li>
                ))}
              </ul>
            )}
            <div className={s.novaNota}>
              <input
                value={novaNota}
                maxLength={500}
                onChange={(e) => setNovaNota(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    adicionarNota();
                  }
                }}
                placeholder="Ex.: pediu água em inglês sozinho"
                aria-label="Nova nota"
              />
              <button className="btn btn--sm" type="button" onClick={adicionarNota}>Adicionar</button>
            </div>
          </section>

          <section>
            <div className={s.progressoLinha}>
              <h2>Aproveitamento no semestre</h2>
              <strong>{aproveitamento === null ? "—" : `${aproveitamento}%`}</strong>
            </div>
            <input
              className={s.range}
              type="range" min={0} max={100} step={5}
              value={aproveitamento ?? 50}
              onChange={(e) => mudarAproveitamento(Number(e.target.value))}
              aria-label="Aproveitamento no semestre"
            />
            <p className="muted small">
              {faltaAproveitamento ? "Ainda não definido: mova o controle para registrar. " : ""}Engajamento e participação. Forma a área azul do gráfico do relatório.
            </p>
          </section>

          <section className={s.acoes}>
            {progresso.completa ? (
              <a className="btn btn--primary btn--lg btn--block" href={`${base}/${p.matriculaId}/avaliacao`}>
                Ir para a Avaliação Geral
              </a>
            ) : (
              <button className="btn btn--primary btn--lg btn--block" type="button" disabled>
                Ir para a Avaliação Geral
              </button>
            )}
            {!progresso.completa && (
              <p className="muted small">
                Falta{progresso.faltam > 1 ? "m" : ""} {progresso.faltam} {progresso.faltam > 1 ? "itens" : "item"} para liberar o rascunho.
              </p>
            )}
            {p.proximo && (
              <a className="btn btn--ghost btn--block" href={`${base}/${p.proximo.id}`}>
                Deixar para depois e ir para {p.proximo.apelido}
              </a>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}

function CampoCard({
  campo, marcas, anteriores, temAnterior, rotuloAnterior, onMarcar, onRepetir,
}: {
  campo: CampoBncc;
  marcas: Record<string, Marca | null>;
  anteriores: Record<string, Marca>;
  temAnterior: boolean;
  rotuloAnterior: string;
  onMarcar: (codigo: string, m: Marca) => void;
  onRepetir: (campo: CampoBncc) => void;
}) {
  const feitos = campo.itens.filter((i) => marcas[i.codigo]).length;
  const pendentes = campo.itens.length - feitos;
  const podeRepetir = campo.itens.some((i) => !marcas[i.codigo] && anteriores[i.codigo]);
  const abrev = rotuloAnterior === "1º semestre" ? "1º sem." : "Antes";
  return (
    <section id={campo.sigla} className={`card ${s.secao}`}>
      <div className="card__head">
        <div>
          <p className={s.tag}>BNCC · campo de experiência</p>
          <h2>{campo.nome}</h2>
        </div>
        <div className="topbar__spacer" />
        <span className={`small ${pendentes ? "muted" : s.ok}`}>{feitos} de {campo.itens.length}</span>
        {temAnterior && (
          <button className="btn btn--sm" type="button" disabled={!podeRepetir} onClick={() => onRepetir(campo)}>
            Repetir o {rotuloAnterior}
          </button>
        )}
      </div>
      <ul className={s.itens}>
        {campo.itens.map((item) => {
          const atual = marcas[item.codigo] ?? null;
          const anterior = anteriores[item.codigo] ?? null;
          return (
            <li key={item.codigo} className={atual ? undefined : s.pendente}>
              <span className={s.codigo}>{item.codigo}</span>
              <p>{item.descricao}</p>
              <span className={s.antes}>
                {evoluiu(anterior, atual) ? (
                  <span className={s.evoluiu}>↑ {anterior} → {atual}</span>
                ) : anterior ? (
                  <>{abrev}: <b>{anterior}</b></>
                ) : null}
              </span>
              <span className="seg" role="group" aria-label={`Marcação de ${item.codigo}`}>
                {MARCAS.map((x) => (
                  <button key={x} type="button" data-m={x} aria-pressed={atual === x} title={NOME_MARCA[x]} onClick={() => onMarcar(item.codigo, x)}>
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
  respostas: Record<string, Resposta>;
  onItem: (chave: string) => void;
  onOpcao: (chave: string, opcao: string, grupoUnico: string[] | null) => void;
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
          const r = respostas[chave] ?? { marcado: false, opcoes: [] };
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
