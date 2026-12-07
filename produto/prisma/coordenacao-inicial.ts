// Roda ao subir o container. Se COORDENACAO_INICIAL_EMAIL estiver definida e esse e-mail
// ainda não existir, cria o usuário da coordenação. Nunca altera um usuário que já existe.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const email = process.env.COORDENACAO_INICIAL_EMAIL?.trim().toLowerCase();
const nome = process.env.COORDENACAO_INICIAL_NOME?.trim() || "Coordenação";

async function main() {
  if (!email) return;
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const existe = await db.usuario.findUnique({ where: { email } });
    if (existe) return;
    await db.usuario.create({ data: { email, nome, assinatura: nome, papel: "COORDENACAO" } });
    console.info("Usuário inicial da coordenação criado.");
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  // Não impede o app de subir.
  console.error(`Falha ao criar a coordenação inicial: ${e?.name ?? "erro"}`);
});
