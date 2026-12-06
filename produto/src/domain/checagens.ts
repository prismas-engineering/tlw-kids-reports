// Checagens automáticas do texto da Avaliação Geral antes da aprovação.
// Funções puras: recebem o texto e o contexto do aluno e devolvem alertas.

export type Genero = "F" | "M";

export type ContextoChecagem = {
  nome: string;
  apelido: string;
  genero: Genero;
  semestre: 1 | 2;
  ano: number;
  familiaModulo: string;
  outrosNomes: string[];
};

export type Checagem = {
  id: "nome" | "outros-nomes" | "genero" | "semestre" | "modulo";
  titulo: string;
  ok: boolean;
  detalhe: string;
  /** Trecho a corrigir e a sugestão, quando houver correção automática. */
  correcao?: { de: string; para: string };
};

// Pares feminino/masculino que aparecem nas avaliações da TLW.
const PARES: [string, string][] = [
  ["aluna", "aluno"], ["atenta", "atento"], ["tímida", "tímido"], ["calma", "calmo"],
  ["cercada", "cercado"], ["exposta", "exposto"], ["motivada", "motivado"], ["incentivada", "incentivado"],
  ["participativa", "participativo"], ["curiosa", "curioso"], ["dedicada", "dedicado"], ["concentrada", "concentrado"],
  ["envolvida", "envolvido"], ["animada", "animado"], ["ela", "ele"], ["dela", "dele"],
];

function palavras(texto: string): string[] {
  return texto.toLowerCase().match(/[\p{L}]+/gu) ?? [];
}

export function checarAvaliacao(texto: string, ctx: ContextoChecagem): Checagem[] {
  const tokens = palavras(texto);
  const resultado: Checagem[] = [];

  const mencoes = tokens.filter((t) => t === ctx.apelido.toLowerCase()).length;
  resultado.push({
    id: "nome",
    titulo: "Nome do aluno",
    ok: mencoes > 0,
    detalhe: mencoes > 0 ? `"${ctx.apelido}" aparece ${mencoes} ${mencoes === 1 ? "vez" : "vezes"}.` : `O texto não cita "${ctx.apelido}".`,
  });

  const intrusos = ctx.outrosNomes.filter((n) => tokens.includes(n.toLowerCase()));
  resultado.push({
    id: "outros-nomes",
    titulo: "Nomes de outros alunos",
    ok: intrusos.length === 0,
    detalhe: intrusos.length === 0 ? "Nenhum nome de outro aluno da turma." : `O texto cita ${intrusos.join(", ")}.`,
  });

  const errados = PARES.map(([fem, masc]) => (ctx.genero === "M" ? [fem, masc] : [masc, fem]))
    .filter(([errado]) => tokens.includes(errado));
  const [primeiro] = errados;
  resultado.push({
    id: "genero",
    titulo: "Concordância de gênero",
    ok: errados.length === 0,
    detalhe:
      errados.length === 0
        ? `Tudo no ${ctx.genero === "M" ? "masculino" : "feminino"}.`
        : `"${primeiro[0]}" no texto, mas ${ctx.apelido} é ${ctx.genero === "M" ? "menino" : "menina"}.`,
    correcao: primeiro ? { de: primeiro[0], para: primeiro[1] } : undefined,
  });

  const outroSemestre = ctx.semestre === 2 ? /primeiro semestre|1º semestre/i : /segundo semestre|2º semestre/i;
  const semestreErrado = outroSemestre.test(texto);
  resultado.push({
    id: "semestre",
    titulo: "Semestre",
    ok: !semestreErrado,
    detalhe: semestreErrado
      ? `O texto cita outro semestre; este relatório é do ${ctx.semestre}º semestre de ${ctx.ano}.`
      : `Coerente com o ${ctx.semestre}º semestre de ${ctx.ano}.`,
  });

  const familias = ["azul", "verde", "vermelho"].filter((f) => f !== ctx.familiaModulo);
  const outroModulo = familias.find((f) => new RegExp(`módulo ${f}`, "i").test(texto));
  resultado.push({
    id: "modulo",
    titulo: "Módulo",
    ok: !outroModulo,
    detalhe: outroModulo
      ? `O texto fala do módulo ${outroModulo}, mas o aluno está no ${ctx.familiaModulo}.`
      : `Fecho do módulo ${ctx.familiaModulo}, coerente com as horas.`,
  });

  return resultado;
}

/** Troca a palavra errada pela sugestão, respeitando maiúscula inicial. */
export function aplicarCorrecao(texto: string, de: string, para: string): string {
  return texto.replace(new RegExp(`(?<![\\p{L}])(${de})(?![\\p{L}])`, "giu"), (m) =>
    m[0] === m[0].toUpperCase() ? para[0].toUpperCase() + para.slice(1) : para,
  );
}
