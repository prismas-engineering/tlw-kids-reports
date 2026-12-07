import "server-only";
import { CHECKLISTS, type Checklist } from "@/data/checklists";
import { CAMPOS_EXPERIENCIA_TEXTO, DIREITOS_APRENDIZAGEM } from "@/data/textos-bncc";
import { asset, cssFontes } from "./assets";
import { graficoSvg } from "./graficoSvg";
import type { DadosRelatorio } from "./dados";

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Tom da faixa da capa (claro, médio, escuro) e cores do certificado (por família).
const TOM: Record<number, string> = {
  1: "#a9c6e6", 2: "#78a5d6", 3: "#2f5f98", 4: "#6dbb63", 5: "#3f9a46", 6: "#2b6a2b", 7: "#e8656d", 8: "#d41b22", 9: "#9a0d12",
  10: "linear-gradient(90deg,#4a7cc0 0 33%,#3f9a46 33% 66%,#d41b22 66%)",
};
const FAM = {
  azul: { fx: "#6b9ccb", tt: "#1f5a96", hr: "#6b9ccb" },
  verde: { fx: "#449944", tt: "#62ae62", hr: "#1c6b2c" },
  vermelho: { fx: "#d71f26", tt: "#e84d57", hr: "#a8191f" },
  completo: { fx: "linear-gradient(90deg,#4a7cc0 0 33%,#449944 33% 66%,#d71f26 66%)", tt: "#1f5a96", hr: "#1f5a96" },
};

const caixa = (on: boolean) => `<span class="cx${on ? " on" : ""}"></span>`;

// ---------------- Relatório ----------------

export const MARGENS_RELATORIO = { top: "30mm", bottom: "20mm", left: "0mm", right: "0mm" };

export function cabecalhoRelatorio(): string {
  return `<div style="width:100%;padding:9mm 0 0 28mm;margin:0;-webkit-print-color-adjust:exact"><img src="${asset("logo_topo.jpg")}" style="height:17mm"></div>`;
}
export function rodapeRelatorio(): string {
  return `<div style="width:100%;text-align:center;font-family:'Barlow Condensed',Arial,sans-serif;font-size:10px;color:#444;padding-bottom:7mm">www.thelearningway.com.br</div>`;
}

function capa(d: DadosRelatorio): string {
  const regua = Array.from({ length: 10 }, (_, k) => {
    const m = k + 1;
    const cls = m === d.modulo ? "at" : m > d.modulo ? "fu" : "";
    return `<div class="${cls}"><img src="${asset(`c${m}.png`)}"><span>${m * 100}h</span></div>`;
  }).join("");
  return `<section class="pagina capa">
  <img class="lgr" src="${asset("logo_grande.jpg")}"><div class="lin"></div>
  <div class="col">
    <div class="tit">My progress report</div>
    <div class="nm">${esc(d.aluno.nome)}</div>
    <div class="fx" style="background:${TOM[d.modulo]}"><img src="${asset("carimbo.png")}"></div>
    <img class="cb" src="${asset(`c${d.modulo}.png`)}">
    <div class="rg">${regua}</div>
  </div>
  <div class="dt"><b>${d.mes.en}</b> ${d.ano} / ${d.horas}h</div>
</section>`;
}

