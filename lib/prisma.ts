import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createMissingDbProxy(): PrismaClient {
  const fail = async () => {
    throw new Error("DATABASE_URL is required in production.");
  };
  const modelStub = {
    findMany: fail,
    findFirst: fail,
    findUnique: fail,
    count: fail,
    create: fail,
    update: fail,
    upsert: fail,
    updateMany: fail,
    delete: fail,
    deleteMany: fail,
  };
  return new Proxy({} as PrismaClient, {
    get(_, prop) {
      if (prop === "$connect" || prop === "$disconnect") {
        return async () => undefined;
      }
      if (prop === "$queryRaw" || prop === "$transaction") {
        return fail;
      }
      return modelStub;
    },
  });
}

function createDevStubPrisma(): PrismaClient {
  console.warn(
    "DATABASE_URL is not set — using a non-persistent development stub."
  );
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
  const isProd = process.env.NODE_ENV === "production";
  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

  if (!connectionString) {
    if (isProd) {
      if (isBuildPhase) {
        return createMissingDbProxy();
      }
      throw new Error("DATABASE_URL is required in production.");
    }
    return createDevStubPrisma();
  }

  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
}

export const prisma = globalForPrisma.prisma ?? initPrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;