import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { TURMA } from "@/data/turma-exemplo";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow" });
const barlowCond = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-barlow-cond" });

export const metadata: Metadata = {
  title: "Kids Reports · TLW",
  description: "Preenchimento dos Kids Reports da TLW – The Learning Way",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${barlow.variable} ${barlowCond.variable}`}>
      <body>
        <header className="topbar">
          <a className="topbar__brand" href={`/turmas/${TURMA.id}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/logo_topo.jpg" alt="TLW – The Learning Way" />
            <span>Kids Reports</span>
          </a>
          <div className="topbar__spacer" />
          <span className="topbar__periodo">{TURMA.semestre}º semestre de {TURMA.ano}</span>
          <div className="topbar__user">
            <span className="avatar">AS</span>
            <span>
              Ana Souza<br />
              <span className="muted small">Teacher</span>
            </span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
