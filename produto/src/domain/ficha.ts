// Progresso da ficha do aluno: BNCC (uma marcação por item da faixa) e checklists (ao menos um item marcado).

import { codigosDaFaixa, type FaixaBncc } from "@/data/bncc";
import { CHECKLISTS } from "@/data/checklists";

export type Marca = "I" | "D" | "C";
export const MARCAS: Marca[] = ["I", "D", "C"];

export type Resposta = { marcado: boolean; opcoes: string[] };

export type ProgressoFicha = {
  bncc: { feitos: number; total: number };
  checklists: { feitos: number; total: number };
  /** O aproveitamento do semestre forma a área azul do gráfico; é obrigatório. */
  aproveitamento: boolean;
  faltam: number;
  completa: boolean;
};

export function progressoFicha(
  faixa: FaixaBncc,
  marcacoes: Record<string, Marca | null | undefined>,
  respostas: Record<string, Resposta | undefined>,
  aproveitamento: number | null | undefined,
): ProgressoFicha {
  const codigos = codigosDaFaixa(faixa);
  const bnccFeitos = codigos.filter((c) => marcacoes[c]).length;
  const listasFeitas = CHECKLISTS.filter((l) => l.itens.some((i) => respostas[`${l.id}.${i.id}`]?.marcado)).length;
  const temAproveitamento = aproveitamento !== null && aproveitamento !== undefined;
  const faltam = codigos.length - bnccFeitos + (CHECKLISTS.length - listasFeitas) + (temAproveitamento ? 0 : 1);
  return {
    bncc: { feitos: bnccFeitos, total: codigos.length },
    checklists: { feitos: listasFeitas, total: CHECKLISTS.length },
    aproveitamento: temAproveitamento,
    faltam,
    completa: faltam === 0,
  };
}

/** A marcação avançou em relação ao semestre anterior (I→D, D→C, I→C). */
export function evoluiu(anterior: Marca | null | undefined, atual: Marca | null | undefined): boolean {
  if (!anterior || !atual) return false;
  return MARCAS.indexOf(atual) > MARCAS.indexOf(anterior);
}

export function chaveResposta(lista: string, item: string): string {
  return `${lista}.${item}`;
}

/** Valida uma chave e as opções de checklist contra o catálogo. Retorna mensagem de erro ou null. */
export function validarResposta(chave: string, opcoes: string[]): string | null {
  const [listaId, itemId] = chave.split(".");
  const item = CHECKLISTS.find((l) => l.id === listaId)?.itens.find((i) => i.id === itemId);
  if (!item) return `Item de checklist desconhecido: ${chave}`;
  const validas = new Set((item.grupos ?? []).flatMap((g) => g.opcoes));
  const invalida = opcoes.find((o) => !validas.has(o));
  if (invalida) return `Opção inválida para ${chave}: ${invalida}`;
  for (const g of item.grupos ?? []) {
    if (g.tipo === "unica" && opcoes.filter((o) => g.opcoes.includes(o)).length > 1) {
      return `Só uma opção é permitida em ${g.rotulo ?? chave}.`;
    }
  }
  return null;
}
