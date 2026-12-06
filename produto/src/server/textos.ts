import "server-only";
import { db } from "./db";
import { TEXTOS_PADRAO } from "@/data/textos-padrao";
import { aplicarGenero } from "@/domain/genero";
import { familiaDoModulo, moduloDeHoras } from "@/domain/modulo";

export async function carregarTextos(): Promise<Record<string, string>> {
  const salvos = await db.textoPadrao.findMany();
  return { ...TEXTOS_PADRAO, ...Object.fromEntries(salvos.map((t) => [t.chave, t.texto])) };
}

export type TextosDoAluno = { saudacao: string; abertura: string[]; fecho: string; sinteseBncc: string; familia: string };

/** Textos fixos já com o nome e a concordância de gênero da criança. */
export function textosDoAluno(
  textos: Record<string, string>,
  aluno: { apelido: string; genero: "F" | "M" },
  horas: number,
): TextosDoAluno {
  const familia = familiaDoModulo(moduloDeHoras(horas));
  const g = (t: string) => aplicarGenero(t, aluno.genero, aluno.apelido);
  return {
    saudacao: g(textos.saudacao),
    abertura: g(textos.abertura).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
    fecho: g(textos[`fecho.${familia}`]),
    sinteseBncc: g(textos["bncc.sintese"]),
    familia,
  };
}
