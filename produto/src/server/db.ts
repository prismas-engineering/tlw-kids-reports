import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Uma instância por processo (em desenvolvimento, sobrevive ao hot reload).
const global = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  global.prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

if (process.env.NODE_ENV !== "production") global.prisma = db;
