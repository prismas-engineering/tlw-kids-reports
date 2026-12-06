import "server-only";

/**
 * Registra o erro sem os dados da chamada: erros do Prisma trazem os argumentos
 * (nomes, notas sobre crianças), que não podem ir para os logs.
 */
export function registrarErro(onde: string, e: unknown): void {
  const err = e as { name?: string; code?: string; message?: string };
  const mensagem = (err?.message ?? String(e)).split("\n")[0].slice(0, 200);
  const temDadosDaChamada = err?.name?.startsWith("PrismaClient");
  console.error(`[${onde}] ${err?.name ?? "Erro"}${err?.code ? ` ${err.code}` : ""}${temDadosDaChamada ? "" : `: ${mensagem}`}`);
}
