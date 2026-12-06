import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";

// Imagens e fontes do relatório, embutidas no HTML como data URI (o PDF não depende de rede).
const PASTA = path.join(process.cwd(), "public", "relatorio");
const cache = new Map<string, string>();
const TIPOS: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };

export function asset(nome: string): string {
  let uri = cache.get(nome);
  if (!uri) {
    const tipo = TIPOS[path.extname(nome)];
    if (!tipo) throw new Error(`Tipo de arquivo não suportado: ${nome}`);
    uri = `data:${tipo};base64,${readFileSync(path.join(PASTA, nome)).toString("base64")}`;
    cache.set(nome, uri);
  }
  return uri;
}

export function cssFontes(): string {
  const barlow = [400, 500, 600].flatMap((peso) =>
    (["normal", "italic"] as const).map(
      (estilo) =>
        `@font-face{font-family:"Barlow Condensed";font-weight:${peso};font-style:${estilo};src:url(${asset(`barlow-condensed-latin-${peso}-${estilo}.woff2`)}) format("woff2")}`,
    ),
  );
  const fredoka = [600, 700].map(
    (peso) => `@font-face{font-family:"Fredoka";font-weight:${peso};src:url(${asset(`fredoka-latin-${peso}-normal.woff2`)}) format("woff2")}`,
  );
  return [...barlow, ...fredoka].join("\n");
}
