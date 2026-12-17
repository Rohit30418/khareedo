// MOCKED when DATABASE_URL is not configured — in-memory fallback for AI Studio
interface MockUserAddress {
  id: string;
  userId: string;
  address: string;
  city: string;
  state: string | null;
  country: string;
  postalCode: string | null;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface MockUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  phone: string | null;
  gender: string | null;
  role: "CUSTOMER" | "ADMIN";
  termsAcceptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  addresses: MockUserAddress[];
}

interface MockSessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expirationTime: Date;
  createdAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
    role: "CUSTOMER" | "ADMIN";
  };
}

interface MockCartItemRecord {
  id: string;
  userId: string;
  productId: number;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

interface MockDelegate<T> {
  findMany: (args?: Record<string, unknown>) => Promise<T[]>;
  findFirst: (args?: Record<string, unknown>) => Promise<T | null>;
  findUnique: (args?: Record<string, unknown>) => Promise<T | null>;
  create: (args?: { data?: Record<string, unknown>; select?: Record<string, unknown> }) => Promise<T>;
  update: (args?: { where?: Record<string, unknown>; data?: Record<string, unknown> }) => Promise<T>;
  updateMany: (args?: Record<string, unknown>) => Promise<{ count: number }>;
  upsert: (args?: { where?: Record<string, unknown>; create?: Record<string, unknown>; update?: Record<string, unknown> }) => Promise<T>;
  delete: (args?: Record<string, unknown>) => Promise<T | Record<string, never>>;
  deleteMany: (args?: Record<string, unknown>) => Promise<{ count: number }>;
  count: (args?: Record<string, unknown>) => Promise<number>;
}

export interface PrismaClientLike {
  user: MockDelegate<MockUserRecord>;
  address: MockDelegate<MockUserAddress>;
  session: MockDelegate<MockSessionRecord>;
  cartItem: MockDelegate<MockCartItemRecord>;
  $queryRaw: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>;
  $executeRaw: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<number>;
  $transaction: <R>(fn: (tx: PrismaClientLike) => Promise<R>) => Promise<R>;
}

function createMockDelegate<T>(): MockDelegate<T> {
  return {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    create: async (args) => (args?.data ?? {}) as T,
    update: async (args) => (args?.data ?? {}) as T,
    updateMany: async () => ({ count: 0 }),
    upsert: async (args) => (args?.create ?? {}) as T,
    delete: async () => ({}),
    deleteMany: async () => ({ count: 0 }),
    count: async () => 0,
  };
}

function createMockPrismaClient(): PrismaClientLike {
  console.warn("[AI Studio] Database not connected — using mock");
  const mockClient: PrismaClientLike = {
    user: createMockDelegate<MockUserRecord>(),
    address: createMockDelegate<MockUserAddress>(),
    session: createMockDelegate<MockSessionRecord>(),
    cartItem: createMockDelegate<MockCartItemRecord>(),
    $queryRaw: async () => [],
    $executeRaw: async () => 0,
    $transaction: async (fn) => fn(mockClient),
  };
  return mockClient;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientLike | undefined;
};

export const prisma: PrismaClientLike =
  globalForPrisma.prisma ?? createMockPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
