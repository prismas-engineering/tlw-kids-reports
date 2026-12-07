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
  const { matricula, navegacao } = dados;
  const cabecalho = {
    turmaId, turmaNome: matricula.turma.nome, matriculaId, nome: matricula.aluno.nome,
    genero: matricula.aluno.genero, horas: matricula.horas, navegacao,
  };
  if (dados.semGenero) {
    return (
      <main className="page">
        <CabecalhoAluno etapa="avaliacao" dados={cabecalho} />
        <div className="card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
          <h2 style={{ fontSize: 18 }}>Falta informar o gênero de {matricula.aluno.apelido}</h2>
          <p className="muted" style={{ margin: 0 }}>
            O gênero define a concordância do texto (o aluno / a aluna) e é conferido antes da aprovação.
          </p>
          {usuario.papel === "COORDENACAO" ? (
            <a className="btn btn--primary" href="/coordenacao/alunos">Informar em Coordenação → Alunos</a>
          ) : (
            <p style={{ margin: 0 }}>Peça à coordenação para completar o cadastro do aluno.</p>
          )}
        </div>
      </main>
    );
  }
  const { textos, progresso } = dados;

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
      <CabecalhoAluno etapa="avaliacao" dados={cabecalho} />
      <Revisao
        matriculaId={matriculaId}
        turmaId={turmaId}
        apelido={matricula.aluno.apelido}
        genero={dados.genero}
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
