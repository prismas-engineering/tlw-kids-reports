import { confirmarEntrada } from "@/server/acoes-login";
import s from "../entrar.module.css";

// O link do e-mail abre esta página, e o acesso só é usado no clique.
// Assim, leitores de e-mail que abrem links automaticamente não gastam o link.
export default async function ConfirmarPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <main className={s.wrap}>
      <div className={`card ${s.card}`}>
        <h1>Entrar nos Kids Reports</h1>
        <p className="muted">Clique no botão para concluir a entrada neste navegador.</p>
        <form action={confirmarEntrada} className={s.form}>
          <input type="hidden" name="token" value={token ?? ""} />
          <button className="btn btn--primary btn--lg btn--block">Entrar</button>
        </form>
      </div>
    </main>
  );
}
