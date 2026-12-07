"use client";

import { useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { definirAtivo, salvarUsuario, type Resultado } from "@/server/acoes-coordenacao";
import s from "../coord.module.css";

type U = { id: string; email: string; nome: string; assinatura: string | null; papel: "COORDENACAO" | "TEACHER"; ativo: boolean };

export default function Usuarios({ euId, usuarios }: { euId: string; usuarios: U[] }) {
  const router = useRouter();
  const [pendente, start] = useTransition();
  const [estado, enviar, enviando] = useActionState<Resultado<{ convite: "enviado" | "falhou" | "nao" }> | null, FormData>(async (_, f) => {
    const r = await salvarUsuario(f);
    if (r.ok) router.refresh();
    return r;
  }, null);

  return (
    <>
      <section className="card" style={{ marginTop: 16 }}>
        <div className="card__head"><h2>Adicionar ou atualizar</h2></div>
        <form action={enviar} className={s.form}>
          <div className={s.linha}>
            <label className={s.campo}>Nome<input name="nome" required placeholder="Ana Souza" /></label>
            <label className={s.campo}>E-mail<input name="email" type="email" required placeholder="ana@escola.com.br" /></label>
          </div>
          <div className={s.linha}>
            <label className={s.campo}>
              Assinatura no relatório
              <input name="assinatura" placeholder="Ms. Ana" />
              <span className={s.ajuda}>Como o nome aparece no relatório e no certificado.</span>
            </label>
            <label className={s.campo}>
              Papel
              <select name="papel" defaultValue="TEACHER">
                <option value="TEACHER">Teacher (só as turmas dela)</option>
                <option value="COORDENACAO">Coordenação (tudo)</option>
              </select>
            </label>
          </div>
          <div className={s.acoes}>
            <button className="btn btn--primary" disabled={enviando}>{enviando ? "Salvando…" : "Salvar usuário"}</button>
            {estado?.ok && estado.convite === "enviado" && <p className={s.ok}>Salvo. Enviamos um e-mail com as instruções de acesso.</p>}
            {estado?.ok && estado.convite === "nao" && <p className={s.ok}>Salvo.</p>}
            {estado?.ok && estado.convite === "falhou" && (
              <p className={s.erro}>Salvo, mas o e-mail de convite não foi enviado. Avise a pessoa para entrar pelo endereço do sistema com este e-mail.</p>
            )}
            {estado && !estado.ok && <p className={s.erro}>{estado.erro}</p>}
          </div>
        </form>
      </section>

      <section className="card" style={{ marginTop: 16 }}>
        <table className={s.tabela}>
          <thead><tr><th>Nome</th><th>E-mail</th><th>Papel</th><th /></tr></thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id} className={u.ativo ? undefined : s.inativo}>
                <td>{u.nome}{u.assinatura && <><br /><span className="muted small">{u.assinatura}</span></>}</td>
                <td>{u.email}</td>
                <td>{u.papel === "COORDENACAO" ? "Coordenação" : "Teacher"}{!u.ativo && " · desativado"}</td>
                <td style={{ textAlign: "right" }}>
                  {u.id !== euId && (
                    <button className="btn btn--ghost btn--sm" type="button" disabled={pendente}
                      onClick={() => start(async () => { await definirAtivo(u.id, !u.ativo); router.refresh(); })}>
                      {u.ativo ? "Desativar" : "Reativar"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
