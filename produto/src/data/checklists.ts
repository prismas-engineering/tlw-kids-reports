// Checklists do Kids Report, transcritos do modelo atual da TLW.
// Cada item é marcado ("sim") e pode ter opções: várias (multi) ou uma só (unica).

export type GrupoOpcoes = { rotulo?: string; tipo: "multi" | "unica"; opcoes: string[] };
export type ItemChecklist = { id: string; texto: string; grupos?: GrupoOpcoes[] };
export type Checklist = { id: string; nome: string; curto: string; itens: ItemChecklist[] };

export const CHECKLISTS: Checklist[] = [
  {
    id: "caracteristicas",
    nome: "Características pessoais",
    curto: "Características",
    itens: [
      {
        id: "perfil",
        texto: "Perfil observado no semestre",
        grupos: [
          {
            tipo: "multi",
            opcoes: [
              "Curioso", "Calmo", "Atento", "Ativo", "Tímido", "Observador", "Tagarela",
              "Pede o que quer", "Independente", "Brinca sozinho", "Brinca em grupo",
              "Aceita contrariedade", "Tem vontade de se expressar",
            ],
          },
        ],
      },
      { id: "interesse", texto: "Apresenta interesse pelo idioma através de observação e participação" },
      { id: "tempo", texto: "O tempo de interesse dispensado à atividade é compatível com a idade" },
      {
        id: "acata",
        texto: "Acata as atividades propostas",
        grupos: [
          { rotulo: "Frequência", tipo: "unica", opcoes: ["Sempre", "Às vezes", "Nunca"] },
          { rotulo: "Ritmo", tipo: "unica", opcoes: ["Rapidamente", "Lentamente"] },
          { rotulo: "Atitude", tipo: "unica", opcoes: ["Com interesse", "Contrariamente"] },
          { tipo: "multi", opcoes: ["Produz material"] },
        ],
      },
      {
        id: "gosta",
        texto: "Atividades que mais gosta",
        grupos: [
          {
            tipo: "multi",
            opcoes: [
              "Brincadeiras", "Jogos", "Recorte e colagem", "Colorização", "Uso de texturas",
              "Desenhos", "Vídeos", "Criatividade e imaginação",
            ],
          },
        ],
      },
      { id: "brinca-ingles", texto: "Participa das brincadeiras em inglês com os amigos" },
      {
        id: "harmonia",
        texto: "Interage com a turma em harmonia",
        grupos: [{ tipo: "unica", opcoes: ["Sempre", "A maioria das vezes", "Às vezes", "Nunca", "Não interage"] }],
      },
      { id: "novas-palavras", texto: "Busca novas palavras" },
    ],
  },
  {
    id: "idioma",
    nome: "Quanto ao entendimento do idioma",
    curto: "Idioma",
    itens: [
      { id: "entende-gestos", texto: "Demonstra entendimento do que ouve com expressões faciais, gestos e sons" },
      { id: "ouvido", texto: "Tem ouvido aberto (reconhece alterações nos fonemas e em seus significados)" },
      { id: "mudancas", texto: "Tem consciência das mudanças nas atividades propostas pelo que ouve" },
      { id: "fonemas", texto: "Associa fonemas às palavras e a objetos" },
      {
        id: "vocabulario",
        texto: "Vocabulário",
        grupos: [
          { tipo: "multi", opcoes: ["Substantivos comuns", "Adjetivos", "Ações", "Comandos básicos", "Comandos múltiplos"] },
          { rotulo: "Rotinas", tipo: "multi", opcoes: ["Sem repetição", "Sem gestual"] },
        ],
      },
      { id: "tempos", texto: "Percebe o simple present e o present continuous" },
      {
        id: "rotinas",
        texto: "Reconhece rotinas",
        grupos: [
          {
            tipo: "multi",
            opcoes: [
              "Sala de aula", "Chegada e saída", "Banheiro", "Alimentação", "Atividades",
              "Início de aula", "Encerramento de aula", "Inside classes", "Outside classes", "Cumprimentos",
            ],
          },
        ],
      },
      {
        id: "percebe",
        texto: "Percebe",
        grupos: [{ tipo: "multi", opcoes: ["What", "Where", "Who", "When", "How", "Here", "There", "This", "That"] }],
      },
    ],
  },
  {
    id: "sonora",
    nome: "Quanto à produção sonora",
    curto: "Produção sonora",
    itens: [
      { id: "novos-sons", texto: "Entende que os novos sons representam palavras conhecidas" },
      { id: "resistencia", texto: "Resistência (consciente ou subconsciente) em produzir novos sons" },
      { id: "vontade", texto: "Tem vontade de se expressar" },
      { id: "imita", texto: "Imita o que ouve" },
      { id: "espontaneo", texto: "Reproduz espontaneamente o que sabe" },
      { id: "foneticos", texto: "Interage com os exercícios fonéticos" },
      { id: "usa", texto: "Usa o que aprende" },
      { id: "pronuncia", texto: "Busca a melhor pronúncia" },
    ],
  },
];
