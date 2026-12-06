// Dados FICTÍCIOS para o protótipo navegável. Nenhum nome aqui é de aluno real.

import { CAMPOS_BNCC } from "./bncc";
import { CHECKLISTS } from "./checklists";
import type { Genero } from "@/domain/checagens";

export type Marca = "I" | "D" | "C";
export type StatusAvaliacao = "nao-iniciada" | "rascunho" | "aprovada";

export type Aluno = {
  id: string;
  nome: string;
  apelido: string;
  genero: Genero;
  horas: number;
  /** Quantos itens da BNCC a teacher já confirmou neste semestre (de 32). */
  bnccConfirmados: number;
  checklistsConcluidos: number;
  avaliacao: StatusAvaliacao;
  aproveitamento: number;
  notas: string[];
};

export const TURMA = {
  id: "pre-1-b",
  nome: "Pré 1 B",
  semestre: 2 as const,
  ano: 2026,
  entrega: "dezembro de 2026",
  teacher: "Ms. Ana",
  escola: "Escola Exemplo",
};

export const TOTAL_BNCC = CAMPOS_BNCC.reduce((n, c) => n + c.itens.length, 0);
export const TOTAL_CHECKLISTS = CHECKLISTS.length;

export const ALUNOS: Aluno[] = [
  { id: "helena", nome: "Helena Costa Ribeiro", apelido: "Helena", genero: "F", horas: 800, bnccConfirmados: 32, checklistsConcluidos: 3, avaliacao: "aprovada", aproveitamento: 90, notas: [] },
  { id: "miguel", nome: "Miguel Andrade Lopes", apelido: "Miguel", genero: "M", horas: 600, bnccConfirmados: 32, checklistsConcluidos: 3, avaliacao: "aprovada", aproveitamento: 75, notas: [] },
  { id: "laura", nome: "Laura Mendes Costa", apelido: "Laura", genero: "F", horas: 400, bnccConfirmados: 32, checklistsConcluidos: 3, avaliacao: "aprovada", aproveitamento: 85, notas: [] },
  { id: "davi", nome: "Davi Nogueira Pires", apelido: "Davi", genero: "M", horas: 800, bnccConfirmados: 32, checklistsConcluidos: 3, avaliacao: "aprovada", aproveitamento: 70, notas: [] },
  { id: "alice", nome: "Alice Fernandes Rocha", apelido: "Alice", genero: "F", horas: 600, bnccConfirmados: 32, checklistsConcluidos: 3, avaliacao: "rascunho", aproveitamento: 80, notas: [] },
  {
    id: "lucas", nome: "Lucas Prado Menezes", apelido: "Lucas", genero: "M", horas: 400, bnccConfirmados: 32, checklistsConcluidos: 3, avaliacao: "rascunho", aproveitamento: 80,
    notas: [
      "Ficou mais participativo depois que passou a ajudar a distribuir os materiais.",
      "Adora as músicas com movimento, principalmente \"Head, shoulders, knees and toes\".",
      "Já pede \"Can I go to the bathroom, please?\" sem ajuda.",
      "Ainda se distrai nas histórias mais longas.",
    ],
  },
  { id: "sofia", nome: "Sofia Almeida Prado", apelido: "Sofia", genero: "F", horas: 200, bnccConfirmados: 32, checklistsConcluidos: 3, avaliacao: "nao-iniciada", aproveitamento: 85, notas: ["Chegou tímida em agosto e hoje canta todas as músicas da rotina."] },
  {
    id: "bernardo", nome: "Bernardo Lima Teixeira", apelido: "Bernardo", genero: "M", horas: 800, bnccConfirmados: 20, checklistsConcluidos: 1, avaliacao: "nao-iniciada", aproveitamento: 75,
    notas: [
      "Monta frases curtas sozinho: \"I want the red one\".",
      "Ajuda os colegas mais novos a entender os comandos.",
    ],
  },
  { id: "manuela", nome: "Manuela Duarte Sales", apelido: "Manuela", genero: "F", horas: 600, bnccConfirmados: 0, checklistsConcluidos: 0, avaliacao: "nao-iniciada", aproveitamento: 0, notas: [] },
  { id: "gael", nome: "Gael Martins Freitas", apelido: "Gael", genero: "M", horas: 200, bnccConfirmados: 0, checklistsConcluidos: 0, avaliacao: "nao-iniciada", aproveitamento: 0, notas: [] },
  { id: "cecilia", nome: "Cecília Barros Moura", apelido: "Cecília", genero: "F", horas: 400, bnccConfirmados: 0, checklistsConcluidos: 0, avaliacao: "nao-iniciada", aproveitamento: 0, notas: [] },
  { id: "theo", nome: "Theo Ribeiro Castro", apelido: "Theo", genero: "M", horas: 600, bnccConfirmados: 0, checklistsConcluidos: 0, avaliacao: "nao-iniciada", aproveitamento: 0, notas: [] },
];

export function alunoPorId(id: string): Aluno | undefined {
  return ALUNOS.find((a) => a.id === id);
}

export function fichaConcluida(a: Aluno): boolean {
  return a.bnccConfirmados === TOTAL_BNCC && a.checklistsConcluidos === TOTAL_CHECKLISTS;
}

// Gerador determinístico, para as marcações fictícias serem sempre as mesmas.
function semente(texto: string): () => number {
  let h = 2166136261;
  for (const ch of texto) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export type ItemMarcado = { codigo: string; anterior: Marca | null; atual: Marca | null };

/** Marcações do semestre anterior e as já confirmadas neste semestre. */
export function marcacoesIniciais(aluno: Aluno): Record<string, ItemMarcado> {
  const rnd = semente(aluno.id);
  const out: Record<string, ItemMarcado> = {};
  let i = 0;
  for (const campo of CAMPOS_BNCC) {
    for (const item of campo.itens) {
      const r = rnd();
      const anterior: Marca = r < 0.2 ? "I" : r < 0.7 ? "D" : "C";
      const evolui = rnd() < 0.3;
      const atual: Marca = evolui ? (anterior === "I" ? "D" : "C") : anterior;
      out[item.codigo] = { codigo: item.codigo, anterior, atual: i < aluno.bnccConfirmados ? atual : null };
      i++;
    }
  }
  return out;
}

export type RespostaItem = { marcado: boolean; opcoes: string[] };

/** Respostas dos checklists: as dos concluídos já vêm preenchidas. */
export function checklistsIniciais(aluno: Aluno): Record<string, RespostaItem> {
  const rnd = semente(`${aluno.id}-check`);
  const out: Record<string, RespostaItem> = {};
  CHECKLISTS.forEach((lista, idx) => {
    const preenchido = idx < aluno.checklistsConcluidos;
    for (const item of lista.itens) {
      const opcoes: string[] = [];
      if (preenchido) {
        for (const g of item.grupos ?? []) {
          if (g.tipo === "unica") opcoes.push(g.opcoes[Math.floor(rnd() * Math.min(2, g.opcoes.length))]);
          else for (const o of g.opcoes) if (rnd() < 0.5) opcoes.push(o);
        }
      }
      out[`${lista.id}.${item.id}`] = { marcado: preenchido && (opcoes.length > 0 || rnd() < 0.75), opcoes };
    }
  });
  return out;
}
