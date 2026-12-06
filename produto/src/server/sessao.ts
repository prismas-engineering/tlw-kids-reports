import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";
import type { Usuario } from "@/generated/prisma/client";

const COOKIE = "kr_sessao";
const DURACAO_DIAS = 30;

function segredo(): Uint8Array {
  const s = process.env.SESSION_SECRET ?? "";
  if (s.length < 32) throw new Error("SESSION_SECRET precisa ter pelo menos 32 caracteres.");
  return new TextEncoder().encode(s);
}

export async function iniciarSessao(usuarioId: string): Promise<void> {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(usuarioId)
    .setIssuedAt()
    .setExpirationTime(`${DURACAO_DIAS}d`)
    .sign(segredo());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACAO_DIAS * 24 * 60 * 60,
  });
}

export async function encerrarSessao(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

/** Usuário da sessão, ou null. Usuário desativado perde o acesso na hora. */
export async function usuarioAtual(): Promise<Usuario | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, segredo(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    const usuario = await db.usuario.findUnique({ where: { id: payload.sub } });
    return usuario?.ativo ? usuario : null;
  } catch {
    return null;
  }
}

/** Para páginas: manda para o login quem não estiver autenticado. */
export async function exigirUsuario(): Promise<Usuario> {
  const usuario = await usuarioAtual();
  if (!usuario) redirect("/entrar");
  return usuario;
}

export class NaoAutorizado extends Error {
  constructor(mensagem = "Você não tem acesso a este conteúdo.") {
    super(mensagem);
  }
}

/** Para server actions: lança erro em vez de redirecionar. */
export async function usuarioDaAcao(): Promise<Usuario> {
  const usuario = await usuarioAtual();
  if (!usuario) throw new NaoAutorizado("Sua sessão expirou. Entre de novo.");
  return usuario;
}
