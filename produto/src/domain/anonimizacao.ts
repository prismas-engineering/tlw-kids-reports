// Anonimização do que vai para a IA: o nome da criança vira [ALUNO] e os nomes das outras crianças da escola viram [COLEGA],
// sem diferenciar maiúsculas nem acentos. Na volta, [ALUNO] vira o apelido.
// Limite conhecido: apelidos informais e nomes de adultos escritos nas notas não são reconhecidos;
// por isso a tela pede à teacher que não escreva nomes de outras pessoas nas notas.

import { regexExpressao, semAcentos } from "./checagens";

export const MARCADOR_ALUNO = "[ALUNO]";
export const MARCADOR_COLEGA = "[COLEGA]";

/** Partes de nome com 3 letras ou mais (evita trocar "da", "de", "Li"…). */
function partesDoNome(nome: string): string[] {
  return nome.split(/\s+/).filter((p) => p.length >= 3);
}

function trocarPalavras(texto: string, palavras: string[], por: string): string {
  // As mais longas primeiro, para o nome completo ser trocado antes das partes.
  const unicas = [...new Set(palavras.filter((p) => p.trim()))].sort((a, b) => b.length - a.length);
  return unicas.reduce((t, p) => t.replace(regexExpressao(p, "giu"), por), texto);
}

export type PessoasDaTurma = {
  aluno: { nome: string; apelido: string };
  colegas: { nome: string; apelido: string }[];
};

export function anonimizar(texto: string, pessoas: PessoasDaTurma): string {
  const doAluno = [pessoas.aluno.apelido, ...partesDoNome(pessoas.aluno.nome)];
  // Um colega com o mesmo primeiro nome do aluno não pode virar [COLEGA] no lugar do aluno.
  const doAlunoNorm = new Set(doAluno.map((p) => semAcentos(p).toLowerCase()));
  const dosColegas = pessoas.colegas
    .flatMap((c) => [c.apelido, ...partesDoNome(c.nome)])
    .filter((p) => !doAlunoNorm.has(semAcentos(p).toLowerCase()));
  // Junta os nomes completos (aluno primeiro) para não deixar sobrenome solto.
  let saida = trocarPalavras(texto, [pessoas.aluno.nome, ...doAluno], MARCADOR_ALUNO);
  saida = trocarPalavras(saida, [...pessoas.colegas.map((c) => c.nome), ...dosColegas], MARCADOR_COLEGA);
  // "[ALUNO] [ALUNO]" (nome e sobrenome trocados em separado) vira um só.
  return saida.replace(/\[ALUNO\](\s+\[ALUNO\])+/g, MARCADOR_ALUNO).replace(/\[COLEGA\](\s+\[COLEGA\])+/g, MARCADOR_COLEGA);
}

/** Devolve o apelido no lugar do marcador. Um [COLEGA] que sobrar no texto vira "um colega". */
export function desanonimizar(texto: string, apelido: string): string {
  return texto.replaceAll(MARCADOR_ALUNO, apelido).replaceAll(MARCADOR_COLEGA, "um colega");
}
