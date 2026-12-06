// Textos fixos do relatório. A coordenação pode editá-los (tabela TextoPadrao);
// estes são os valores iniciais. Marcadores: {nome}, {ele}, {Ele}, {da_aluno}, {exposto}… (ver domain/genero.ts).

export const TEXTOS_PADRAO: Record<string, string> = {
  saudacao: "Prezados responsáveis,",
  abertura: [
    "Os teachers falam em inglês entre eles durante a aula, e as crianças também se relacionam com o inglês por meio dos filmes, vídeos, atividades e livros que incluímos nas aulas.",
    "No entanto, quanto mais atenção a criança presta, mais vai entender. E isso é individual!",
    "Todas as crianças estão tendo uma vivência com o inglês, mas nem todas tirarão o mesmo proveito. Umas falarão mais cedo que outras, e nem todas terão tido a mesma quantidade de contato com o idioma.",
  ].join("\n\n"),
  "bncc.sintese":
    "Baseamos as nossas estratégias e as nossas análises nos critérios estabelecidos pela BNCC. Com a síntese dos direitos de aprendizagem e desenvolvimento, dos campos de experiência e das características pessoais {da_aluno}, vamos ao relato do período em que {ele} esteve conosco.",
  "fecho.azul":
    "Todo o módulo azul tem foco na compreensão dos nomes dos objetos, de suas características e de pequenos comandos em relação a eles. {nome} está {exposto} ao idioma com todas as suas estruturas, e seguiremos alimentando essa base com muita brincadeira e repetição.",
  "fecho.verde":
    "No módulo verde, os adjetivos e os verbos passam a ser mais bem absorvidos, o que permite explorar múltiplos comandos em sequência. {nome} está {exposto} ao idioma com todas as suas estruturas, e seguiremos buscando as melhores maneiras de manter o interesse e a vontade de interagir em inglês.",
  "fecho.vermelho":
    "No módulo vermelho, o simple present e o present continuous aparecem em todas as suas formas, com a presença dos auxiliares \"do\" e \"does\". A expectativa é que {nome} use essas estruturas com cada vez mais autonomia, {acompanhado} de perto pelos teachers.",
  "fecho.completo": "{nome} concluiu a jornada completa da TLW, do Berçário 2 ao Pré 2. Parabéns pela caminhada!",
  // A confirmar com o Daniel: quem assina o relatório (hoje aparece "Gabriela Catão") e o certificado.
  "assinatura.coordenacao": "Daniel Adour",
};

export const NOMES_TEXTOS: Record<string, string> = {
  saudacao: "Saudação da Avaliação Geral",
  abertura: "Abertura da Avaliação Geral",
  "bncc.sintese": "Síntese antes das tabelas da BNCC",
  "fecho.azul": "Fecho do módulo azul (100 a 300 horas)",
  "fecho.verde": "Fecho do módulo verde (400 a 600 horas)",
  "fecho.vermelho": "Fecho do módulo vermelho (700 a 900 horas)",
  "fecho.completo": "Fecho de quem concluiu as 1.000 horas",
  "assinatura.coordenacao": "Assinatura da TLW no relatório e no certificado",
};
