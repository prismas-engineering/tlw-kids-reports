import Link from "next/link";
import { exigirCoordenacao } from "@/server/sessao";
import { carregarTextos } from "@/server/textos";
import { NOMES_TEXTOS } from "@/data/textos-padrao";
import EditorTexto from "./EditorTexto";
import s from "../coord.module.css";

export default async function TextosPage() {
  await exigirCoordenacao();
  const textos = await carregarTextos();
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <p className={s.crumb}><Link href="/coordenacao">← Coordenação</Link></p>
      <h1 className={s.titulo}>Textos padrão</h1>
      <p className="muted">
        Entram em todos os relatórios. Use os marcadores para o nome e a concordância de gênero:{" "}
        <code>{"{nome}"}</code>, <code>{"{ele}"}</code>/<code>{"{Ele}"}</code>, <code>{"{dele}"}</code>, <code>{"{o_aluno}"}</code>,{" "}
        <code>{"{da_aluno}"}</code>, <code>{"{exposto}"}</code>, <code>{"{acompanhado}"}</code>. Na abertura, deixe uma linha em branco entre os parágrafos.
      </p>
      {Object.entries(NOMES_TEXTOS).map(([chave, nome]) => (
        <EditorTexto key={chave} chave={chave} nome={nome} inicial={textos[chave] ?? ""} />
      ))}
    </main>
  );
}
