"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { registrarErro } from "./log";
import { consumirToken, solicitarLink } from "./login";
import { encerrarSessao, iniciarSessao } from "./sessao";

export type EstadoLogin = { enviado: boolean; erro?: string };

export async function pedirLink(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const email = z.string().trim().email().safeParse(form.get("email"));
  if (!email.success) return { enviado: false, erro: "Digite um e-mail válido." };
  try {
    await solicitarLink(email.data, process.env.APP_URL ?? "http://localhost:3000");
  } catch (e) {
    registrarErro("login", e);
    return { enviado: false, erro: "Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos." };
  }
  return { enviado: true };
}

export async function confirmarEntrada(form: FormData): Promise<void> {
  const token = String(form.get("token") ?? "");
  const usuarioId = token ? await consumirToken(token) : null;
  if (!usuarioId) redirect("/entrar?link=invalido");
  await iniciarSessao(usuarioId);
  redirect("/turmas");
}

export async function sair(): Promise<void> {
  await encerrarSessao();
  redirect("/entrar");
}
