// Concordância de gênero nos textos fixos do relatório.
// Os textos padrão usam marcadores, ex.: "das características pessoais {da_aluno}, … em que {ele} esteve conosco".

import type { Genero } from "./checagens";

const FLEXOES: Record<string, [masculino: string, feminino: string]> = {
  o: ["o", "a"],
  do: ["do", "da"],
  no: ["no", "na"],
  ao: ["ao", "à"],
  ele: ["ele", "ela"],
  dele: ["dele", "dela"],
  aluno: ["aluno", "aluna"],
  o_aluno: ["o aluno", "a aluna"],
  do_aluno: ["do aluno", "da aluna"],
  da_aluno: ["do aluno", "da aluna"],
  exposto: ["exposto", "exposta"],
  acompanhado: ["acompanhado", "acompanhada"],
  menino: ["menino", "menina"],
};

/**
 * Substitui {nome} e os marcadores de gênero. {Ele} (com maiúscula) gera "Ele"/"Ela".
 * Marcador desconhecido gera erro, para um texto padrão com erro de digitação não chegar aos pais.
 */
export function aplicarGenero(texto: string, genero: Genero, nome: string): string {
  return texto.replace(/\{([A-Za-z_]+)\}/g, (_, chave: string) => {
    if (chave === "nome") return nome;
    const base = chave.toLowerCase();
    const par = FLEXOES[base];
    if (!par) throw new Error(`Marcador desconhecido no texto padrão: {${chave}}`);
    const palavra = par[genero === "M" ? 0 : 1];
    return chave[0] === chave[0].toUpperCase() ? palavra[0].toUpperCase() + palavra.slice(1) : palavra;
  });
}

export function marcadoresDisponiveis(): string[] {
  return ["nome", ...Object.keys(FLEXOES)];
}
