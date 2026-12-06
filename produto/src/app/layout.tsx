import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { usuarioAtual } from "@/server/sessao";
import { sair } from "@/server/acoes-login";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow" });
const barlowCond = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-barlow-cond" });

export const metadata: Metadata = {
  title: "Kids Reports · TLW",
  description: "Preenchimento dos Kids Reports da TLW – The Learning Way",
  robots: { index: false, follow: false },
};

function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  return ((partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const usuario = await usuarioAtual();
  return (
    <html lang="pt-BR" className={`${barlow.variable} ${barlowCond.variable}`}>
      <body>
        <header className="topbar">
          <Link className="topbar__brand" href="/turmas">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logo_topo.jpg" alt="TLW – The Learning Way" />
            <span>Kids Reports</span>
          </Link>
          <div className="topbar__spacer" />
          {usuario && (
            <>
              {usuario.papel === "COORDENACAO" && (
                <a className="btn btn--ghost btn--sm" href="/coordenacao">Coordenação</a>
              )}
              <div className="topbar__user">
                <span className="avatar">{iniciais(usuario.nome)}</span>
                <span>
                  {usuario.nome}
                  <br />
                  <span className="muted small">{usuario.papel === "COORDENACAO" ? "Coordenação" : "Teacher"}</span>
                </span>
              </div>
              <form action={sair}>
                <button className="btn btn--ghost btn--sm">Sair</button>
              </form>
            </>
          )}
        </header>
        {children}
      </body>
    </html>
  );
}
