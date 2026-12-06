import { notFound } from "next/navigation";
import CabecalhoAluno from "@/components/CabecalhoAluno";
import { exigirUsuario } from "@/server/sessao";
import { carregarFicha } from "@/server/dados";
import { camposDaFaixa, CATALOGO_BNCC } from "@/data/bncc";
import Ficha from "./Ficha";

export default async function FichaPage({ params }: { params: Promise<{ turmaId: string; matriculaId: string }> }) {
  const { turmaId, matriculaId } = await params;
  const usuario = await exigirUsuario();
  const dados = await carregarFicha(usuario, matriculaId);
  if (!dados || dados.matricula.turmaId !== turmaId) notFound();
  const { matricula, navegacao, faixa } = dados;

  return (
    <main className="page">
      <CabecalhoAluno
        etapa="ficha"
        dados={{
          turmaId, turmaNome: matricula.turma.nome, matriculaId, nome: matricula.aluno.nome,
          genero: matricula.aluno.genero, horas: matricula.horas, navegacao,
        }}
      />
      {CATALOGO_BNCC[faixa] ? (
        <Ficha
          matriculaId={matriculaId}
          turmaId={turmaId}
          faixa={faixa}
          campos={camposDaFaixa(faixa)}
          marcacoesIniciais={dados.marcacoes}
          anteriores={dados.marcacoesAnteriores}
          temAnterior={dados.temSemestreAnterior}
          semestreAnterior={matricula.turma.semestre === 2 ? "1º semestre" : "semestre anterior"}
          respostasIniciais={dados.respostas}
          notasIniciais={matricula.notas}
          aproveitamentoInicial={matricula.aproveitamento}
          proximo={navegacao.proximo}
          avaliacaoAprovada={matricula.avaliacaoStatus === "APROVADA"}
        />
      ) : (
        <div className="card" style={{ padding: 24 }}>
          A tabela da BNCC desta faixa etária ({faixa}) ainda não foi cadastrada. Fale com a coordenação.
        </div>
      )}
    </main>
  );
}
