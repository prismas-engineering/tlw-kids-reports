import { execSync } from "node:child_process";
import pg from "pg";

export const URL_TESTE = process.env.TEST_DATABASE_URL ?? "postgresql://tlw:tlw@localhost:5442/kids_test";

/** Recria o banco de testes do zero e aplica as migrações, antes de todos os testes. */
export default async function setup() {
  const client = new pg.Client({ connectionString: URL_TESTE });
  await client.connect();
  await client.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  await client.end();
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: URL_TESTE }, stdio: "pipe" });
}