function paginaGrafico(d: DadosRelatorio): string {
  const { curvas, projecao, estimados } = d.grafico;
  const art = d.aluno.genero === "F" ? "da" : "do";
  const jornada = projecao > d.horas
    ? `, com projeção de até ${projecao} horas ao concluir o Pré 2 (área listrada)`
    : `, concluindo a Educação Infantil com ${d.horas} horas`;
  const nota = estimados
    ? ` Para ${estimados === 1 ? "o semestre anterior" : `os ${estimados} semestres anteriores`} ao novo sistema de registro, usamos a média dos semestres registrados.`
    : "";
  return `<section class="pagina grafico">
  <div class="g1">${esc(d.aluno.nome)}</div>
  <div class="g2">Jornada de imersão no inglês com a TLW</div>
  <div class="gc">${graficoSvg(curvas, `${d.mes.en} ${d.ano}`, d.horas)}</div>
  <div class="lg">
    <div><i style="background:#d41b22"></i><span><b>Método TLW</b>: até 1.000 horas de imersão, do Berçário 2 (18 meses) ao fim do Pré 2 (6 anos).</span></div>
    <div><i style="background:#3f9a46"></i><span><b>Jornada ${art} ${esc(d.aluno.apelido)}</b>: ${d.horas} horas com a TLW até o momento${jornada}.</span></div>
    <div><i style="background:#4a7cc0"></i><span><b>Aproveitamento</b>: cerca de ${curvas.horasAproveitadas} horas efetivamente aproveitadas, conforme a avaliação das teachers a cada semestre.${nota}</span></div>
  </div>
</section>`;
}

function bnccIntro(d: DadosRelatorio): string {
  return `<h2><span>1.</span> BNCC</h2>
<p class="sub">Direitos de aprendizagem e desenvolvimento na Educação Infantil</p>
${DIREITOS_APRENDIZAGEM.map((x) => `<p class="direito">• <b><i>${x.verbo}</i></b> ${esc(x.resto)}</p>`).join("")}
<h2><span>2.</span> Os campos de experiência</h2>
<p>${esc(CAMPOS_EXPERIENCIA_TEXTO)}</p>
<ol class="campos">${d.campos.map((c, i) => `<li><span>2.${i + 1}.</span> ${esc(c.nome)}</li>`).join("")}</ol>`;
}

function checklist(lista: Checklist, d: DadosRelatorio): string {
  return `<div class="checklist">${lista.itens
    .map((item) => {
      const r = d.respostas[`${lista.id}.${item.id}`];
      const grupos = (item.grupos ?? [])
        .map((g) => `<div class="opcoes">${g.rotulo ? `<em>${esc(g.rotulo)}:</em> ` : ""}${g.opcoes
          .map((o) => `<span class="op">${caixa(Boolean(r?.opcoes.includes(o)))}${esc(o)}</span>`)
          .join("")}</div>`)
        .join("");
      return `<div class="item">${caixa(Boolean(r?.marcado))}<div><span>${esc(item.texto)}</span>${grupos}</div></div>`;
    })
    .join("")}</div>`;
}

function tabelaCampo(campo: DadosRelatorio["campos"][number], numero: number, d: DadosRelatorio): string {
  const linhas = campo.itens
    .map((item, k) => {
      const m = d.marcacoes[item.codigo];
      const prop = k === 0
        ? `<td class="prop" rowspan="${campo.itens.length}">${campo.proporcionar.map((p) => `<p>• ${esc(p)}</p>`).join("")}</td>`
        : "";
      return `<tr><td class="cod">(${esc(item.codigo)})</td><td>${esc(item.descricao)}</td>${(["I", "D", "C"] as const)
        .map((x) => `<td class="mk">${m === x ? "X" : ""}</td>`)
        .join("")}${prop}</tr>`;
    })
    .join("");
  return `<div class="bloco"><h2><span>${numero}.</span> ${esc(campo.nome)}</h2>
<table class="bncc">
  <thead>
    <tr><th>Eixos</th><th>Descrição</th><th>I</th><th>D</th><th>C</th><th>Proporcionar</th></tr>
    <tr class="leg"><th colspan="6">I = Inicial &nbsp; D = Desenvolvimento &nbsp; C = Consolidada</th></tr>
  </thead>
  <tbody>${linhas}</tbody>
</table></div>`;
}

