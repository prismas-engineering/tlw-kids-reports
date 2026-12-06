// Desenha o gráfico da jornada em SVG (vetorial no PDF). Mesmo visual do protótipo validado.

import type { CurvasGrafico, Ponto } from "@/domain/grafico";

const SERIES = ["Berçário 2", "Maternal 1", "Maternal 2", "Pré 1", "Pré 2"];
const W = 658, H = 340, L = 52, R = 16, T = 16, B = 46;
const w = W - L - R, h = H - T - B;
const x = (i: number) => L + (w * i) / 10;
const y = (v: number) => T + h * (1 - v / 1000);
const fonte = `font-family="Barlow Condensed, sans-serif"`;

function area(pontos: Ponto[], preenchimento: string, extra = ""): string {
  const d = [`M${x(pontos[0][0])},${y(0)}`, ...pontos.map(([i, v]) => `L${x(i)},${y(v)}`), `L${x(pontos.at(-1)![0])},${y(0)}Z`].join(" ");
  return `<path d="${d}" fill="${preenchimento}" ${extra}/>`;
}

export function graficoSvg(c: CurvasGrafico, rotuloAtual: string, horas: number): string {
  const partes: string[] = [];
  SERIES.forEach((nome, k) => {
    if (k % 2 === 0) partes.push(`<rect x="${x(2 * k)}" y="${T}" width="${w / 5}" height="${h}" fill="#f4f2ec"/>`);
    partes.push(`<text x="${x(2 * k + 1)}" y="${H - 26}" text-anchor="middle" font-size="13" font-weight="500" fill="#444" ${fonte}>${nome}</text>`);
  });
  for (let v = 0; v <= 1000; v += 200) {
    partes.push(`<line x1="${L}" y1="${y(v)}" x2="${W - R}" y2="${y(v)}" stroke="#d9d6cc" stroke-width=".7"/>`);
    partes.push(`<text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#666" ${fonte}>${v}</text>`);
  }
  partes.push(`<text transform="translate(14 ${T + h / 2}) rotate(-90)" text-anchor="middle" font-size="12" fill="#555" ${fonte}>Horas de imersão</text>`);

  partes.push(area(c.metodo, "#d41b22", `fill-opacity=".9"`));
  if (c.projecao) partes.push(area(c.projecao, "url(#listras)"));
  partes.push(area(c.jornada, "#3f9a46"));
  partes.push(area(c.aproveitamento, "#4a7cc0"));

  const n = c.pontoAtual;
  partes.push(`<line x1="${x(n)}" y1="${T - 2}" x2="${x(n)}" y2="${y(0)}" stroke="#333" stroke-dasharray="3 3"/>`);
  const ancora = n >= 9 ? "end" : "middle";
  const lx = n >= 9 ? x(n) - 5 : x(n);
  partes.push(
    `<text x="${lx}" y="${T + 11}" text-anchor="${ancora}" font-size="12" font-weight="600" fill="#333" stroke="#fff" stroke-width="4" paint-order="stroke" ${fonte}>${rotuloAtual}</text>`,
  );
  for (const [v, cor] of [[horas, "#1c6b2c"], [c.horasAproveitadas, "#2f5f98"]] as const) {
    partes.push(`<circle cx="${x(n)}" cy="${y(v)}" r="4" fill="#fff" stroke="${cor}" stroke-width="2"/>`);
  }
  partes.push(`<line x1="${L}" y1="${y(0)}" x2="${W - R}" y2="${y(0)}" stroke="#888"/>`);
  partes.push(`<text x="${L + w / 2}" y="${H - 6}" text-anchor="middle" font-size="12" fill="#555" ${fonte}>Jornada na Educação Infantil (18 meses aos 6 anos)</text>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs><pattern id="listras" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#bfe3c2"/><path d="M0,8 L8,0 M-2,2 L2,-2 M6,10 L10,6" stroke="#3f9a46" stroke-width="1.3"/></pattern></defs>
${partes.join("\n")}
</svg>`;
}
