import "server-only";
import { chromium, type Browser } from "playwright-core";

// Um Chromium por processo, reaproveitado. Os PDFs são gerados um de cada vez para poupar memória.
let navegador: Promise<Browser> | null = null;
let fila: Promise<unknown> = Promise.resolve();

function abrirNavegador(): Promise<Browser> {
  if (!navegador) {
    navegador = chromium
      .launch({
        executablePath: process.env.CHROMIUM_PATH || undefined,
        args: ["--no-sandbox", "--disable-dev-shm-usage"],
      })
      .then((b) => {
        b.on("disconnected", () => { navegador = null; });
        return b;
      })
      .catch((e) => {
        navegador = null;
        throw e;
      });
  }
  return navegador;
}

export type OpcoesPdf = {
  paisagem?: boolean;
  cabecalho?: string;
  rodape?: string;
  margens?: { top: string; bottom: string; left: string; right: string };
};

const LIMITE_MS = 60_000;

function comLimite<T>(promessa: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`A geração do PDF passou de ${ms / 1000} s.`)), ms);
    promessa.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

/** Fecha o Chromium travado; o próximo PDF abre um novo. */
async function reiniciarNavegador() {
  const atual = navegador;
  navegador = null;
  await atual?.then((b) => b.close()).catch(() => undefined);
}

export function gerarPdf(html: string, opcoes: OpcoesPdf = {}): Promise<Buffer> {
  const tarefa = fila.then(() => comLimite(renderizar(html, opcoes), LIMITE_MS)).catch(async (e) => {
    await reiniciarNavegador();
    throw e;
  });
  fila = tarefa.catch(() => undefined);
  return tarefa;
}

async function renderizar(html: string, opcoes: OpcoesPdf): Promise<Buffer> {
    const browser = await abrirNavegador();
    const pagina = await browser.newPage();
    pagina.setDefaultTimeout(30_000);
    try {
      await pagina.setContent(html, { waitUntil: "load" });
      await pagina.evaluate(() => document.fonts.ready);
      const comCabecalho = Boolean(opcoes.cabecalho || opcoes.rodape);
      return await pagina.pdf({
        format: "A4",
        landscape: opcoes.paisagem ?? false,
        printBackground: true,
        preferCSSPageSize: !comCabecalho,
        displayHeaderFooter: comCabecalho,
        headerTemplate: opcoes.cabecalho ?? "<span></span>",
        footerTemplate: opcoes.rodape ?? "<span></span>",
        margin: opcoes.margens ?? { top: "0", bottom: "0", left: "0", right: "0" },
      });
    } finally {
      await pagina.close().catch(() => undefined);
    }
}

/** Nome de arquivo seguro para o cabeçalho Content-Disposition (com acentos via RFC 5987). */
export function cabecalhoDownload(nome: string): string {
  const ascii = nome.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w .()-]/g, "");
  const rfc5987 = encodeURIComponent(nome).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  return `attachment; filename="${ascii}"; filename*=UTF-8''${rfc5987}`;
}