function temas(d: DadosRelatorio): string {
  const n = Math.max(d.temas.length, d.acoes.length);
  const linhas = Array.from({ length: n }, (_, k) => `<tr><td>${esc(d.temas[k] ?? "")}</td><td>${esc(d.acoes[k] ?? "")}</td></tr>`).join("");
  return `<div class="bloco"><h2 class="sc">Temas e Atividades</h2>
<table class="temas"><thead><tr><th>Temas</th><th>Ações</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
}

function avaliacao(d: DadosRelatorio): string {
  const t = d.textos;
  return `<h2 class="av">Avaliação Geral</h2>
<p>${esc(t.saudacao)}</p>
${[...t.abertura, ...d.paragrafos, t.fecho].map((p) => `<p class="ind">${esc(p)}</p>`).join("")}
<div class="assinaturas">
  <div><span>${esc(d.coordenacao)}</span><small>TLW – The Learning Way</small></div>
  <div><span>${esc(d.teacher)}</span><small>Teacher</small></div>
</div>`;
}

export function htmlRelatorio(d: DadosRelatorio): string {
  const camposHtml = d.campos.map((c, i) => tabelaCampo(c, 4 + i, d)).join("");
  const n = 4 + d.campos.length;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Kids Report</title>
<style>${cssFontes()}${CSS_RELATORIO}</style></head><body>
${capa(d)}
${paginaGrafico(d)}
<main class="fluxo">
  ${bnccIntro(d)}
  <div class="bloco"><h2><span>3.</span> Características pessoais</h2>${checklist(CHECKLISTS[0], d)}</div>
  <p>${esc(d.textos.sinteseBncc)}</p>
  ${camposHtml}
  <div class="bloco"><h2><span>${n}.</span> Quanto ao entendimento do idioma</h2>${checklist(CHECKLISTS[1], d)}</div>
  <div class="bloco"><h2><span>${n + 1}.</span> Quanto à produção sonora</h2>${checklist(CHECKLISTS[2], d)}</div>
  ${temas(d)}
  ${avaliacao(d)}
</main>
</body></html>`;
}

