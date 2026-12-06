// Jornada TLW: do Berçário 2 (18 meses) ao fim do Pré 2. 1 semestre = 1 módulo = 100 horas.
// Regras validadas contra a planilha do Daniel (ver CLAUDE.md).

import type { FaixaBncc } from "@/data/bncc";

export const SERIES = ["BERCARIO_2", "MATERNAL_1", "MATERNAL_2", "PRE_1", "PRE_2"] as const;
export type Serie = (typeof SERIES)[number];
export type Semestre = 1 | 2;

export const NOME_SERIE: Record<Serie, string> = {
  BERCARIO_2: "Berçário 2",
  MATERNAL_1: "Maternal 1",
  MATERNAL_2: "Maternal 2",
  PRE_1: "Pré 1",
  PRE_2: "Pré 2",
};

/** 0 = início do Berçário 2; 10 = fim do Pré 2. */
export function pontoAtual(serie: Serie, semestre: Semestre): number {
  return 2 * SERIES.indexOf(serie) + semestre;
}

/** Ponto da jornada em que o aluno entrou. Negativo = dados inconsistentes. */
export function pontoEntrada(serie: Serie, semestre: Semestre, horas: number): number {
  return pontoAtual(serie, semestre) - horas / 100;
}

/** Horas que o aluno terá ao concluir o Pré 2, se continuar. */
export function projecaoHoras(serie: Serie, semestre: Semestre, horas: number): number {
  return horas + 100 * (10 - pontoAtual(serie, semestre));
}

/** Problemas nas horas informadas para um aluno daquela turma; lista vazia = ok. */
export function validarHoras(serie: Serie, semestre: Semestre, horas: number): string[] {
  if (!Number.isInteger(horas) || horas < 100 || horas > 1000 || horas % 100 !== 0) {
    return ["As horas devem ser um múltiplo de 100, entre 100 e 1.000."];
  }
  const maximo = pontoAtual(serie, semestre) * 100;
  if (horas > maximo) {
    return [
      `No ${semestre}º semestre do ${NOME_SERIE[serie]}, o máximo possível é ${maximo} horas (quem entrou no Berçário 2). Confira a turma, o semestre ou as horas.`,
    ];
  }
  return [];
}

/**
 * Faixa da BNCC de cada série: crianças bem pequenas (EI02) até o Maternal 2 e crianças pequenas (EI03) no Pré.
 * A confirmar com o Daniel: o Berçário 2 (18 meses) fica na fronteira entre EI01 e EI02.
 */
export function faixaDaSerie(serie: Serie): FaixaBncc {
  return serie === "PRE_1" || serie === "PRE_2" ? "EI03" : "EI02";
}

export function semestreAnterior(ano: number, semestre: Semestre): { ano: number; semestre: Semestre } {
  return semestre === 2 ? { ano, semestre: 1 } : { ano: ano - 1, semestre: 2 };
}

export function mesDeEntrega(semestre: Semestre): { pt: string; en: string } {
  return semestre === 1 ? { pt: "julho", en: "July" } : { pt: "dezembro", en: "December" };
}

/** 1st, 2nd, 3rd, 4th… (usado no certificado: "4th semester"). */
export function ordinalIngles(n: number): string {
  const resto100 = n % 100;
  if (resto100 >= 11 && resto100 <= 13) return `${n}th`;
  return `${n}${({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th"}`;
}
