"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { aplicarCorrecao, checarAvaliacao, regexExpressao, type ContextoChecagem } from "@/domain/checagens";
import { aprovarAvaliacao, gerarRascunhoAvaliacao, salvarParagrafos } from "@/server/acoes-avaliacao";
import type { TextosDoAluno } from "@/server/textos";
import s from "./revisao.module.css";

type Props = {
  matriculaId: string;
  turmaId: string;
  apelido: string;
  genero: "F" | "M";
  fichaPronta: boolean;
  faltam: number;
  statusInicial: "NAO_INICIADA" | "RASCUNHO" | "APROVADA";
  paragrafosIniciais: string[];
  textos: TextosDoAluno;
  iaAtiva: boolean;
  assinatura: string | null;
  contexto: ContextoChecagem;
  contagem: { C: number; D: number; I: number };
  notas: string[];
  proximo: { id: string; apelido: string; fichaPronta: boolean } | null;
};

type Paragrafo = { id: number; texto: string };
let seq = 0;
const comIds = (lista: string[]): Paragrafo[] => lista.map((texto) => ({ id: ++seq, texto }));

export default function Revisao(p: Props) {
  const [paragrafos, setParagrafos] = useState<Paragrafo[] | null>(() =>
    p.paragrafosIniciais.length ? comIds(p.paragrafosIniciais) : null,
  );
  const [aprovada, setAprovada] = useState(p.statusInicial === "APROVADA");
  const [alertasIA, setAlertasIA] = useState<string[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [salvo, setSalvo] = useState(true);
  const [gerando, startGerar] = useTransition();
  const [aprovando, startAprovar] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const base = `/turmas/${p.turmaId}/alunos`;

  const checagens = useMemo(
    () => (paragrafos ? checarAvaliacao(paragrafos.map((x) => x.texto).join("\n"), p.contexto) : []),
    [paragrafos, p.contexto],
  );
  const pendencias = checagens.filter((c) => !c.ok);

  // Salva a edição 800 ms depois da última tecla.
  function agendarSalvar(lista: Paragrafo[]) {
    setSalvo(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const r = await salvarParagrafos(p.matriculaId, lista.map((x) => x.texto)).catch(() => ({ ok: false as const, erro: "Sem conexão com o servidor." }));
      if (r.ok) setSalvo(true);
      else setErro(r.erro);
    }, 800);
  }
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function editar(id: number, texto: string) {
    if (!paragrafos) return;
    const lista = paragrafos.map((x) => (x.id === id ? { ...x, texto } : x));
    setParagrafos(lista);
    setAprovada(false);
    agendarSalvar(lista);
  }

  function corrigir(de: string, para: string) {
    if (!paragrafos) return;
    // Corrige uma ocorrência por vez, no primeiro parágrafo em que ela aparece.
    const alvo = paragrafos.find((x) => regexExpressao(de).test(x.texto));
    if (!alvo) return;
    const lista = paragrafos.map((x) => (x.id === alvo.id ? { ...x, texto: aplicarCorrecao(x.texto, de, para) } : x));
    setParagrafos(lista);
    agendarSalvar(lista);
  }

  function gerar() {
    setErro(null);
    // Uma edição ainda não salva não pode sobrescrever o rascunho novo.
    if (timer.current) clearTimeout(timer.current);
    startGerar(async () => {
      const r = await gerarRascunhoAvaliacao(p.matriculaId).catch(() => ({ ok: false as const, erro: "Sem conexão com o servidor." }));
      if (!r.ok) return setErro(r.erro);
      setParagrafos(comIds(r.paragrafos));
      setAlertasIA(r.alertas);
      setAprovada(false);
      setSalvo(true);
    });
  }

  function escreverDoZero() {
    const lista = comIds([""]);
    setParagrafos(lista);
    setAlertasIA([]);
    agendarSalvar(lista);
  }

  function adicionarParagrafo() {
    if (!paragrafos) return;
    const lista = [...paragrafos, ...comIds([""])];
    setParagrafos(lista);
    agendarSalvar(lista);
  }

  function aprovar() {
    if (!paragrafos) return;
    setErro(null);
    if (timer.current) clearTimeout(timer.current);
    startAprovar(async () => {
      const r = await aprovarAvaliacao(p.matriculaId, paragrafos.map((x) => x.texto)).catch(() => ({ ok: false as const, erro: "Sem conexão com o servidor." }));
      if (!r.ok) return setErro(r.erro);
      setAprovada(true);
      setSalvo(true);
    });
  }

  // Sem texto e sem ficha completa não há o que mostrar; com texto (ex.: relatório antigo), mostra e confere,
  // e só a aprovação espera a ficha.
  if (!p.fichaPronta && !paragrafos) {
    return (
      <div className={`card ${s.vazio}`}>
        <h2>Primeiro, termine a ficha de {p.apelido}</h2>
        <p className="muted">
          O rascunho da Avaliação Geral é escrito a partir das marcações da BNCC, dos checklists e das suas notas.
          Falta{p.faltam > 1 ? "m" : ""} {p.faltam} {p.faltam > 1 ? "itens" : "item"}.
        </p>
        <a className="btn btn--primary btn--lg" href={`${base}/${p.matriculaId}`}>Voltar para a ficha</a>
      </div>
    );
  }

  return (
    <div className={s.grid}>
      <section className={`card ${s.documento}`}>
        <div className="card__head">
          <div>
            <h2>Avaliação Geral</h2>
            <p className="muted small">
              {paragrafos ? "Revise e ajuste o texto como achar melhor. As alterações são salvas sozinhas." : "Ainda sem rascunho."}
              {paragrafos && !salvo && " Salvando…"}
            </p>
          </div>
          <div className="topbar__spacer" />
          {paragrafos && p.iaAtiva && (
            <button className="btn btn--sm" type="button" onClick={gerar} disabled={gerando}>
              {gerando ? "Escrevendo…" : "Gerar outro rascunho"}
            </button>
          )}
        </div>

        {erro && <p className={s.erro} role="alert">{erro}</p>}
        {alertasIA.length > 0 && (
          <ul className={s.alertasIA}>
            {alertasIA.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        )}

        {!paragrafos ? (
          <div className={s.gerar}>
            {p.iaAtiva ? (
              <p>
                O rascunho usa as marcações da BNCC, os checklists e {p.notas.length === 1 ? "a nota" : "as notas"} que você
                registrou sobre {p.apelido}. A abertura e o fecho do módulo são os textos padrão da TLW.
              </p>
            ) : (
              <p>
                Comece com um texto montado a partir da ficha de {p.apelido} (marcações da BNCC, atividades preferidas e as
                suas notas) e complete com as suas palavras. Ou escreva do zero. A abertura e o fecho do módulo são os textos
                padrão da TLW.
              </p>
            )}
            {p.notas.length === 0 && (
              <p className={s.dica}>
                Dica: sem notas, o texto fica genérico. Vale voltar à ficha e registrar 2 ou 3 fatos do semestre.
              </p>
            )}
            <div className={s.botoesInicio}>
              <button className="btn btn--primary btn--lg" type="button" onClick={gerar} disabled={gerando}>
                {gerando
                  ? p.iaAtiva ? "Escrevendo o rascunho…" : "Montando o texto…"
                  : p.iaAtiva ? "Gerar rascunho com IA" : "Começar a partir da ficha"}
              </button>
              <button className="btn btn--lg" type="button" onClick={escreverDoZero} disabled={gerando}>
                Escrever do zero
              </button>
            </div>
          </div>
        ) : (
          <div className={`${s.texto} ${gerando ? s.carregando : ""}`}>
            <p>{p.textos.saudacao}</p>
            <details className={s.fixo}>
              <summary>Abertura padrão da TLW · {p.textos.abertura.length} parágrafos <span>· texto fixo, igual para todos os alunos</span></summary>
              {p.textos.abertura.map((t, i) => <p key={i}>{t}</p>)}
            </details>
            <div className={s.individual}>
              <span className={s.rotulo}>Sobre {p.apelido} · editável</span>
              {paragrafos.map((x) => {
                const alerta = pendencias.find(
                  (c) => c.correcao && regexExpressao(c.correcao.de).test(x.texto),
                );
                return (
                  <div key={x.id} className={alerta ? s.comAlerta : undefined}>
                    <textarea value={x.texto} onChange={(e) => editar(x.id, e.target.value)} aria-label="Parágrafo da avaliação" />
                    {alerta?.correcao && (
                      <p className={s.alertaInline}>
                        ⚠ “{alerta.correcao.de}”: {p.apelido} é {p.genero === "M" ? "menino" : "menina"}.
                        <button className="btn btn--sm" type="button" onClick={() => corrigir(alerta.correcao!.de, alerta.correcao!.para)}>
                          Trocar por “{alerta.correcao.para}”
                        </button>
                      </p>
                    )}
                  </div>
                );
              })}
              <button className={`btn btn--ghost btn--sm ${s.adicionar}`} type="button" onClick={adicionarParagrafo}>
                + Adicionar parágrafo
              </button>
            </div>
            <details className={s.fixo}>
              <summary>Fecho padrão do módulo {p.textos.familia} <span>· texto fixo, igual para quem conclui este módulo</span></summary>
              <p>{p.textos.fecho}</p>
            </details>
            <p className={s.assinatura}>{p.assinatura ? `${p.assinatura} – Teacher` : "Assinatura da teacher da turma (ainda não definida)"}</p>
          </div>
        )}
      </section>

      <aside className={s.lateral}>
        <div className={`card ${s.painel}`}>
          <section>
            <h2>Conferência automática</h2>
            {!paragrafos ? (
              <p className="muted small">Aparece assim que o rascunho for gerado.</p>
            ) : (
              <ul className={s.checagens}>
                {checagens.map((c) => (
                  <li key={c.id} className={c.ok ? s.okItem : s.alertaItem}>
                    <span aria-hidden>{c.ok ? "✓" : "!"}</span>
                    <div>
                      <strong>{c.titulo}</strong>
                      <p>{c.detalhe}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2>Base do rascunho</h2>
            <p className="small">
              BNCC: <b className={s.c}>{p.contagem.C} C</b> · <b className={s.d}>{p.contagem.D} D</b> · <b className={s.i}>{p.contagem.I} I</b>
            </p>
            {p.notas.length > 0 ? (
              <ul className={s.notas}>
                {p.notas.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            ) : (
              <p className="muted small">Nenhuma nota registrada.</p>
            )}
            <a className="btn btn--ghost btn--sm" href={`${base}/${p.matriculaId}`}>Ajustar a ficha</a>
          </section>

          <section className={s.acoes}>
            {aprovada ? (
              <>
                <p className={s.aprovada}>✓ Avaliação aprovada</p>
                <p className="small">
                  <a className="btn btn--ghost btn--sm" href={`${base}/${p.matriculaId}/relatorio`}>Baixar relatório</a>
                  <a className="btn btn--ghost btn--sm" href={`${base}/${p.matriculaId}/certificado`}>Baixar certificado</a>
                </p>
                {p.proximo ? (
                  <a className="btn btn--primary btn--lg btn--block" href={`${base}/${p.proximo.id}${p.proximo.fichaPronta ? "/avaliacao" : ""}`}>
                    Próximo: {p.proximo.apelido}
                  </a>
                ) : (
                  <a className="btn btn--primary btn--lg btn--block" href={`/turmas/${p.turmaId}`}>Voltar para a turma</a>
                )}
              </>
            ) : (
              <>
                <button
                  className="btn btn--primary btn--lg btn--block"
                  type="button"
                  disabled={!paragrafos || !p.fichaPronta || pendencias.length > 0 || gerando || aprovando}
                  onClick={aprovar}
                >
                  {aprovando ? "Aprovando…" : "Aprovar avaliação"}
                </button>
                <p className="muted small">
                  {!paragrafos
                    ? "Gere o rascunho para revisar."
                    : !p.fichaPronta
                      ? <>Para aprovar, complete a ficha: falta{p.faltam > 1 ? "m" : ""} {p.faltam} {p.faltam > 1 ? "itens" : "item"}. <a href={`${base}/${p.matriculaId}`} style={{ color: "var(--blue)", textDecoration: "underline" }}>Abrir a ficha</a></>
                      : pendencias.length > 0
                      ? `Resolva ${pendencias.length === 1 ? "o alerta" : `os ${pendencias.length} alertas`} da conferência para aprovar.`
                      : "Depois de aprovada, a avaliação entra no relatório em PDF."}
                </p>
              </>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
