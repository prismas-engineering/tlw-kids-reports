// Cria (ou reativa) um usuário. Usado para o primeiro acesso da coordenação em produção:
//   pnpm usuario:criar email@escola.com "Nome Completo" COORDENACAO "Assinatura opcional"
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const [email, nome, papel = "COORDENACAO", assinatura] = process.argv.slice(2);
if (!email || !nome || !["COORDENACAO", "TEACHER"].includes(papel)) {
  console.error('Uso: pnpm usuario:criar email "Nome" [COORDENACAO|TEACHER] ["Assinatura"]');
  process.exit(1);
}
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const dados = { nome, papel: papel as "COORDENACAO" | "TEACHER", assinatura: assinatura ?? null, ativo: true };
db.usuario
  .upsert({ where: { email: email.trim().toLowerCase() }, create: { email: email.trim().toLowerCase(), ...dados }, update: dados })
  .then((u) => console.info(`Usuário pronto: ${u.email} (${u.papel}).`))
  .finally(() => db.$disconnect());
