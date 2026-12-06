// Textos do protótipo: a abertura e o fecho são os textos padrão da TLW;
// os parágrafos do meio simulam o rascunho da IA. Tudo com dados fictícios.

import type { Aluno } from "./turma-exemplo";
import { familiaDoModulo, moduloDeHoras } from "@/domain/modulo";

export const SAUDACAO = "Prezados responsáveis,";

export const ABERTURA = [
  "Os teachers falam em inglês entre eles durante a aula, e as crianças também se relacionam com o inglês por meio dos filmes, vídeos, atividades e livros que incluímos nas aulas.",
  "No entanto, quanto mais atenção a criança presta, mais vai entender. E isso é individual!",
  "Todas as crianças estão tendo uma vivência com o inglês, mas nem todas tirarão o mesmo proveito. Umas falarão mais cedo que outras, e nem todas terão tido a mesma quantidade de contato com o idioma.",
];

const FECHOS: Record<string, (apelido: string, m: boolean) => string> = {
  azul: (n, m) =>
    `Todo o módulo azul tem foco na compreensão dos nomes dos objetos, de suas características e de pequenos comandos em relação a eles. ${n} está ${m ? "exposto" : "exposta"} ao idioma com todas as suas estruturas, e seguiremos alimentando essa base com muita brincadeira e repetição.`,
  verde: (n, m) =>
    `No módulo verde, os adjetivos e os verbos passam a ser mais bem absorvidos, o que permite explorar múltiplos comandos em sequência. ${n} está ${m ? "exposto" : "exposta"} ao idioma com todas as suas estruturas, e seguiremos buscando as melhores maneiras de manter o interesse e a vontade de interagir em inglês.`,
  vermelho: (n, m) =>
    `No módulo vermelho, o simple present e o present continuous aparecem em todas as suas formas, com a presença dos auxiliares "do" e "does". A expectativa é que ${n} use essas estruturas com cada vez mais autonomia, ${m ? "acompanhado" : "acompanhada"} de perto pelos teachers.`,
  completo: (n) => `${n} concluiu a jornada completa da TLW. Parabéns pela caminhada!`,
};

export function fechoDoModulo(aluno: Aluno): string {
  return FECHOS[familiaDoModulo(moduloDeHoras(aluno.horas))](aluno.apelido, aluno.genero === "M");
}

export type Paragrafo = { id: string; texto: string };

/** Rascunho simulado. O do Lucas tem um erro de gênero proposital, para mostrar a conferência. */
export function rascunhoSimulado(aluno: Aluno): Paragrafo[] {
  if (aluno.id === "lucas") {
    return [
      { id: "p1", texto: "Neste semestre, Lucas ficou muito mais participativo. Desde que passou a ajudar a distribuir os materiais, ele chega à roda animado e se oferece para as tarefas da rotina, o que fortaleceu seu vínculo com os colegas e com os teachers." },
      { id: "p2", texto: "As músicas com movimento são as suas preferidas, principalmente \"Head, shoulders, knees and toes\". Nesses momentos, Lucas associa com facilidade as palavras às partes do corpo e aos comandos, e já repete sozinho trechos inteiros das canções." },
      { id: "p3", texto: "Lucas já usa expressões do dia a dia de forma espontânea, como \"Can I go to the bathroom, please?\", sem precisar de ajuda. Nas histórias mais longas, ainda se mostra pouco atenta à narrativa, e por isso temos alternado histórias curtas, com gestos e imagens, para manter seu foco." },
      { id: "p4", texto: "Seguiremos incentivando Lucas a ampliar seu vocabulário e a usar o que já sabe em novas situações, sempre com o apoio e o carinho que fazem dele um aluno tão querido pela turma." },
    ];
  }
  const m = aluno.genero === "M";
  const n = aluno.apelido;
  return [
    { id: "p1", texto: `Neste semestre, ${n} mostrou-se ${m ? "participativo" : "participativa"} nas aulas, interagindo com os teachers e com os colegas e acompanhando bem a rotina em inglês.` },
    { id: "p2", texto: aluno.notas[0] ? `Um destaque do período: ${aluno.notas[0].charAt(0).toLowerCase()}${aluno.notas[0].slice(1)}` : `${n} participa das brincadeiras em inglês e compreende os comandos da rotina com segurança.` },
    { id: "p3", texto: `Seguiremos incentivando ${n} a usar o que já sabe em novas situações, ampliando o vocabulário e a confiança para se expressar.` },
  ];
}
