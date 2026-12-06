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

// Pares feminino/masculino que aparecem nas avaliações da TLW. Ficam de fora palavras ambíguas,
// como "calma" (substantivo) e "ele/ela" (podem se referir à teacher ou a um colega).
const PARES: [string, string][] = [
  ["aluna", "aluno"], ["atenta", "atento"], ["tímida", "tímido"], ["cercada", "cercado"],
  ["exposta", "exposto"], ["motivada", "motivado"], ["incentivada", "incentivado"], ["participativa", "participativo"],
  ["curiosa", "curioso"], ["dedicada", "dedicado"], ["concentrada", "concentrado"], ["envolvida", "envolvido"],
  ["animada", "animado"], ["acompanhada", "acompanhado"], ["comunicativa", "comunicativo"], ["carinhosa", "carinhoso"],
];

const VARIANTES: Record<string, string> = {
  a: "aáàâãä", e: "eéèêë", i: "iíìîï", o: "oóòôõö", u: "uúùûü", c: "cç", n: "nñ",
};

export function semAcentos(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/** Regex que acha a expressão inteira (não pedaço de palavra), sem diferenciar maiúsculas nem acentos. */
export function regexExpressao(expressao: string, flags = "iu"): RegExp {
  const corpo = [...semAcentos(expressao.trim()).toLowerCase()]
    .map((ch) => {
      if (VARIANTES[ch]) return `[${VARIANTES[ch]}]`;
      if (/\s/.test(ch)) return "[\\s-]+";
      return ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("");
  return new RegExp(`(?<![\\p{L}])${corpo}(?![\\p{L}])`, flags);
}

function contar(texto: string, expressao: string): number {
  return texto.match(regexExpressao(expressao, "giu"))?.length ?? 0;
}

export function checarAvaliacao(texto: string, ctx: ContextoChecagem): Checagem[] {
  const resultado: Checagem[] = [];
  const primeiroNome = ctx.nome.trim().split(/\s+/)[0] ?? ctx.apelido;
  const proprios = new Set([ctx.apelido, primeiroNome].map((n) => semAcentos(n).toLowerCase()));

  const mencoes = Math.max(contar(texto, ctx.apelido), contar(texto, primeiroNome));
  resultado.push({
    id: "nome",
    titulo: "Nome do aluno",
    ok: mencoes > 0,
    detalhe: mencoes > 0 ? `"${ctx.apelido}" aparece ${mencoes} ${mencoes === 1 ? "vez" : "vezes"}.` : `O texto não cita "${ctx.apelido}".`,
  });

  // Colega com o mesmo apelido ou primeiro nome do aluno não conta como "outro aluno".
  const outros = [...new Set(ctx.outrosNomes)].filter((n) => n.trim() && !proprios.has(semAcentos(n).toLowerCase()));
  const intrusos = outros.filter((n) => contar(texto, n) > 0);
  resultado.push({
    id: "outros-nomes",
    titulo: "Nomes de outros alunos",
    ok: intrusos.length === 0,
    detalhe: intrusos.length === 0 ? "Nenhum nome de outro aluno da turma." : `O texto cita ${intrusos.join(", ")}.`,
  });

  const errados = PARES.map(([fem, masc]) => (ctx.genero === "M" ? [fem, masc] : [masc, fem])).filter(([errado]) => contar(texto, errado) > 0);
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

/** Troca só a primeira ocorrência da palavra pela sugestão, respeitando a maiúscula inicial. */
export function aplicarCorrecao(texto: string, de: string, para: string): string {
  return texto.replace(regexExpressao(de, "iu"), (m) =>
    m[0] === m[0].toUpperCase() ? para[0].toUpperCase() + para.slice(1) : para,
  );
}