const CSS_RELATORIO = `
@page { size: A4; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: "Barlow Condensed", sans-serif; color: #222; font-size: 14.5px; line-height: 1.4; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.pagina { position: relative; width: 210mm; height: 247mm; overflow: hidden; break-after: page; }
.pagina > * { position: absolute; }
/* capa */
.capa .lgr { left: 17mm; top: 62mm; width: 62mm; }
.capa .lin { left: 84mm; top: 32mm; width: 2px; height: 200mm; background: #e8833a; }
.capa .col { left: 91mm; top: 70mm; width: 106mm; }
.capa .tit { font-style: italic; font-weight: 500; font-size: 29px; }
.capa .nm { font-style: italic; font-size: 28px; margin-top: 30px; line-height: 1.1; color: #333; }
.capa .fx { position: relative; height: 49px; border-radius: 9px; margin-top: 45px; box-shadow: 0 2px 5px rgba(0,0,0,.25); }
.capa .fx img { position: absolute; left: 50%; top: 50%; width: 166px; transform: translate(-50%, -50%); }
.capa .cb { display: block; width: 113px; margin: 60px auto 0; }
.capa .rg { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 38px; }
.capa .rg div { display: flex; flex-direction: column; align-items: center; width: 36px; }
.capa .rg img { width: 32px; }
.capa .rg span { font-size: 10px; color: #777; margin-top: 3px; }
.capa .rg .fu img { opacity: .28; } .capa .rg .fu span { color: #bbb; }
.capa .rg .at img { width: 40px; } .capa .rg .at span { font-weight: 600; color: #222; border-bottom: 2px solid #e8833a; }
.capa .dt { left: 28mm; top: 166mm; font-style: italic; font-weight: 600; font-size: 20px; }
.capa .dt b { font-weight: 600; font-variant: small-caps; }
/* gráfico */
.grafico .g1 { top: 10mm; width: 100%; text-align: center; font-weight: 600; font-size: 23px; }
.grafico .g2 { top: 19mm; width: 100%; text-align: center; font-size: 15px; color: #555; }
.grafico .gc { left: 18mm; top: 30mm; width: 174mm; }
.grafico .gc svg { width: 100%; height: auto; }
.grafico .lg { left: 24mm; top: 128mm; width: 162mm; display: grid; gap: 14px; }
.grafico .lg div { display: grid; grid-template-columns: 26px 1fr; font-size: 17px; line-height: 1.3; }
.grafico .lg i { display: block; width: 17px; height: 17px; border-radius: 4px; margin-top: 3px; }
/* conteúdo corrido */
.fluxo { padding: 0 25mm; }
.fluxo p { margin: 0 0 8px; text-align: justify; }
h2 { font-size: 20px; font-weight: 600; margin: 18px 0 10px; break-after: avoid; }
h2 span { display: inline-block; min-width: 30px; }
h2.sc { font-variant: small-caps; }
h2.av { font-style: italic; text-decoration: underline; font-size: 18px; break-before: page; margin-top: 0; }
.sub { text-transform: uppercase; font-size: 13px; letter-spacing: .02em; }
.direito { padding-left: 8mm; }
.campos { list-style: none; padding: 0 0 6px 8mm; margin: 0; border-bottom: 2px solid #999; }
.campos li { padding: 1px 0; }
.campos span { display: inline-block; min-width: 34px; }
.ind { text-indent: 10mm; }
.bloco { break-inside: avoid; }
.checklist { border-top: 1px solid #ddd; }
.checklist .item { display: flex; gap: 8px; padding: 4px 6px; font-size: 13.5px; }
.checklist .item:nth-child(odd) { background: #f3f3f3; }
.checklist .opcoes { margin-top: 2px; }
.checklist .opcoes em { color: #555; }
.op { display: inline-flex; align-items: center; gap: 3px; margin-right: 10px; }
.cx { position: relative; display: inline-block; width: 11px; height: 11px; border: 1px solid #333; flex: none; margin-top: 3px; background: #fff; }
.op .cx { margin-top: 0; }
.cx.on::before, .cx.on::after { content: ""; position: absolute; left: 4.5px; top: -1px; width: 1.2px; height: 11px; background: #1f5a96; }
.cx.on::before { transform: rotate(45deg); } .cx.on::after { transform: rotate(-45deg); }
table { width: 100%; border-collapse: collapse; font-size: 11.5px; line-height: 1.25; }
table.bncc th, table.bncc td { border: 1px solid #444; padding: 3px 5px; vertical-align: middle; }
table.bncc th { font-weight: 600; text-transform: uppercase; font-size: 10.5px; }
table.bncc tr.leg th { text-transform: none; font-weight: 400; }
table.bncc .cod { white-space: nowrap; font-size: 10px; width: 17mm; }
table.bncc .mk { width: 6mm; text-align: center; font-weight: 600; }
table.bncc .prop { width: 58mm; vertical-align: top; font-size: 10.5px; }
table.bncc .prop p { margin: 0 0 3px; text-align: left; }
table.bncc tr { break-inside: avoid; }
table.temas th, table.temas td { border: 1px solid #444; padding: 3px 8px; font-size: 13px; }
table.temas th { font-weight: 500; }
.assinaturas { display: flex; justify-content: space-around; margin-top: 60px; break-inside: avoid; }
.assinaturas div { width: 62mm; border-top: 1px solid #555; padding-top: 5px; text-align: center; display: flex; flex-direction: column; }
.assinaturas small { font-size: 12px; color: #444; }
`;

// ---------------- Certificado ----------------

