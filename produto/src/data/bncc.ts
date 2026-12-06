// Catálogo da BNCC usado nas fichas e nos relatórios.
// Objetivos de aprendizagem: texto público da BNCC. "Proporcionar": coluna da TLW, por campo de experiência.
// Fonte: planilha da TLW de crianças pequenas (4 a 5a11m). Na planilha os códigos estão rotulados EI02;
// as descrições são as oficiais de EI03, então usamos EI03.

export type FaixaBncc = "EI01" | "EI02" | "EI03";
export type ItemBncc = { codigo: string; descricao: string };
export type CampoBncc = { sigla: string; nome: string; proporcionar: string[]; itens: ItemBncc[] };

const EI03: CampoBncc[] = [
  {
    "sigla": "EO",
    "nome": "O eu, o outro e o nós",
    "proporcionar": [
      "Reconhecer a sua identidade (I am)",
      "Reconhecer suas necessidades (I need)",
      "Reconhece suas vontades (I want)",
      "Reconhece suas posses (I have)",
      "Reconhece suas ações (I do)",
      "Identificar e orientar o corpo ou objetos no espaço, fazendo relação de localização: dentro, fora, em cima, embaixo, ao lado, no alto.",
      "Atender a comandos e brincadeiras de movimento.",
      "Pesquisar, comparar objetos e identificar características e diferenças."
    ],
    "itens": [
      {
        "codigo": "EI03EO01",
        "descricao": "Demonstrar empatia pelos outros, percebendo que as pessoas têm diferentes sentimentos, necessidades e maneiras de pensar e agir."
      },
      {
        "codigo": "EI03EO02",
        "descricao": "Agir de maneira independente, com confiança em suas capacidades, reconhecendo suas conquistas e limitações."
      },
      {
        "codigo": "EI03EO03",
        "descricao": "Ampliar as relações interpessoais, desenvolvendo atitudes de participação e cooperação."
      },
      {
        "codigo": "EI03EO04",
        "descricao": "Comunicar suas ideias e sentimentos a pessoas e grupos diversos."
      },
      {
        "codigo": "EI03EO05",
        "descricao": "Demonstrar valorização das características de seu corpo e respeitar as características dos outros (crianças e adultos) com os quais convive."
      },
      {
        "codigo": "EI03EO06",
        "descricao": "Manifestar interesse e respeito por diferentes culturas e modos de vida."
      },
      {
        "codigo": "EI03EO07",
        "descricao": "Usar estratégias pautadas no respeito mútuo para lidar com conflitos nas interações com crianças e adultos."
      }
    ]
  },
  {
    "sigla": "CG",
    "nome": "Corpo, gestos e movimentos",
    "proporcionar": [
      "Tato: mexer, amassar, alisar, apertar, modelar, espremer, picar, juntar etc. (massas, argila, espuma, tintas, terra, areia, agua colorida, materiais inusitados e naturais.",
      "Olfato: Cheirar, reconhecer, (ervas, frutas, elementos da natureza, terra etc.)",
      "Paladar: Lamber, comer, chupar.",
      "Visão: Conhecer e identificar cores e formas nos masteriais naturais e nos objetos cotidianos."
    ],
    "itens": [
      {
        "codigo": "EI03CG01",
        "descricao": "Criar com o corpo formas diversificadas de expressão de sentimentos, sensações e emoções, tanto nas situações do cotidiano quanto em brincadeiras, dança, teatro, música."
      },
      {
        "codigo": "EI03CG02",
        "descricao": "Demonstrar controle e adequação do uso de seu corpo em brincadeiras e jogos, escuta e reconto de histórias, atividades artísticas, entre outras possibilidades."
      },
      {
        "codigo": "EI03CG03",
        "descricao": "Criar movimentos, gestos, olhares e mímicas em brincadeiras, jogos e atividades artísticas como dança, teatro e música."
      },
      {
        "codigo": "EI03CG04",
        "descricao": "Adotar hábitos de autocuidado relacionados a higiene, alimentação, conforto e aparência."
      },
      {
        "codigo": "EI03CG05",
        "descricao": "Coordenar suas habilidades manuais no atendimento adequado a seus interesses e necessidades em situações diversas."
      }
    ]
  },
  {
    "sigla": "TS",
    "nome": "Traços, sons, cores e formas",
    "proporcionar": [
      "Pesquisa, compara objetos e identifica características e diferenças.",
      "Explora as noções de quantidade: muito, pouco, mais e menos."
    ],
    "itens": [
      {
        "codigo": "EI03TS01",
        "descricao": "Utilizar sons produzidos por materiais, objetos e instrumentos musicais durante brincadeiras de faz de conta, encenações, criações musicais, festas."
      },
      {
        "codigo": "EI03TS02",
        "descricao": "Expressar-se livremente por meio de desenho, pintura, colagem, dobradura e escultura, criando produções bidimensionais e tridimensionais."
      },
      {
        "codigo": "EI03TS03",
        "descricao": "Reconhecer as qualidades do som (intensidade, duração, altura e timbre), utilizando-as em suas produções sonoras e ao ouvir músicas e sons."
      }
    ]
  },
  {
    "sigla": "EF",
    "nome": "Escuta, fala, pensamento e imaginação",
    "proporcionar": [
      "Expressar-se com orações simples procurando comunicar pensamentos, desejos, sentimentos, necessidades e opiniões.",
      "Brincar de conversar sobre assuntos interessantes como fatos, objetos e situações ocorridas.",
      "Ouvir e ser ouvido. Fazer comentários.",
      "Criar e contar as próprias histórias em diversas situações: lendo os livros já conhecidos, brincando com bonecos, personagens e objetos.",
      "Expressar fatos e ideias com ordenação: começo, meio e fim."
    ],
    "itens": [
      {
        "codigo": "EI03EF01",
        "descricao": "Expressar ideias, desejos e sentimentos sobre suas vivências, por meio da linguagem oral e escrita (escrita espontânea), de fotos, desenhos e outras formas de expressão."
      },
      {
        "codigo": "EI03EF02",
        "descricao": "Inventar brincadeiras cantadas, poemas e canções, criando rimas, aliterações e ritmos."
      },
      {
        "codigo": "EI03EF03",
        "descricao": "Escolher e folhear livros, procurando orientar-se por temas e ilustrações e tentando identificar palavras conhecidas."
      },
      {
        "codigo": "EI03EF04",
        "descricao": "Recontar histórias ouvidas e planejar coletivamente roteiros de vídeos e de encenações, definindo os contextos, os personagens, a estrutura da história."
      },
      {
        "codigo": "EI03EF05",
        "descricao": "Recontar histórias ouvidas para produção de reconto escrito, tendo o professor como escriba."
      },
      {
        "codigo": "EI03EF06",
        "descricao": "Produzir suas próprias histórias orais e escritas (escrita espontânea), em situações com função social significativa."
      },
      {
        "codigo": "EI03EF07",
        "descricao": "Levantar hipóteses sobre gêneros textuais veiculados em portadores conhecidos, recorrendo a estratégias de observação gráfica e/ou de leitura."
      },
      {
        "codigo": "EI03EF08",
        "descricao": "Selecionar livros e textos de gêneros conhecidos para a leitura de um adulto e/ou para sua própria leitura (partindo de seu repertório sobre esses textos, como a recuperação pela memória, pela leitura das ilustrações etc."
      },
      {
        "codigo": "EI03EF09",
        "descricao": "Levantar hipóteses em relação à linguagem escrita, realizando registros de palavras e textos, por meio de escrita espontânea."
      }
    ]
  },
  {
    "sigla": "ET",
    "nome": "Espaços, tempos, quantidades, relações e transformações",
    "proporcionar": [
      "Pesquisar, comparar objetos e identificar características e diferenças.",
      "Explorar as noções de quantidade: muito, pouco, mais e menos.",
      "Organizar objetos seguindo critérios: cor, forma, tamanho, material e uso e etc.",
      "Analisar situações-problema significativas, presentes no cotidiano e nas brincadeiras, levantando hipoteses e pesquisando informações criando e testando soluções, individualmente, em grupo, com e sem a mediação do adulto.",
      "Vivenciar e desenvolver noções de tempo: agora, depois, antes, amanhã, ontem, hoje, depressa, devagar, lento, rápido."
    ],
    "itens": [
      {
        "codigo": "EI03ET01",
        "descricao": "Estabelecer relações de comparação entre objetos, observando suas propriedades."
      },
      {
        "codigo": "EI03ET02",
        "descricao": "Observar e descrever mudanças em diferentes materiais, resultantes de ações sobre eles, em experimentos envolvendo fenômenos naturais e artificiais."
      },
      {
        "codigo": "EI03ET03",
        "descricao": "Identificar e selecionar fontes de informações, para responder a questões sobre a natureza, seus fenômenos, sua conservação."
      },
      {
        "codigo": "EI03ET04",
        "descricao": "Registrar observações, manipulações e medidas, usando múltiplas linguagens (desenho, registro por números ou escrita espontânea), em diferentes suportes."
      },
      {
        "codigo": "EI03ET05",
        "descricao": "Classificar objetos e figuras de acordo com suas semelhanças e diferenças."
      },
      {
        "codigo": "EI03ET06",
        "descricao": "Relatar fatos importantes sobre seu nascimento e desenvolvimento, a história dos seus familiares e da sua comunidade."
      },
      {
        "codigo": "EI03ET07",
        "descricao": "Relacionar números às suas respectivas quantidades e identificar o antes, o depois e o entre em uma sequência."
      },
      {
        "codigo": "EI03ET08",
        "descricao": "Expressar medidas (peso, altura etc.), construindo gráficos básicos."
      }
    ]
  }
];

/** Faixas já cadastradas. As de bebês (EI01) e crianças bem pequenas (EI02) ainda faltam. */
export const CATALOGO_BNCC: Partial<Record<FaixaBncc, CampoBncc[]>> = { EI03 };

export function camposDaFaixa(faixa: FaixaBncc): CampoBncc[] {
  const campos = CATALOGO_BNCC[faixa];
  if (!campos) throw new Error(`A tabela BNCC da faixa ${faixa} ainda não foi cadastrada.`);
  return campos;
}

export function codigosDaFaixa(faixa: FaixaBncc): string[] {
  return camposDaFaixa(faixa).flatMap((c) => c.itens.map((i) => i.codigo));
}

/** Compatibilidade com o protótipo: campos de crianças pequenas. */
export const CAMPOS_BNCC = EI03;
