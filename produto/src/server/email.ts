import "server-only";

type Email = { para: string; assunto: string; texto: string };

/**
 * Envia pelo Resend quando RESEND_API_KEY está configurada.
 * Sem chave (desenvolvimento), escreve o e-mail no terminal do servidor.
 */
export async function enviarEmail({ para, assunto, texto }: Email): Promise<void> {
  const chave = process.env.RESEND_API_KEY;
  if (!chave) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY não configurada.");
    console.info(`\n[e-mail de desenvolvimento] Para: ${para}\nAssunto: ${assunto}\n\n${texto}\n`);
    return;
  }
  const resposta = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [para], subject: assunto, text: texto }),
  });
  if (!resposta.ok) {
    throw new Error(`Falha ao enviar e-mail (${resposta.status}): ${await resposta.text()}`);
  }
}
