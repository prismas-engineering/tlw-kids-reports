import { redirect } from "next/navigation";
import { usuarioAtual } from "@/server/sessao";
import FormEntrar from "./FormEntrar";
import s from "./entrar.module.css";

export default async function EntrarPage({ searchParams }: { searchParams: Promise<{ link?: string }> }) {
  if (await usuarioAtual()) redirect("/turmas");
  const { link } = await searchParams;
  return (
    <main className={s.wrap}>
      <div className={`card ${s.card}`}>
        <h1>Entrar nos Kids Reports</h1>
        <p className="muted">Digite o seu e-mail. Enviamos um link de acesso, sem senha.</p>
        {link === "invalido" && (
          <p className={s.erro}>Este link já foi usado ou expirou. Peça um novo abaixo.</p>
        )}
        <FormEntrar />
      </div>
    </main>
  );
}