export function htmlCertificado(d: DadosRelatorio): string {
  const f = FAM[d.familia];
  const contorno = Array.from({ length: 16 }, (_, k) => {
    const a = (k * Math.PI) / 8;
    return `${(Math.cos(a) * 4).toFixed(1)}px ${(Math.sin(a) * 4).toFixed(1)}px 0 #fff`;
  }).join(",");
  const tamanhoNome = Math.max(30, Math.min(53, Math.floor(1700 / Math.max(d.aluno.nome.length, 1))));
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Certificate</title>
<style>${cssFontes()}${CSS_CERTIFICADO}</style></head><body>
<div class="pg"><div class="selo"></div><div class="ct">
  <img class="ab wm" src="${asset("c3.png")}">
  <div class="ab cfx" style="background:${f.fx}"></div><img class="ab ccr" src="${asset("carimbo.png")}">
  <div class="ab cc">
    <div class="ctt" style="color:${f.tt};text-shadow:${contorno}">CERTIFICATE OF ATTENDANCE<br>AND COMPLETION</div>
    <div class="cps">We are proud to say that</div>
    <div class="cnm" style="font-size:${tamanhoNome}px">${esc(d.aluno.nome)}</div>
    <div class="cpa">Participated in an english speaking environment for</div>
    <div class="chr" style="color:${f.hr}">${d.horas} HOURS</div>
    <div class="csm">${d.modulo}<sup>${d.ordinal.slice(-2)}</sup> semester<br>${d.mes.en} / ${d.ano}</div>
  </div>
  <div class="ab as" style="left:250px">${esc(d.coordenacao)}<br>TLW – The Learning Way</div>
  <div class="ab as" style="right:250px">${d.teacher ? `${esc(d.teacher)}<br>` : "<br>"}Teacher</div>
  <img class="ab mas ${d.mascote}" src="${asset(`${d.mascote}.png`)}"><img class="ab ccb" src="${asset(`c${d.modulo}.png`)}">
</div></div></body></html>`;
}

const CSS_CERTIFICADO = `
@page { size: A4 landscape; margin: 0; }
html, body { margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.pg { width: 297mm; height: 210mm; box-sizing: border-box; background: #c6c0aa; padding: 30px; position: relative; overflow: hidden; font-family: "Barlow Condensed", sans-serif; color: #222; }
.ab { position: absolute; }
.selo { position: absolute; inset: 11px; border: 4px dashed rgba(255,255,255,.7); border-radius: 4px; }
.ct { position: relative; width: 100%; height: 100%; background: #ece9df; border-radius: 22px; box-shadow: 0 3px 8px rgba(0,0,0,.25); overflow: hidden; }
.wm { left: 50%; top: 56%; width: 446px; transform: translate(-50%,-50%); opacity: .05; filter: grayscale(1); }
.cfx { left: -8px; right: -8px; top: 64px; height: 72px; box-shadow: 0 2px 5px rgba(0,0,0,.25); }
.ccr { left: 50%; top: -4px; width: 242px; transform: translateX(-50%); }
.cc { top: 240px; width: 100%; text-align: center; }
.ctt { font-family: Fredoka, sans-serif; font-weight: 700; font-size: 36px; line-height: 1.08; letter-spacing: .5px; }
.cps { font-family: Fredoka, sans-serif; font-weight: 600; font-size: 16px; color: #333; margin-top: 22px; }
.cnm { font-weight: 500; line-height: 1.08; margin: 2px auto 0; white-space: nowrap; }
.cpa { font-family: Fredoka, sans-serif; font-weight: 600; font-size: 14px; color: #333; }
.chr { font-family: Fredoka, sans-serif; font-weight: 700; font-size: 31px; margin-top: 14px; letter-spacing: .6px; }
.csm { font-weight: 600; font-size: 17px; margin-top: 2px; line-height: 1.2; }
.csm sup { font-size: 11px; }
.as { bottom: 48px; width: 212px; text-align: center; font-size: 16px; line-height: 1.25; border-top: 1px solid #777; padding-top: 6px; }
.ccb { right: 38px; bottom: 30px; width: 174px; }
.mas { left: 44px; bottom: 38px; width: 128px; }
.mas.passaro_azul { width: 150px; bottom: 82px; }
`;
