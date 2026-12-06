// Geometria do gráfico da página 2 (eixo x = ponto da jornada, 0 a 10; eixo y = horas, 0 a 1.000).
// Vermelho: método TLW completo. Verde: jornada do aluno (sólido até agora, listrado até o fim do Pré 2).
// Azul: aproveitamento acumulado, somando 100 h × % de cada semestre.

export type Ponto = [x: number, horas: number];

export type CurvasGrafico = {
  metodo: Ponto[];
  jornada: Ponto[];
  projecao: Ponto[] | null;
  aproveitamento: Ponto[];
  horasAproveitadas: number;
  pontoAtual: number;
};

export function curvasDoGrafico(args: { pontoAtual: number; horas: number; aproveitamentos: number[] }): CurvasGrafico {
  const { pontoAtual: n, horas } = args;
  const e = n - horas / 100;
  if (e < 0 || n > 10) throw new Error("Jornada inconsistente: o aluno teria começado antes do Berçário 2.");
  if (args.aproveitamentos.length !== horas / 100) throw new Error("É preciso um aproveitamento por semestre concluído.");
  const faixa = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

  let acumulado = 0;
  const aproveitamento: Ponto[] = [[e, 0]];
  args.aproveitamentos.forEach((p, k) => {
    acumulado += Math.max(0, Math.min(100, p));
    aproveitamento.push([e + k + 1, acumulado]);
  });

  return {
    metodo: faixa(0, 10).map((i) => [i, 100 * i]),
    jornada: faixa(e, n).map((i) => [i, 100 * (i - e)]),
    projecao: n < 10 ? faixa(n, 10).map((i) => [i, 100 * (i - e)]) : null,
    aproveitamento,
    horasAproveitadas: Math.round(acumulado),
    pontoAtual: n,
  };
}

/**
 * Recebe um valor por semestre concluído, do primeiro ao atual (null = sem registro, ex.: antes do sistema)
 * e preenche os que faltam com a média dos registrados; sem nenhum registro, 0.
 */
export function aproveitamentosDaJornada(alinhados: (number | null)[]): { valores: number[]; estimados: number } {
  const conhecidos = alinhados.filter((v): v is number => v !== null);
  const media = conhecidos.length ? Math.round(conhecidos.reduce((a, b) => a + b, 0) / conhecidos.length) : 0;
  return { valores: alinhados.map((v) => v ?? media), estimados: alinhados.length - conhecidos.length };
}
