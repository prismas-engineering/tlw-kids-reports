"use client";

import { useMemo, useState } from "react";
import { ABERTURA, SAUDACAO, fechoDoModulo, rascunhoSimulado, type Paragrafo } from "@/data/avaliacao-exemplo";
import { ALUNOS, TURMA, fichaConcluida, marcacoesIniciais, type Aluno } from "@/data/turma-exemplo";
import { aplicarCorrecao, checarAvaliacao } from "@/domain/checagens";
import { familiaDoModulo, moduloDeHoras } from "@/domain/modulo";
import s from "./revisao.module.css";

export default function Revisao({ aluno, fichaPronta }: { aluno: Aluno; fichaPronta: boolean }) {
  const [paragrafos, setParagrafos] = useState<Paragrafo[] | null>(() =>
    aluno.avaliacao === "nao-iniciada" ? null : rascunhoSimulado(aluno),
  );
  const [gerando, setGerando] = useState(false);
  const [aprovada, setAprovada] = useState(aluno.avaliacao === "aprovada");

  const base = `/turmas/${TURMA.id}/alunos`;
  const idx = ALUNOS.findIndex((a) => a.id === aluno.id);
  const proximo = ALUNOS.slice(idx + 1).find((a) => a.avaliacao !== "aprovada");
  const fecho = fechoDoModulo(aluno);
  const familia = familiaDoModulo(moduloDeHoras(aluno.horas));

  const marcas = useMemo(() => Object.values(marcacoesIniciais(aluno)), [aluno]);
  const contagem = { C: 0, D: 0, I: 0 };
  for (const m of marcas) if (m.atual) contagem[m.atual]++;

  const checagens = useMemo(() => {
    if (!paragrafos) return [];
    const texto = [...ABERTURA, ...paragrafos.map((p) => p.texto), fecho].join("\n");
    return checarAvaliacao(texto, {
      nome: aluno.nome,
      apelido: aluno.apelido,
      genero: aluno.genero,
      semestre: TURMA.semestre,
      ano: TURMA.ano,
      familiaModulo: familia,
      outrosNomes: ALUNOS.filter((a) => a.id !== aluno.id).map((a) => a.apelido),
    });
  }, [paragrafos, fecho, aluno, familia]);
  const pendencias = checagens.filter((c) => !c.ok);

  function gerar() {
    setGerando(true);
    setAprovada(false);
    setTimeout(() => {
      setParagrafos(rascunhoSimulado(aluno));
      setGerando(false);
    }, 1200);
  }
  function editar(id: string, texto: string) {
    setAprovada(false);
    setParagrafos((ps) => ps!.map((p) => (p.id === id ? { ...p, texto } : p)));
  }
  function corrigir(de: string, para: string) {
    setParagrafos((ps) => ps!.map((p) => ({ ...p, texto: aplicarCorrecao(p.texto, de, para) })));
  }

  if (!fichaPronta) {
    return (
      <div className={`card ${s.vazio}`}>
        <h2>Primeiro, termine a ficha de {aluno.apelido}</h2>
        <p className="muted">O rascunho da Avaliação Geral é escrito a partir das marcações da BNCC, dos checklists e das suas notas.</p>
        <a className="btn btn--primary btn--lg" href={`${base}/${aluno.id}`}>Voltar para a ficha</a>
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
              {paragrafos ? "Rascunho escrito a partir da ficha e das suas notas. Revise e ajuste como achar melhor." : "Ainda sem rascunho."}
            </p>
          </div>
          <div className="topbar__spacer" />
          {paragrafos && (
            <button className="btn btn--sm" type="button" onClick={gerar} disabled={gerando}>
              {gerando ? "Escrevendo…" : "Gerar outro rascunho"}
            </button>
          )}
        </div>

        {!paragrafos ? (
          <div className={s.gerar}>
            <p>
              O rascunho usa as {marcas.length} marcações da BNCC, os 3 checklists e {aluno.notas.length === 1 ? "a nota" : "as notas"} que você registrou sobre {aluno.apelido}.
              A abertura e o fecho do módulo são os textos padrão da TLW.
            </p>
            <button className="btn btn--primary btn--lg" type="button" onClick={gerar} disabled={gerando}>
              {gerando ? "Escrevendo o rascunho…" : "Gerar rascunho da avaliação"}
            </button>
          </div>
        ) : (
          <div className={`${s.texto} ${gerando ? s.carregando : ""}`}>
            <p>{SAUDACAO}</p>
            <details className={s.fixo}>
              <summary>Abertura padrão da TLW · {ABERTURA.length} parágrafos <span>· texto fixo, igual para todos os alunos</span></summary>
              {ABERTURA.map((t, i) => <p key={i}>{t}</p>)}
            </details>
            <div className={s.individual}>
              <span className={s.rotulo}>Sobre {aluno.apelido} · editável</span>
              {paragrafos.map((p) => {
                const alerta = pendencias.find((c) => c.correcao && new RegExp(`(?<![\\p{L}])${c.correcao.de}(?![\\p{L}])`, "iu").test(p.texto));
                return (
                  <div key={p.id} className={alerta ? s.comAlerta : undefined}>
                    <textarea value={p.texto} onChange={(e) => editar(p.id, e.target.value)} aria-label="Parágrafo da avaliação" />
                    {alerta?.correcao && (
                      <p className={s.alertaInline}>
                        ⚠ “{alerta.correcao.de}”: {aluno.apelido} é {aluno.genero === "M" ? "menino" : "menina"}.
                        <button className="btn btn--sm" type="button" onClick={() => corrigir(alerta.correcao!.de, alerta.correcao!.para)}>
                          Trocar por “{alerta.correcao.para}”
                        </button>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
            <details className={s.fixo}>
              <summary>Fecho padrão do módulo {familia} <span>· texto fixo, igual para quem conclui este módulo</span></summary>
              <p>{fecho}</p>
            </details>
            <p className={s.assinatura}>{TURMA.teacher} – Teacher</p>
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
              BNCC: <b className={s.c}>{contagem.C} C</b> · <b className={s.d}>{contagem.D} D</b> · <b className={s.i}>{contagem.I} I</b>
            </p>
            {aluno.notas.length > 0 && (
              <ul className={s.notas}>
                {aluno.notas.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            )}
            <a className="btn btn--ghost btn--sm" href={`${base}/${aluno.id}`}>Ajustar a ficha</a>
          </section>

          <section className={s.acoes}>
            {aprovada ? (
              <>
                <p className={s.aprovada}>✓ Avaliação aprovada</p>
                {proximo ? (
                  <a className="btn btn--primary btn--lg btn--block" href={`${base}/${proximo.id}${fichaConcluida(proximo) ? "/avaliacao" : ""}`}>
                    Próximo: {proximo.apelido}
                  </a>
                ) : (
                  <a className="btn btn--primary btn--lg btn--block" href={`/turmas/${TURMA.id}`}>Voltar para a turma</a>
                )}
              </>
            ) : (
              <>
                <button
                  className="btn btn--primary btn--lg btn--block"
                  type="button"
                  disabled={!paragrafos || pendencias.length > 0 || gerando}
                  onClick={() => setAprovada(true)}
                >
                  Aprovar avaliação
                </button>
                <p className="muted small">
                  {!paragrafos
                    ? "Gere o rascunho para revisar."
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
