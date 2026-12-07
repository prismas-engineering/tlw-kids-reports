// Texto inicial da Avaliação Geral montado só com os dados da ficha, sem IA e sem custo.
// Também é o formato da entrada que a IA recebe, quando ela estiver ligada (já anonimizada: a criança é [ALUNO]).

export type EntradaRascunho = {
  genero: "menino" | "menina";
  semestre: string; // ex.: "2º semestre de 2026"
  serie: string; // ex.: "Pré 1"
  modulo: string; // ex.: "módulo 4, verde claro"
  bncc: { campo: string; consolidados: string[]; emDesenvolvimento: string[]; iniciados: string[]; evoluiram: string[] }[];
  checklists: { lista: string; itens: string[] }[];
  notas: string[];
  aproveitamento: number | null;
  resumoDaTurma: string;
};

export type SaidaRascunho = { paragrafos: string[]; alertas: string[] };

const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const semPonto = (s: string) => s.trim().replace(/[.;]+$/, "");

function listar(itens: string[]): string {
  if (itens.length <= 1) return itens.join("");
  return `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}`;
}

export function modeloAPartirDaFicha(e: EntradaRascunho): SaidaRascunho {
  const menino = e.genero === "menino";
  const c = e.bncc.flatMap((x) => x.consolidados).length;
  const d = e.bncc.flatMap((x) => x.emDesenvolvimento).length;
  const total = c + d + e.bncc.flatMap((x) => x.iniciados).length;
  const evoluiram = e.bncc.flatMap((x) => x.evoluiram);

  const paragrafos: string[] = [];

  let p1 = `Neste ${e.semestre}, [ALUNO] acompanhou a rotina das aulas em inglês. Das ${total} metas da BNCC acompanhadas, ${c} estão consolidadas e ${d} em desenvolvimento.`;
  if (evoluiram.length) {
    const exemplo = minuscula(semPonto(evoluiram[0].replace(/\s*\([IDC] → [IDC]\)\s*$/, "")));
    const quantas = evoluiram.length === 1 ? "uma delas" : `${evoluiram.length} delas`;
    p1 += ` Em relação ao semestre anterior, ${menino ? "ele" : "ela"} avançou em ${quantas}, como ${exemplo}.`;
  }
  paragrafos.push(p1);

  const gosta = e.checklists.flatMap((l) => l.itens).find((i) => i.startsWith("Atividades que mais gosta:"));
  if (gosta) {
    const atividades = gosta.replace("Atividades que mais gosta:", "").split(",").map((x) => minuscula(x.trim())).filter(Boolean);
    if (atividades.length) paragrafos.push(`Entre as atividades de que [ALUNO] mais gosta estão ${listar(atividades)}.`);
  }

  if (e.notas.length) {
    paragrafos.push(`Alguns destaques do semestre: ${e.notas.map((n) => minuscula(semPonto(n))).join("; ")}.`);
  }

  paragrafos.push(
    `Seguiremos incentivando [ALUNO] a usar o que já sabe em novas situações, ${menino ? "acompanhado" : "acompanhada"} de perto pelos teachers.`,
  );

  return {
    paragrafos,
    alertas: ["Texto inicial montado a partir da ficha, sem IA. Revise e complete com as suas palavras."],
  };
}
