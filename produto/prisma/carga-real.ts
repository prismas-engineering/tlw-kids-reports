// Carga única dos dados reais da TLW (alunos da planilha antiga e os relatórios já entregues).
// Roda ao subir o container; se prisma/carga-real.json não existir, não faz nada.
// O arquivo é gerado a partir de ../referencias, NUNCA entra no Git e é removido depois da carga.
// Idempotente: não duplica nem sobrescreve o que já existe. O log tem só contagens, nunca nomes.

import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { validarResposta } from "../src/domain/ficha";

type Carga = {
  alunos: { nome: string; apelido: string; genero: "F" | "M" | null }[];
  turmas: {
    nome: string;
    serie: "BERCARIO_2" | "MATERNAL_1" | "MATERNAL_2" | "PRE_1" | "PRE_2";
    ano: number;
    semestre: number;
    temas: string[];
    acoes: string[];
    matriculas: { aluno: string; horas: number; paragrafos: string[]; respostas: { chave: string; marcado: boolean; opcoes: string[] }[] }[];
  }[];
};

const ARQUIVO = path.join(process.cwd(), "prisma", "carga-real.json");

async function main() {
  if (!existsSync(ARQUIVO)) return;
  const carga = JSON.parse(readFileSync(ARQUIVO, "utf-8")) as Carga;
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const n = { alunos: 0, turmas: 0, matriculas: 0, respostas: 0, ignoradas: 0 };
  try {
    const escola =
      (await db.escola.findFirst({ orderBy: { criadaEm: "asc" } })) ?? (await db.escola.create({ data: { nome: "TLW – The Learning Way" } }));

    const existentes = await db.aluno.findMany({ where: { escolaId: escola.id }, select: { id: true, nome: true } });
    const porNome = new Map(existentes.map((a) => [a.nome.toLowerCase(), a.id]));
    for (const a of carga.alunos) {
      if (porNome.has(a.nome.toLowerCase())) continue;
      const criado = await db.aluno.create({ data: { escolaId: escola.id, nome: a.nome, apelido: a.apelido, genero: a.genero } });
      porNome.set(a.nome.toLowerCase(), criado.id);
      n.alunos++;
    }

    for (const t of carga.turmas) {
      let turma = await db.turma.findFirst({ where: { escolaId: escola.id, nome: t.nome, ano: t.ano, semestre: t.semestre } });
      if (!turma) {
        turma = await db.turma.create({
          data: { escolaId: escola.id, nome: t.nome, serie: t.serie, ano: t.ano, semestre: t.semestre, temas: t.temas, acoes: t.acoes },
        });
        n.turmas++;
      }
      for (const m of t.matriculas) {
        const alunoId = porNome.get(m.aluno.toLowerCase());
        if (!alunoId) continue;
        const ja = await db.matricula.findUnique({ where: { alunoId_turmaId: { alunoId, turmaId: turma.id } } });
        if (ja) continue;
        const respostas = m.respostas.filter((r) => {
          const ok = validarResposta(r.chave, r.opcoes) === null;
          if (!ok) n.ignoradas++;
          return ok;
        });
        await db.matricula.create({
          data: {
            alunoId,
            turmaId: turma.id,
            horas: m.horas,
            // O texto entregue aos pais entra como rascunho: as marcações da BNCC eram prints e ficam por preencher.
            avaliacaoParagrafos: m.paragrafos,
            avaliacaoStatus: m.paragrafos.length ? "RASCUNHO" : "NAO_INICIADA",
            fichaIniciadaEm: respostas.length ? new Date() : null,
            respostas: { create: respostas.map((r) => ({ chave: r.chave, marcado: r.marcado, opcoes: r.opcoes })) },
          },
        });
        n.matriculas++;
        n.respostas += respostas.length;
      }
    }
    console.info(
      `Carga de dados reais: ${n.alunos} alunos, ${n.turmas} turmas, ${n.matriculas} matrículas, ${n.respostas} respostas de checklist` +
        (n.ignoradas ? ` (${n.ignoradas} respostas ignoradas por não baterem com o catálogo)` : "") + ".",
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(`Falha na carga de dados reais: ${e?.name ?? "erro"} ${e?.code ?? ""}`);
});
