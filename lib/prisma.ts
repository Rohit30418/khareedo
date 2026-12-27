import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createMockPrisma(): PrismaClient {
  console.warn("[AI Studio] Database not connected — using mock Prisma client");
  const modelStub = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    count: async () => 0,
    create: async (args?: { data?: Record<string, unknown> }) => args?.data ?? {},
    update: async (args?: { data?: Record<string, unknown> }) => args?.data ?? {},
    upsert: async (args?: { create?: Record<string, unknown> }) => args?.create ?? {},
    updateMany: async () => ({ count: 0 }),
    delete: async () => ({}),
    deleteMany: async () => ({ count: 0 }),
  };

  const proxy: PrismaClient = new Proxy({} as PrismaClient, {
    get(_, prop) {
      if (prop === "$queryRaw") {
        return async () => {
          throw new Error("Database not configured");
        };
      }
      if (prop === "$transaction") {
        return async (fnOrOps: unknown) => {
          if (typeof fnOrOps === "function") {
            return (fnOrOps as (tx: PrismaClient) => unknown)(proxy);
          }
          return Array.isArray(fnOrOps) ? Promise.all(fnOrOps) : fnOrOps;
        };
      }
      if (prop === "$connect" || prop === "$disconnect") {
        return async () => undefined;
      }
      return modelStub;
    },
  });

  return proxy;
}

function initPrisma(): PrismaClient {
  const connectionString =
    process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
  if (!connectionString) {
    return createMockPrisma();
  }
  try {
    return new PrismaClient({
      adapter: new PrismaPg({ connectionString }),
    });
  } catch {
    return createMockPrisma();
  }
}

export const prisma = globalForPrisma.prisma ?? initPrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;