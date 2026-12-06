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

export function gerarPdf(html: string, opcoes: OpcoesPdf = {}): Promise<Buffer> {
  const tarefa = fila.then(async () => {
    const browser = await abrirNavegador();
    const pagina = await browser.newPage();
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
      await pagina.close();
    }
  });
  fila = tarefa.catch(() => undefined);
  return tarefa;
}

/** Nome de arquivo seguro para o cabeçalho Content-Disposition (com acentos via RFC 5987). */
export function cabecalhoDownload(nome: string): string {
  const ascii = nome.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w .()-]/g, "");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(nome)}`;
}
