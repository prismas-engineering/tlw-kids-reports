import { notFound } from "next/navigation";
import CabecalhoAluno from "@/components/CabecalhoAluno";
import { exigirUsuario } from "@/server/sessao";
import { carregarAvaliacao, contextoChecagem } from "@/server/avaliacao";
import { db } from "@/server/db";
import { iaAtiva } from "@/server/ia";
import Revisao from "./Revisao";

export default async function AvaliacaoPage({ params }: { params: Promise<{ turmaId: string; matriculaId: string }> }) {
  const { turmaId, matriculaId } = await params;
  const usuario = await exigirUsuario();
  const dados = await carregarAvaliacao(usuario, matriculaId);
  if (!dados || dados.matricula.turmaId !== turmaId) notFound();
  const { matricula, navegacao, textos, progresso } = dados;

  // Próximo aluno da turma com avaliação ainda não aprovada.
  const proximos = await db.matricula.findMany({
    where: { turmaId, avaliacaoStatus: { not: "APROVADA" }, id: { not: matriculaId } },
    select: { id: true, aluno: { select: { apelido: true, nome: true } }, fichaConcluidaEm: true },
    orderBy: { aluno: { nome: "asc" } },
  });
  const depois = proximos.find((p) => p.aluno.nome > matricula.aluno.nome) ?? proximos[0] ?? null;

  const contagem = { C: 0, D: 0, I: 0 };
  for (const m of Object.values(dados.marcacoes)) contagem[m]++;

  return (
    <main className="page">
      <CabecalhoAluno
        etapa="avaliacao"
        dados={{
          turmaId, turmaNome: matricula.turma.nome, matriculaId, nome: matricula.aluno.nome,
          genero: matricula.aluno.genero, horas: matricula.horas, navegacao,
        }}
      />
      <Revisao
        matriculaId={matriculaId}
        turmaId={turmaId}
        apelido={matricula.aluno.apelido}
        genero={matricula.aluno.genero}
        fichaPronta={progresso.completa}
        faltam={progresso.faltam}
        statusInicial={matricula.avaliacaoStatus}
        paragrafosIniciais={matricula.avaliacaoParagrafos}
        textos={textos}
        iaAtiva={iaAtiva()}
        assinatura={matricula.turma.teacher?.assinatura ?? matricula.turma.teacher?.nome ?? "Teacher"}
        contexto={contextoChecagem(dados, textos.familia)}
        contagem={contagem}
        notas={matricula.notas}
        proximo={depois ? { id: depois.id, apelido: depois.aluno.apelido, fichaPronta: Boolean(depois.fichaConcluidaEm) } : null}
      />
    </main>
  );
}
