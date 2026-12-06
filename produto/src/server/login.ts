import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db } from "./db";
import { enviarEmail } from "./email";

const VALIDADE_MINUTOS = 20;
const MAX_LINKS_POR_JANELA = 5;

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function normalizarEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Envia o link de acesso se o e-mail for de um usuário ativo.
 * Sempre termina em silêncio para quem chamou: não revela quais e-mails existem.
 */
export async function solicitarLink(emailDigitado: string, appUrl: string): Promise<void> {
  const email = normalizarEmail(emailDigitado);
  const usuario = await db.usuario.findUnique({ where: { email } });
  if (!usuario?.ativo) return;

  const desde = new Date(Date.now() - VALIDADE_MINUTOS * 60_000);
  const recentes = await db.tokenLogin.count({ where: { usuarioId: usuario.id, criadoEm: { gte: desde } } });
  if (recentes >= MAX_LINKS_POR_JANELA) return;

  const token = randomBytes(32).toString("base64url");
  await db.tokenLogin.create({
    data: { tokenHash: hashToken(token), usuarioId: usuario.id, expiraEm: new Date(Date.now() + VALIDADE_MINUTOS * 60_000) },
  });

  const link = `${appUrl.replace(/\/$/, "")}/entrar/confirmar?token=${token}`;
  await enviarEmail({
    para: usuario.email,
    assunto: "Seu link de acesso aos Kids Reports",
    texto: `Olá, ${usuario.nome}!\n\nPara entrar nos Kids Reports da TLW, abra este link (vale por ${VALIDADE_MINUTOS} minutos e só pode ser usado uma vez):\n\n${link}\n\nSe você não pediu este acesso, pode ignorar este e-mail.`,
  });
}

/** Troca o token do link por um usuário. Token usado, vencido ou desconhecido devolve null. */
export async function consumirToken(token: string): Promise<string | null> {
  const agora = new Date();
  // updateMany com as condições garante uso único mesmo com dois cliques simultâneos.
  const tokenHash = hashToken(token);
  const { count } = await db.tokenLogin.updateMany({
    where: { tokenHash, usadoEm: null, expiraEm: { gt: agora } },
    data: { usadoEm: agora },
  });
  if (count !== 1) return null;
  const registro = await db.tokenLogin.findUnique({ where: { tokenHash }, include: { usuario: true } });
  return registro?.usuario.ativo ? registro.usuarioId : null;
}
