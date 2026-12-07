// "Primeiros passos" da coordenação: o que falta para o sistema estar pronto para o próximo semestre.
// Cada passo se marca sozinho a partir do estado do banco.

export type Periodo = { ano: number; semestre: 1 | 2 };

/** O semestre que vem a seguir: em dezembro, o 1º do ano seguinte; de janeiro a junho, o 1º; de julho a novembro, o 2º. */
export function proximoPeriodo(hoje: Date): Periodo {
  const mes = hoje.getMonth() + 1;
  if (mes === 12) return { ano: hoje.getFullYear() + 1, semestre: 1 };
  return { ano: hoje.getFullYear(), semestre: mes <= 6 ? 1 : 2 };
}

export type EstadoEscola = {
  alunosSemGenero: number;
  turmasAConfirmar: { id: string; nome: string }[];
  teachersAtivas: number;
  textosRevisados: boolean;
  turmaDoProximo: { id: string; nome: string; alunos: number; temTeacher: boolean } | null;
  proximo: Periodo;
};

export type Passo = { id: string; titulo: string; detalhe: string; feito: boolean; acao: { rotulo: string; href: string } };

export function primeirosPassos(e: EstadoEscola): Passo[] {
  const periodo = `${e.proximo.semestre}º semestre de ${e.proximo.ano}`;
  const t = e.turmaDoProximo;
  const confirmar = e.turmasAConfirmar[0];
  return [
    {
      id: "genero",
      titulo: "Completar o gênero dos alunos",
      detalhe: e.alunosSemGenero
        ? `${e.alunosSemGenero} ${e.alunosSemGenero === 1 ? "aluno ainda está" : "alunos ainda estão"} sem gênero. Ele define a concordância do texto (o aluno / a aluna).`
        : "Todos os alunos têm gênero informado.",
      feito: e.alunosSemGenero === 0,
      acao: { rotulo: "Abrir alunos", href: "/coordenacao/alunos" },
    },
    {
      id: "serie",
      titulo: "Confirmar a série das turmas importadas",
      detalhe: confirmar
        ? `A turma "${confirmar.nome}" veio dos relatórios antigos sem a série confirmada. Ajuste a série e tire "(série a confirmar)" do nome.`
        : "Todas as turmas têm a série confirmada.",
      feito: !confirmar,
      acao: { rotulo: "Corrigir a turma", href: confirmar ? `/coordenacao/turmas/${confirmar.id}` : "/coordenacao" },
    },
    {
      id: "teachers",
      titulo: "Cadastrar as teachers",
      detalhe: e.teachersAtivas
        ? `${e.teachersAtivas} ${e.teachersAtivas === 1 ? "teacher cadastrada" : "teachers cadastradas"}.`
        : "Cada teacher entra com o próprio e-mail e vê só as turmas dela.",
      feito: e.teachersAtivas > 0,
      acao: { rotulo: "Cadastrar teacher", href: "/coordenacao/usuarios" },
    },
    {
      id: "textos",
      titulo: "Revisar os textos padrão e a assinatura",
      detalhe: "Abertura e fechos da Avaliação Geral, nomes dos módulos e quem assina o relatório e o certificado.",
      feito: e.textosRevisados,
      acao: { rotulo: "Revisar textos", href: "/coordenacao/textos" },
    },
    {
      id: "turma",
      titulo: `Criar a turma do ${periodo}`,
      detalhe: t ? `Turma ${t.nome} criada.` : "Comece pela turma do piloto.",
      feito: Boolean(t),
      acao: { rotulo: "Nova turma", href: "/coordenacao/turmas/nova" },
    },
    {
      id: "alunos",
      titulo: "Importar os alunos da turma",
      detalhe: t?.alunos ? `${t.alunos} ${t.alunos === 1 ? "aluno" : "alunos"} na turma ${t.nome}.` : "Cole as linhas da planilha: nome, apelido, gênero e horas.",
      feito: Boolean(t?.alunos),
      acao: { rotulo: "Importar alunos", href: t ? `/coordenacao/turmas/${t.id}` : "/coordenacao/turmas/nova" },
    },
    {
      id: "teacher-turma",
      titulo: "Definir a teacher da turma",
      detalhe: t?.temTeacher ? "A teacher já vê a turma quando entra." : "É ela quem vai preencher as fichas.",
      feito: Boolean(t?.temTeacher),
      acao: { rotulo: "Definir teacher", href: t ? `/coordenacao/turmas/${t.id}` : "/coordenacao/turmas/nova" },
    },
  ];
}
