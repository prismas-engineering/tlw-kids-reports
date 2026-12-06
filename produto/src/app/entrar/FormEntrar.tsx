"use client";

import { useActionState } from "react";
import { pedirLink, type EstadoLogin } from "@/server/acoes-login";
import s from "./entrar.module.css";

export default function FormEntrar() {
  const [estado, enviar, enviando] = useActionState<EstadoLogin, FormData>(pedirLink, { enviado: false });
  if (estado.enviado) {
    return (
      <p className={s.ok}>
        Pronto! Se este e-mail estiver cadastrado, o link de acesso chega em instantes. Ele vale por 20 minutos.
      </p>
    );
  }
  return (
    <form action={enviar} className={s.form}>
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" type="email" autoComplete="email" required autoFocus placeholder="voce@escola.com.br" />
      {estado.erro && <p className={s.erro}>{estado.erro}</p>}
      <button className="btn btn--primary btn--lg btn--block" disabled={enviando}>
        {enviando ? "Enviando…" : "Enviar link de acesso"}
      </button>
    </form>
  );
}
