import { ALUNOS, TURMA, type Aluno } from "@/data/turma-exemplo";
import { imagemDoCubo, moduloDeHoras, nomeDoCubo } from "@/domain/modulo";
import s from "./cabecalho.module.css";

export default function CabecalhoAluno({ aluno, etapa }: { aluno: Aluno; etapa: "ficha" | "avaliacao" }) {
  const idx = ALUNOS.findIndex((a) => a.id === aluno.id);
  const anterior = ALUNOS[idx - 1];
  const proximo = ALUNOS[idx + 1];
  const modulo = moduloDeHoras(aluno.horas);
  const base = `/turmas/${TURMA.id}/alunos`;

  return (
    <div className={s.wrap}>
      <div className={s.linha}>
        <a className={s.voltar} href={`/turmas/${TURMA.id}`}>← {TURMA.nome}</a>
        <nav className={s.pager} aria-label="Navegar entre alunos">
          {anterior ? <a className="btn btn--sm" href={`${base}/${anterior.id}`}>‹ {anterior.apelido}</a> : <span />}
          <span className="muted small">Aluno {idx + 1} de {ALUNOS.length}</span>
          {proximo ? <a className="btn btn--sm" href={`${base}/${proximo.id}`}>{proximo.apelido} ›</a> : <span />}
        </nav>
      </div>
      <div className={s.aluno}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imagemDoCubo(modulo)} alt={`Cubo do módulo ${modulo}`} />
        <div>
          <h1>{aluno.nome}</h1>
          <p className="muted">
            {aluno.genero === "F" ? "Menina" : "Menino"} · {aluno.horas} horas · conclui o módulo {modulo} ({nomeDoCubo(modulo)})
          </p>
        </div>
        <ol className={s.etapas} aria-label="Etapas do relatório">
          <li aria-current={etapa === "ficha" ? "step" : undefined}>
            <a href={`${base}/${aluno.id}`}><b>1</b> Ficha do aluno</a>
          </li>
          <li aria-current={etapa === "avaliacao" ? "step" : undefined}>
            <a href={`${base}/${aluno.id}/avaliacao`}><b>2</b> Avaliação Geral</a>
          </li>
        </ol>
      </div>
    </div>
  );
}
