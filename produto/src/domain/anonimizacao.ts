// Anonimização do que vai para a IA: o nome da criança vira [ALUNO] e os nomes dos colegas viram [COLEGA].
// Na volta, [ALUNO] vira o apelido. Nada de sobrenome, escola ou data de nascimento sai do servidor.

export const MARCADOR_ALUNO = "[ALUNO]";
export const MARCADOR_COLEGA = "[COLEGA]";

function escaparRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Partes de nome com 3 letras ou mais (evita trocar "da", "de", "Li"…). */
function partesDoNome(nome: string): string[] {
  return nome.split(/\s+/).filter((p) => p.length >= 3);
}

function trocarPalavras(texto: string, palavras: string[], por: string): string {
  const unicas = [...new Set(palavras)].sort((a, b) => b.length - a.length);
  if (!unicas.length) return texto;
  const re = new RegExp(`(?<![\\p{L}])(${unicas.map(escaparRegex).join("|")})(?![\\p{L}])`, "giu");
  return texto.replace(re, por);
}

export type PessoasDaTurma = {
  aluno: { nome: string; apelido: string };
  colegas: { nome: string; apelido: string }[];
};

export function anonimizar(texto: string, pessoas: PessoasDaTurma): string {
  const doAluno = [pessoas.aluno.apelido, ...partesDoNome(pessoas.aluno.nome)];
  // Um colega com o mesmo primeiro nome do aluno não pode virar [COLEGA] no lugar do aluno.
  const doAlunoMinusc = new Set(doAluno.map((p) => p.toLowerCase()));
  const dosColegas = pessoas.colegas
    .flatMap((c) => [c.apelido, ...partesDoNome(c.nome)])
    .filter((p) => !doAlunoMinusc.has(p.toLowerCase()));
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
