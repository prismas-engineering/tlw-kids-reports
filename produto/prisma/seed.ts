// Dados FICTÍCIOS para desenvolvimento e testes. Nunca use dados de ../referencias/ aqui.
// Uso: pnpm db:seed  (recusa rodar em produção sem SEED_PERMITIDO=1)

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { ALUNOS, TURMA, checklistsIniciais, marcacoesIniciais } from "../src/data/turma-exemplo";
import { rascunhoSimulado } from "../src/data/avaliacao-exemplo";
import { TEXTOS_PADRAO } from "../src/data/textos-padrao";

if (process.env.NODE_ENV === "production" && process.env.SEED_PERMITIDO !== "1") {
  throw new Error("Seed bloqueado em produção. Use SEED_PERMITIDO=1 só se tiver certeza.");
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const STATUS = { "nao-iniciada": "NAO_INICIADA", rascunho: "RASCUNHO", aprovada: "APROVADA" } as const;

export async function semear(prisma = db) {
  await prisma.$transaction([
    prisma.rascunhoIA.deleteMany(),
    prisma.marcacaoBncc.deleteMany(),
    prisma.respostaChecklist.deleteMany(),
    prisma.matricula.deleteMany(),
    prisma.turma.deleteMany(),
    prisma.aluno.deleteMany(),
    prisma.tokenLogin.deleteMany(),
    prisma.usuario.deleteMany(),
    prisma.escola.deleteMany(),
    prisma.textoPadrao.deleteMany(),
  ]);

  await prisma.textoPadrao.createMany({ data: Object.entries(TEXTOS_PADRAO).map(([chave, texto]) => ({ chave, texto })) });

  const escola = await prisma.escola.create({ data: { nome: TURMA.escola, mascote: "CORUJA" } });
  await prisma.usuario.create({
    data: { email: "coordenacao@exemplo.com", nome: "Coordenação TLW", assinatura: "Coordenação TLW", papel: "COORDENACAO" },
  });
  const ana = await prisma.usuario.create({
    data: { email: "ana@exemplo.com", nome: "Ana Souza", assinatura: "Ms. Ana", papel: "TEACHER" },
  });
  await prisma.usuario.create({
    data: { email: "bia@exemplo.com", nome: "Beatriz Lima", assinatura: "Ms. Bia", papel: "TEACHER" },
  });

  const temas = ["Hello/goodbye, greetings", "Weather and sky", "Family and relationships", "Animals, colours, clothes", "Fruits and vegetables", "House and furniture"];
  const acoes = ["Walking and running", "Eating and drinking", "Jumping and sitting", "Colouring and drawing", "Cutting and pasting", "Washing and drying"];

  const [anterior, atual] = await Promise.all([
    prisma.turma.create({
      data: { escolaId: escola.id, nome: TURMA.nome, serie: "PRE_1", ano: TURMA.ano, semestre: 1, teacherId: ana.id, temas, acoes, resumoSemestre: "Histórias TLW: Family e School; Easter e Mother's Day." },
    }),
    prisma.turma.create({
      data: { escolaId: escola.id, nome: TURMA.nome, serie: "PRE_1", ano: TURMA.ano, semestre: TURMA.semestre, teacherId: ana.id, temas, acoes, resumoSemestre: "Histórias TLW: Family, House e Garden; Halloween e Thanksgiving." },
    }),
  ]);

  for (const a of ALUNOS) {
    const aluno = await prisma.aluno.create({
      data: { escolaId: escola.id, nome: a.nome, apelido: a.apelido, genero: a.genero },
    });
    const marcas = Object.values(marcacoesIniciais(a));

    // Semestre anterior: ficha completa e avaliação aprovada (é de onde vem o pré-preenchimento).
    await prisma.matricula.create({
      data: {
        alunoId: aluno.id, turmaId: anterior.id, horas: a.horas - 100, aproveitamento: 75,
        avaliacaoStatus: "APROVADA", avaliacaoAprovadaEm: new Date(`${TURMA.ano}-07-10`),
        marcacoes: { create: marcas.map((m) => ({ codigo: m.codigo, marca: m.anterior! })) },
      },
    });

    const respostas = Object.entries(checklistsIniciais(a)).filter(([, r]) => r.marcado || r.opcoes.length);
    const fichaCompleta = a.bnccConfirmados === marcas.length && a.checklistsConcluidos === 3;
    await prisma.matricula.create({
      data: {
        alunoId: aluno.id, turmaId: atual.id, horas: a.horas,
        aproveitamento: a.aproveitamento || null, notas: a.notas,
        fichaIniciadaEm: a.bnccConfirmados ? new Date() : null,
        fichaConcluidaEm: fichaCompleta ? new Date() : null,
        avaliacaoStatus: STATUS[a.avaliacao],
        avaliacaoParagrafos: a.avaliacao === "nao-iniciada" ? [] : rascunhoSimulado(a).map((p) => p.texto),
        avaliacaoAprovadaEm: a.avaliacao === "aprovada" ? new Date() : null,
        aprovadaPor: a.avaliacao === "aprovada" ? ana.id : null,
        marcacoes: { create: marcas.filter((m) => m.atual).map((m) => ({ codigo: m.codigo, marca: m.atual! })) },
        respostas: { create: respostas.map(([chave, r]) => ({ chave, marcado: r.marcado, opcoes: r.opcoes })) },
      },
    });
  }
  return { escola, turmaAtual: atual, turmaAnterior: anterior };
}

if (process.argv[1]?.endsWith("seed.ts")) {
  semear()
    .then(({ turmaAtual }) => console.info(`Seed concluído. Turma atual: ${turmaAtual.id}`))
    .finally(() => db.$disconnect());
}
