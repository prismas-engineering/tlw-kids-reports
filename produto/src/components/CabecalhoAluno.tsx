import { imagemDoCubo, moduloDeHoras, nomeDoCubo } from "@/domain/modulo";
import s from "./cabecalho.module.css";

export type DadosCabecalho = {
  turmaId: string;
  turmaNome: string;
  matriculaId: string;
  nome: string;
  genero: "F" | "M" | null;
  horas: number;
  navegacao: {
    posicao: number;
    total: number;
    anterior: { id: string; apelido: string } | null;
    proximo: { id: string; apelido: string } | null;
  };
};

export default function CabecalhoAluno({ dados, etapa }: { dados: DadosCabecalho; etapa: "ficha" | "avaliacao" }) {
  const { turmaId, turmaNome, matriculaId, nome, genero, horas, navegacao } = dados;
  const modulo = moduloDeHoras(horas);
  const base = `/turmas/${turmaId}/alunos`;
  const sufixo = etapa === "avaliacao" ? "/avaliacao" : "";

  return (
    <div className={s.wrap}>
      <div className={s.linha}>
        <a className={s.voltar} href={`/turmas/${turmaId}`}>← {turmaNome}</a>
        <nav className={s.pager} aria-label="Navegar entre alunos">
          {navegacao.anterior ? (
            <a className="btn btn--sm" href={`${base}/${navegacao.anterior.id}${sufixo}`}>‹ {navegacao.anterior.apelido}</a>
          ) : <span />}
          <span className="muted small">Aluno {navegacao.posicao} de {navegacao.total}</span>
          {navegacao.proximo ? (
            <a className="btn btn--sm" href={`${base}/${navegacao.proximo.id}${sufixo}`}>{navegacao.proximo.apelido} ›</a>
          ) : <span />}
        </nav>
      </div>
      <div className={s.aluno}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imagemDoCubo(modulo)} alt={`Cubo do módulo ${modulo}`} />
        <div>
          <h1>{nome}</h1>
          <p className="muted">
            {genero === "F" ? "Menina" : genero === "M" ? "Menino" : "Gênero não informado"} · {horas} horas · conclui o módulo {modulo} ({nomeDoCubo(modulo)})
          </p>
        </div>
        <ol className={s.etapas} aria-label="Etapas do relatório">
          <li aria-current={etapa === "ficha" ? "step" : undefined}>
            <a href={`${base}/${matriculaId}`}><b>1</b> Ficha do aluno</a>
          </li>
          <li aria-current={etapa === "avaliacao" ? "step" : undefined}>
            <a href={`${base}/${matriculaId}/avaliacao`}><b>2</b> Avaliação Geral</a>
          </li>
        </ol>
      </div>
    </div>
  );
}
